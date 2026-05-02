import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import { CalendarRange } from 'lucide-react';
import { motion } from 'motion/react';
import { lazy, memo, Suspense, useMemo, useState } from 'react';
import { Skeleton, SkeletonBox } from 'skullet/react';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDeferredBlocks } from '@/hooks/use-deferred-blocks';
import {
    changeNote,
    flag,
    percentChange,
    perUser,
    useFormats,
} from '@/lib/analytics';
import type {
    Block,
    BreakdownKey,
    Formats,
    Realtime,
    Report,
    Row,
    Status,
    Totals,
    Translate,
} from '@/lib/analytics';
import { useLocalizedRoute, useTranslation } from '@/lib/i18n';
import { rise, stagger } from '@/lib/motion';
import { cn, toDate } from '@/lib/utils';
import analytics from '@/routes/analytics';

type Props = {
    range: {
        preset: string | null;
        from: string;
        to: string;
        presets: Record<string, number>;
        earliest: string;
    };
    report?: Block<Report>;
    realtime?: Block<Realtime>;
};

// Lazy, so recharts and the date picker load only when they are shown.
const Chart = lazy(() => import('@/components/analytics-chart'));
const RangeCalendar = lazy(() => import('@/components/range-calendar'));

const MotionPanel = motion.create(Panel);

/** The chart's tabs. `value` reads a period's totals and a day of the trend alike (both carry the same metrics). */
const METRICS: {
    label: string;
    value: (r: Totals) => number;
    format: Exclude<keyof Formats, 'day' | 'days'>;
    /** A rise is bad news (bounce rate). */
    inverse?: boolean;
}[] = [
    { label: 'Visitors', value: (r) => r.totalUsers, format: 'integer' },
    { label: 'Page views', value: (r) => r.screenPageViews, format: 'integer' },
    { label: 'Sessions', value: (r) => r.sessions, format: 'integer' },
    {
        label: 'Bounce rate',
        value: (r) => r.bounceRate,
        format: 'percent',
        inverse: true,
    },
    {
        label: 'Average engagement time',
        value: (r) => perUser(r.userEngagementDuration, r.activeUsers),
        format: 'duration',
    },
];

/** A ranked list: the row field shown as its label and the one metric GA ranked it by. */
type ListSpec = {
    key: BreakdownKey;
    title: string;
    column: string;
    metric: string;
    field: string;
    label?: (row: Row) => string;
};

// GA's top 10 of each, two related lists per card.
const LISTS: ListSpec[][] = [
    [
        {
            key: 'pages',
            title: 'Pages',
            column: 'Views',
            metric: 'screenPageViews',
            field: 'pagePath',
        },
        {
            key: 'landingPages',
            title: 'Landing pages',
            column: 'Sessions',
            metric: 'sessions',
            field: 'landingPage',
        },
    ],
    [
        {
            key: 'sources',
            title: 'Referrers',
            column: 'Sessions',
            metric: 'sessions',
            field: 'sessionSourceMedium',
        },
        {
            key: 'channels',
            title: 'Channels',
            column: 'Sessions',
            metric: 'sessions',
            field: 'sessionDefaultChannelGroup',
        },
    ],
    [
        {
            key: 'countries',
            title: 'Countries',
            column: 'Visitors',
            metric: 'activeUsers',
            field: 'country',
        },
        {
            key: 'cities',
            title: 'Cities',
            column: 'Visitors',
            metric: 'activeUsers',
            field: 'city',
            label: (r) => `${r.city}, ${r.country}`,
        },
    ],
    [
        {
            key: 'devices',
            title: 'Devices',
            column: 'Visitors',
            metric: 'activeUsers',
            field: 'deviceCategory',
        },
        {
            key: 'browsers',
            title: 'Browsers',
            column: 'Visitors',
            metric: 'activeUsers',
            field: 'browser',
        },
    ],
];

/** The tab triggers restyled for the cards: flat, underlined, no pill. */
const TRIGGER =
    'rounded-none font-normal transition-colors duration-150 focus-visible:ring-inset focus-visible:ring-offset-0 data-[state=active]:shadow-none';

function updatedLine(fetchedAt: string, t: Translate, locale: string) {
    const minutes = Math.round(
        (new Date(fetchedAt).getTime() - Date.now()) / 60000,
    );
    const when = new Intl.RelativeTimeFormat(locale, {
        numeric: 'auto',
    }).format(minutes, 'minute');

    return t('Updated :when, refreshed every 15 minutes.', { when });
}

export default function Analytics({ range, ...deferred }: Props) {
    const { report, realtime } = useDeferredBlocks({
        report: deferred.report,
        realtime: deferred.realtime,
    });

    // Realtime is cached a minute on the server, so polling faster would only reread the cache.
    usePoll(60_000, { only: ['realtime'] });

    const data = report?.status === 'ok' ? report.data : null;
    const failed = report && report.status !== 'ok' ? report.status : null;
    const { t, locale } = useFormats();

    return (
        <>
            <Head title={t('Analytics')} />
            <PageHeader
                title={t('Analytics')}
                description={
                    report?.fetchedAt
                        ? updatedLine(report.fetchedAt, t, locale)
                        : t('Visitors from Google Analytics')
                }
                actions={
                    <>
                        <LiveNow block={realtime} />
                        <RangePicker range={range} />
                    </>
                }
            />

            <motion.div
                variants={stagger}
                initial="initial"
                animate="animate"
                className="grid gap-4 px-4 py-6 md:px-8"
            >
                {failed ? (
                    <Failure status={failed} />
                ) : (
                    <>
                        <MetricsCard report={data} />
                        <div className="grid gap-4 lg:grid-cols-2">
                            {LISTS.map((lists) => (
                                <ListCard
                                    key={lists[0].key}
                                    lists={lists}
                                    report={data}
                                />
                            ))}
                        </div>
                    </>
                )}
            </motion.div>
        </>
    );
}

Analytics.layout = {
    breadcrumbs: [{ title: 'Analytics', href: analytics }],
};

/** The change against the previous period as a signed percentage; green when it is good news. */
function Delta({
    current,
    previous,
    inverse,
}: {
    current: number;
    previous: number;
    inverse?: boolean;
}) {
    const { integer } = useFormats();
    const change = percentChange(current, previous);

    if (change === null) {
        return null;
    }

    const good = inverse ? change < 0 : change > 0;

    return (
        <span
            className={cn(
                'rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums',
                change === 0
                    ? 'bg-muted text-muted-foreground'
                    : good
                      ? 'bg-positive/10 text-positive'
                      : 'bg-destructive/10 text-destructive',
            )}
        >
            {change > 0 ? '+' : change < 0 ? '−' : ''}
            {integer(Math.abs(change))}%
        </span>
    );
}

// Metric tabs over one chart (DESIGN.md: Metrics card); the selected tab picks the series.
const MetricsCard = memo(function MetricsCard({
    report,
}: {
    report: Report | null;
}) {
    const f = useFormats();
    const { t } = f;

    return (
        <MotionPanel
            variants={rise}
            className="gap-0 overflow-hidden p-0 md:p-0"
        >
            <Tabs defaultValue={METRICS[0].label}>
                <TabsList className="flex h-auto w-full justify-start overflow-x-auto rounded-none border-b bg-transparent p-0">
                    {METRICS.map((m) => {
                        const value = report
                            ? m.value(report.totals)
                            : undefined;
                        const previous = report
                            ? m.value(report.previousTotals)
                            : 0;

                        return (
                            <TabsTrigger
                                key={m.label}
                                value={m.label}
                                title={
                                    value === undefined
                                        ? undefined
                                        : changeNote(
                                              value,
                                              previous,
                                              report?.trend.length ?? 0,
                                              t,
                                              f.integer,
                                          )
                                }
                                className={cn(
                                    TRIGGER,
                                    'group grid min-w-44 flex-1 justify-stretch gap-2 border-r border-b-2 border-b-transparent bg-muted/40 p-4 text-left whitespace-normal last:border-r-0 hover:bg-muted/70 data-[state=active]:border-b-brand data-[state=active]:bg-card md:p-5',
                                )}
                            >
                                <span className="flex items-center gap-2 font-medium whitespace-nowrap text-muted-foreground">
                                    <span
                                        aria-hidden
                                        className="hidden size-1.5 rounded-full bg-brand group-data-[state=active]:block"
                                    />
                                    {t(m.label)}
                                </span>
                                <Skeleton
                                    data={value}
                                    sample={1234}
                                    label={t('Loading :name', {
                                        name: t(m.label),
                                    })}
                                >
                                    {(loaded) => (
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                                                {f[m.format](loaded)}
                                            </span>
                                            <Delta
                                                current={loaded}
                                                previous={previous}
                                                inverse={m.inverse}
                                            />
                                        </span>
                                    )}
                                </Skeleton>
                            </TabsTrigger>
                        );
                    })}
                </TabsList>
                {METRICS.map((m) => (
                    <TabsContent
                        key={m.label}
                        value={m.label}
                        className="mt-0 p-4 md:p-5"
                    >
                        {report ? (
                            <Suspense fallback={<ChartBox />}>
                                <MetricChart metric={m} report={report} />
                            </Suspense>
                        ) : (
                            <ChartBox />
                        )}
                    </TabsContent>
                ))}
            </Tabs>
        </MotionPanel>
    );
});

function MetricChart({
    metric,
    report,
}: {
    metric: (typeof METRICS)[number];
    report: Report;
}) {
    const f = useFormats();
    const format = f[metric.format];
    const label = f.t(metric.label);
    const series = useMemo(
        () => [{ label, value: metric.value, format }],
        [metric, label, format],
    );

    return <Chart trend={report.trend} series={series} />;
}

function ChartBox() {
    return <SkeletonBox height={256} width="100%" />;
}

// Related ranked lists behind tabs, with the column the selected one is ranked by.
const ListCard = memo(function ListCard({
    lists,
    report,
}: {
    lists: ListSpec[];
    report: Report | null;
}) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState(lists[0].key);
    const column = lists.find((l) => l.key === selected)?.column ?? '';

    return (
        <MotionPanel variants={rise} className="gap-0 p-0 md:p-0">
            <Tabs
                value={selected}
                onValueChange={(v) => setSelected(v as BreakdownKey)}
            >
                <header className="flex items-end justify-between gap-4 border-b px-5">
                    <TabsList className="h-auto justify-start gap-5 overflow-x-auto rounded-none bg-transparent p-0">
                        {lists.map((l) => (
                            <TabsTrigger
                                key={l.key}
                                value={l.key}
                                className={cn(
                                    TRIGGER,
                                    '-mb-px border-b-2 border-transparent px-0 py-3.5 text-muted-foreground hover:text-foreground data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:font-medium',
                                )}
                            >
                                {t(l.title)}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <span className="pb-3.5 text-xs font-medium text-muted-foreground">
                        {t(column)}
                    </span>
                </header>
                {lists.map((l) => (
                    <TabsContent
                        key={l.key}
                        value={l.key}
                        className="mt-0 min-h-[22rem] p-2"
                    >
                        <RankedRows list={l} rows={report?.[l.key]} />
                    </TabsContent>
                ))}
            </Tabs>
        </MotionPanel>
    );
});

// A ranked top 10: each row's bar is its share of the largest row.
function RankedRows({
    list,
    rows,
}: {
    list: ListSpec;
    rows: Row[] | undefined;
}) {
    const { t, integer } = useFormats();
    const max = Math.max(1, ...(rows ?? []).map((row) => +row[list.metric]));

    return (
        <Skeleton
            data={rows}
            sample={SAMPLE_ROWS}
            label={t('Loading :name', { name: t(list.title) })}
        >
            {(loaded) =>
                loaded.length === 0 ? (
                    <p className="grid min-h-[20rem] place-items-center text-center text-muted-foreground">
                        {t('Nothing in this range yet.')}
                    </p>
                ) : (
                    <ol className="grid gap-1">
                        {loaded.map((row, index) => {
                            const value = +row[list.metric];
                            const label = list.label
                                ? list.label(row)
                                : String(row[list.field]);

                            return (
                                <li
                                    key={index}
                                    className="relative h-8 overflow-hidden rounded-md"
                                >
                                    <span
                                        aria-hidden
                                        className="absolute inset-y-0 left-0 rounded-md bg-muted"
                                        style={{
                                            width: `${(value / max) * 100}%`,
                                        }}
                                    />
                                    <span className="relative flex h-full items-center justify-between gap-3 px-3 text-sm">
                                        <span
                                            className="min-w-0 truncate first-letter:uppercase"
                                            title={
                                                row.pageTitle
                                                    ? `${row.pageTitle}\n${label}`
                                                    : label
                                            }
                                        >
                                            {row.countryId && (
                                                <span
                                                    aria-hidden
                                                    className="mr-2"
                                                >
                                                    {flag(
                                                        String(row.countryId),
                                                    )}
                                                </span>
                                            )}
                                            {label}
                                        </span>
                                        <span className="shrink-0 font-semibold tabular-nums">
                                            {integer(value)}
                                        </span>
                                    </span>
                                </li>
                            );
                        })}
                    </ol>
                )
            }
        </Skeleton>
    );
}

// A typical list for the skeleton: every key reads as a number, so each row gets a measured bar.
const SAMPLE_ROWS: Row[] = Array.from(
    { length: 6 },
    () => new Proxy({}, { get: () => 1234 }) as Row,
);

// Who is on the site now (refreshed by the page's poll); the top countries show on hover.
function LiveNow({ block }: { block: Block<Realtime> | undefined }) {
    const { t, integer } = useFormats();

    if (block === undefined) {
        return <SkeletonBox height={32} width={110} />;
    }

    if (block.status !== 'ok' || !block.data) {
        return null;
    }

    const { activeUsers, countries } = block.data;
    const top = countries
        .slice(0, 5)
        .map((c) => `${c.country}: ${integer(+c.activeUsers)}`)
        .join('\n');

    return (
        <span
            title={top || t('Nobody here right now')}
            className="inline-flex h-8 shrink-0 items-center gap-2 px-1 text-sm whitespace-nowrap text-muted-foreground"
        >
            <span
                aria-hidden
                className={cn(
                    'size-2 rounded-full',
                    activeUsers > 0 ? 'bg-positive' : 'bg-muted-foreground/40',
                )}
            />
            {t(':count online', { count: integer(activeUsers) })}
        </span>
    );
}

function Failure({ status }: { status: Status }) {
    const { t } = useTranslation();
    const [title, body] =
        status === 'quota'
            ? [
                  'Google Analytics quota reached',
                  'The property used up its hourly report allowance. Figures come back within the hour.',
              ]
            : [
                  'Google Analytics is unavailable',
                  'The reports could not be read. Check that the service account still has Viewer access on the property and that the key on the Integrations page is current.',
              ];

    return (
        <Alert variant="destructive">
            <AlertTitle>{t(title)}</AlertTitle>
            <AlertDescription>{t(body)}</AlertDescription>
        </Alert>
    );
}

// Presets as one segmented pill; Custom opens a range calendar.
function RangePicker({ range }: { range: Props['range'] }) {
    const { errors } = usePage().props as { errors: Record<string, string> };
    const { t, choice, days } = useFormats();
    const analyticsRoute = useLocalizedRoute(analytics);
    const [open, setOpen] = useState(false);
    const custom = range.preset === null;

    const apply = (from: string, to: string) => {
        setOpen(false);
        router.get(analyticsRoute({ query: { from, to } }).url);
    };
    const pill = (active: boolean) =>
        cn(
            'inline-flex h-8 shrink-0 items-center rounded-full px-3 font-medium transition-colors duration-150',
            active
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
        );

    return (
        <div className="grid gap-2 sm:justify-items-end">
            <nav
                aria-label={t('Date range')}
                className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1"
            >
                {Object.entries(range.presets).map(([key, count]) => {
                    const active = range.preset === key;

                    return (
                        <Link
                            key={key}
                            href={analyticsRoute({ query: { range: key } })}
                            aria-current={active ? 'page' : undefined}
                            className={pill(active)}
                        >
                            {choice(':count day|:count days', count)}
                        </Link>
                    );
                })}
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <button type="button" className={pill(custom)}>
                            <CalendarRange
                                aria-hidden
                                className="mr-1.5 size-4"
                            />
                            {custom
                                ? days(toDate(range.from), toDate(range.to))
                                : t('Custom')}
                        </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-auto p-0">
                        <Suspense
                            fallback={<SkeletonBox height={340} width={280} />}
                        >
                            <RangeCalendar
                                from={range.from}
                                to={range.to}
                                earliest={range.earliest}
                                onApply={apply}
                            />
                        </Suspense>
                    </PopoverContent>
                </Popover>
            </nav>
            <InputError message={errors.from ?? errors.to} />
        </div>
    );
}
