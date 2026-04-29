import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import { Check, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import { lazy, Suspense, useRef, useState } from 'react';
import { SkeletonBox } from 'skullet/react';
import InputError from '@/components/input-error';
import { ChartCard, KpiCard, metrics } from '@/components/metrics-card';
import type { MiniMetric } from '@/components/metrics-card';
import { PageHeader } from '@/components/page-header';
import { RankedTableCard } from '@/components/ranked-table';
import type { ListSpec } from '@/components/ranked-table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Popover,
    PopoverAnchor,
    PopoverContent,
} from '@/components/ui/popover';
import { useDeferredBlocks } from '@/hooks/use-deferred-blocks';
import { useFormats } from '@/lib/analytics';
import type {
    Block,
    Realtime,
    Report,
    Status,
    Translate,
} from '@/lib/analytics';
import { useLocalizedRoute, useTranslation } from '@/lib/i18n';
import { stagger } from '@/lib/motion';
import { toDate } from '@/lib/utils';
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

// Lazy, so the date picker loads only when it opens.
const RangeCalendar = lazy(() => import('@/components/range-calendar'));

// GA's top 10 of each, two related lists per card.
const LISTS: ListSpec[][] = [
    [
        {
            key: 'pages',
            title: 'Pages',
            name: 'Page',
            column: 'Views',
            metric: 'screenPageViews',
            field: 'pagePath',
        },
        {
            key: 'landingPages',
            title: 'Landing pages',
            name: 'Landing page',
            column: 'Sessions',
            metric: 'sessions',
            field: 'landingPage',
        },
    ],
    [
        {
            key: 'sources',
            title: 'Referrers',
            name: 'Source',
            column: 'Sessions',
            metric: 'sessions',
            field: 'sessionSourceMedium',
        },
        {
            key: 'channels',
            title: 'Channels',
            name: 'Channel',
            column: 'Sessions',
            metric: 'sessions',
            field: 'sessionDefaultChannelGroup',
        },
    ],
    [
        {
            key: 'countries',
            title: 'Countries',
            name: 'Country',
            column: 'Visitors',
            metric: 'activeUsers',
            field: 'country',
        },
        {
            key: 'cities',
            title: 'Cities',
            name: 'City',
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
            name: 'Device',
            column: 'Visitors',
            metric: 'activeUsers',
            field: 'deviceCategory',
        },
        {
            key: 'browsers',
            title: 'Browsers',
            name: 'Browser',
            column: 'Visitors',
            metric: 'activeUsers',
            field: 'browser',
        },
    ],
];

const COUNTS = metrics('Visitors', 'Page views', 'Sessions');
const RATES = metrics('Bounce rate', 'Average engagement time');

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
    const f = useFormats();
    const { t, locale } = f;
    const live = realtime?.status === 'ok' ? realtime.data : undefined;
    const minis: MiniMetric[] = RATES.map((m) => ({
        label: m.label,
        value: data ? m.value(data.totals) : undefined,
        format: f[m.format],
        spark: m,
    }));

    // Who is on the site now, refreshed by the poll; left out when GA cannot say.
    if (!realtime || live) {
        minis.push({
            label: 'Online now',
            value: live?.activeUsers,
            format: f.integer,
        });
    }

    return (
        <>
            <Head title={t('Analytics')} />
            <PageHeader
                title={t('Analytics')}
                actions={<RangePicker range={range} />}
            />

            <motion.div
                variants={stagger}
                initial="initial"
                animate="animate"
                className="grid gap-6 pb-12"
            >
                {failed ? (
                    <Failure status={failed} />
                ) : (
                    <>
                        <KpiCard report={data} metrics={COUNTS} />
                        <ChartCard
                            report={data}
                            metrics={COUNTS}
                            minis={minis}
                        />
                        <div className="grid gap-6 lg:grid-cols-2">
                            {LISTS.map((lists) => (
                                <RankedTableCard
                                    key={lists[0].key}
                                    lists={lists}
                                    report={data}
                                />
                            ))}
                        </div>
                        {report?.fetchedAt && (
                            <p className="text-[13px] text-muted-foreground">
                                {updatedLine(report.fetchedAt, t, locale)}
                            </p>
                        )}
                    </>
                )}
            </motion.div>
        </>
    );
}

Analytics.layout = {
    breadcrumbs: [{ title: 'Analytics', href: analytics }],
};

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

// The period as Ghost's quiet text menu; Custom range opens a range calendar under it.
function RangePicker({ range }: { range: Props['range'] }) {
    const { errors } = usePage().props as { errors: Record<string, string> };
    const { t, choice, days } = useFormats();
    const analyticsRoute = useLocalizedRoute(analytics);
    const [open, setOpen] = useState(false);
    // Set when Custom range is picked: the calendar opens once the menu has closed, so it keeps the focus.
    const pickingCustom = useRef(false);
    const custom = range.preset === null;
    const presets = Object.entries(range.presets);
    const current = presets.find(([key]) => key === range.preset);

    const apply = (from: string, to: string) => {
        setOpen(false);
        router.get(analyticsRoute({ query: { from, to } }).url);
    };

    return (
        <div className="grid gap-2 sm:justify-items-end">
            <Popover open={open} onOpenChange={setOpen}>
                <DropdownMenu>
                    <PopoverAnchor asChild>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                aria-label={t('Date range')}
                                className="flex h-8 items-center gap-1 rounded-md text-sm font-medium whitespace-nowrap text-foreground outline-hidden transition-colors duration-150 hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                            >
                                {current
                                    ? choice(
                                          'Last :count day|Last :count days',
                                          current[1],
                                      )
                                    : days(
                                          toDate(range.from),
                                          toDate(range.to),
                                      )}
                                <ChevronDown
                                    aria-hidden
                                    className="size-4 text-muted-foreground"
                                    strokeWidth={2}
                                />
                            </button>
                        </DropdownMenuTrigger>
                    </PopoverAnchor>
                    <DropdownMenuContent
                        align="end"
                        className="min-w-48"
                        onCloseAutoFocus={(event) => {
                            if (pickingCustom.current) {
                                pickingCustom.current = false;
                                event.preventDefault();
                                setOpen(true);
                            }
                        }}
                    >
                        <DropdownMenuLabel>{t('Period')}</DropdownMenuLabel>
                        {presets.map(([key, count]) => (
                            <DropdownMenuItem key={key} asChild>
                                <Link
                                    href={analyticsRoute({
                                        query: { range: key },
                                    })}
                                    aria-current={
                                        range.preset === key
                                            ? 'page'
                                            : undefined
                                    }
                                >
                                    {choice(
                                        'Last :count day|Last :count days',
                                        count,
                                    )}
                                    {range.preset === key && (
                                        <Check
                                            aria-hidden
                                            className="ml-auto"
                                        />
                                    )}
                                </Link>
                            </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onSelect={() => (pickingCustom.current = true)}
                        >
                            {t('Custom range')}
                            {custom && (
                                <Check aria-hidden className="ml-auto" />
                            )}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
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
            <InputError message={errors.from ?? errors.to} />
        </div>
    );
}
