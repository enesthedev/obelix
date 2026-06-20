import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import {
    Activity,
    CalendarRange,
    Clock,
    MousePointerClick,
    Percent,
    Radio,
    UserPlus,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { lazy, Suspense, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Skeleton, SkeletonBox } from 'skullet/react';
import InputError from '@/components/input-error';
import { Metric } from '@/components/metric';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useDeferredBlocks } from '@/hooks/use-deferred-blocks';
import {
    changeNote,
    duration,
    integer,
    percent,
    perUser,
} from '@/lib/analytics';
import type {
    Block,
    BreakdownKey,
    Realtime,
    Report,
    Row,
    Status,
    Totals,
} from '@/lib/analytics';
import { rise, stagger } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { analytics } from '@/routes';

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

// Lazy, so recharts loads only when there is a chart to draw.
const Chart = lazy(() => import('@/components/analytics-chart'));

const avgEngagement = (t: Totals) =>
    perUser(t.userEngagementDuration, t.activeUsers);

// The period's figures, each against the previous period; the realtime card goes in after the first three.
const TOTAL_CARDS: {
    icon: LucideIcon;
    label: string;
    pick: (t: Totals) => number;
    format?: (n: number) => string;
}[] = [
    { icon: Users, label: 'Users', pick: (t) => t.totalUsers },
    { icon: UserPlus, label: 'New users', pick: (t) => t.newUsers },
    { icon: MousePointerClick, label: 'Sessions', pick: (t) => t.sessions },
    {
        icon: Percent,
        label: 'Engagement rate',
        pick: (t) => t.engagementRate,
        format: percent,
    },
    {
        icon: Clock,
        label: 'Average engagement time',
        pick: avgEngagement,
        format: duration,
    },
    { icon: Activity, label: 'Key events', pick: (t) => t.keyEvents },
];

type Column = [string, (row: Row) => string];

const count = (name: string, key: string): Column => [
    name,
    (r) => integer(+r[key]),
];
const SESSION_COLUMNS = [
    count('Sessions', 'sessions'),
    count('Users', 'totalUsers'),
    count('Key events', 'keyEvents'),
];
const USER_COLUMNS = [
    count('Users', 'activeUsers'),
    count('Sessions', 'sessions'),
];

// GA's top 10 for each, in GoogleAnalytics::BREAKDOWNS' order.
const BREAKDOWNS: {
    key: BreakdownKey;
    title: string;
    description?: string;
    label: (row: Row) => ReactNode;
    columns: Column[];
}[] = [
    {
        key: 'channels',
        title: 'Channels',
        description: 'How visitors found you',
        label: (r) => r.sessionDefaultChannelGroup,
        columns: SESSION_COLUMNS,
    },
    {
        key: 'sources',
        title: 'Source and medium',
        description: 'Where sessions came from',
        label: (r) => r.sessionSourceMedium,
        columns: SESSION_COLUMNS,
    },
    {
        key: 'pages',
        title: 'Top pages',
        description: 'The most viewed pages',
        label: (r) => (
            <span className="grid">
                <span className="truncate">{r.pageTitle}</span>
                <span className="truncate text-xs text-muted-foreground">
                    {r.pagePath}
                </span>
            </span>
        ),
        columns: [
            count('Views', 'screenPageViews'),
            count('Users', 'activeUsers'),
            [
                'Avg. time',
                (r) =>
                    duration(
                        perUser(+r.userEngagementDuration, +r.activeUsers),
                    ),
            ],
        ],
    },
    {
        key: 'landingPages',
        title: 'Landing pages',
        description: 'Where sessions started',
        label: (r) => r.landingPage,
        columns: [
            count('Sessions', 'sessions'),
            ['Engaged', (r) => percent(+r.engagementRate)],
            count('Key events', 'keyEvents'),
        ],
    },
    {
        key: 'countries',
        title: 'Countries',
        label: (r) => r.country,
        columns: USER_COLUMNS,
    },
    {
        key: 'cities',
        title: 'Cities',
        label: (r) => `${r.city}, ${r.country}`,
        columns: USER_COLUMNS,
    },
    {
        key: 'devices',
        title: 'Devices',
        label: (r) => r.deviceCategory,
        columns: USER_COLUMNS,
    },
    {
        key: 'browsers',
        title: 'Browsers',
        label: (r) => r.browser,
        columns: USER_COLUMNS,
    },
    {
        key: 'keyEvents',
        title: 'Key events',
        description: 'Events you marked as key events in Google Analytics',
        label: (r) => r.eventName,
        columns: [count('Count', 'keyEvents')],
    },
];

// A typical top-10 row for the tables' skeleton: every key reads as a number, so each cell gets a measured bar.
const SAMPLE_ROWS: Row[] = Array.from(
    { length: 6 },
    () => new Proxy({}, { get: () => 1234 }) as Row,
);

const UPDATED = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

function updatedLine(fetchedAt: string) {
    const minutes = Math.round(
        (new Date(fetchedAt).getTime() - Date.now()) / 60000,
    );

    return `Updated ${UPDATED.format(minutes, 'minute')}, refreshed every 15 minutes.`;
}

const MotionPanel = motion.create(Panel);

export default function Analytics({ range, ...deferred }: Props) {
    const { report, realtime } = useDeferredBlocks({
        report: deferred.report,
        realtime: deferred.realtime,
    });

    // Realtime is cached a minute on the server, so polling faster would only reread the cache.
    usePoll(60_000, { only: ['realtime'] });

    const data = report?.status === 'ok' ? report.data : null;
    const failed = report && report.status !== 'ok' ? report.status : null;
    const live = realtime?.status === 'ok' ? realtime.data : null;
    const days = data?.trend.length ?? 0;
    const totalCard = ({ pick, ...card }: (typeof TOTAL_CARDS)[number]) => (
        <Metric
            key={card.label}
            {...card}
            value={report && (data ? pick(data.totals) : null)}
            note={
                data
                    ? changeNote(
                          pick(data.totals),
                          pick(data.previousTotals),
                          days,
                      )
                    : failed
                      ? 'Unavailable'
                      : undefined
            }
        />
    );

    return (
        <>
            <Head title="Analytics" />
            <PageHeader
                title="Analytics"
                description={
                    report?.fetchedAt
                        ? updatedLine(report.fetchedAt)
                        : 'Visitors from Google Analytics'
                }
                actions={<RangePicker range={range} />}
            />

            <motion.div
                variants={stagger}
                initial="initial"
                animate="animate"
                className="grid gap-4 px-4 py-6 md:px-8"
            >
                {failed && <Failure status={failed} />}

                <motion.div
                    variants={rise}
                    className="grid grid-cols-2 gap-4 lg:grid-cols-4"
                >
                    {TOTAL_CARDS.slice(0, 3).map(totalCard)}
                    <Metric
                        icon={Radio}
                        label="Active users, last 30 minutes"
                        value={realtime && (live ? live.activeUsers : null)}
                        note={
                            live
                                ? topCountries(live.countries)
                                : realtime && 'Unavailable'
                        }
                    />
                    {TOTAL_CARDS.slice(3).map(totalCard)}
                </motion.div>

                {!failed && (
                    <>
                        <MotionPanel
                            variants={rise}
                            title="Users over time"
                            description={`Users and sessions per day, ${range.from} to ${range.to}`}
                        >
                            {data ? (
                                <Suspense fallback={<ChartBox />}>
                                    <Chart trend={data.trend} />
                                </Suspense>
                            ) : (
                                <ChartBox />
                            )}
                        </MotionPanel>

                        {/* Masonry: each card is as tall as its rows, up to a cap where its table scrolls. */}
                        <div className="gap-4 xl:columns-2 [&>*]:mb-4 [&>*]:break-inside-avoid">
                            {BREAKDOWNS.map(({ key, ...breakdown }) => (
                                <Breakdown
                                    key={key}
                                    {...breakdown}
                                    rows={data?.[key]}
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
    breadcrumbs: [{ title: 'Analytics', href: analytics() }],
};

function topCountries(countries: Row[]) {
    const top = countries.slice(0, 3).map((c) => c.country);

    return top.length ? top.join(', ') : 'Nobody here right now';
}

// A fixed top 10 from GA, so a plain ranked table: no search, sort or paging.
function Breakdown({
    title,
    description,
    rows,
    label,
    columns,
}: {
    title: string;
    description?: string;
    rows: Row[] | undefined;
    label: (row: Row) => ReactNode;
    columns: Column[];
}) {
    return (
        <MotionPanel variants={rise} title={title} description={description}>
            {/* Capped so a long breakdown scrolls inside its card instead of stretching the column. */}
            <Skeleton
                data={rows}
                sample={SAMPLE_ROWS}
                label={`Loading ${title}`}
            >
                {(loaded) =>
                    loaded.length === 0 ? (
                        <p className="rounded-lg bg-muted p-6 text-center text-muted-foreground">
                            Nothing in this range yet.
                        </p>
                    ) : (
                        <div className="-mx-5 md:-mx-6 [&>[data-slot=table-container]]:max-h-[26rem] [&>[data-slot=table-container]]:overflow-y-auto">
                            <Table className="table-fixed">
                                <TableHeader className="sticky top-0 z-10 bg-card">
                                    <TableRow>
                                        <TableHead className="w-1/2 pl-5 md:pl-6">
                                            {title}
                                        </TableHead>
                                        {columns.map(([name]) => (
                                            <TableHead
                                                key={name}
                                                className="text-right last:pr-5 md:last:pr-6"
                                            >
                                                {name}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loaded.map((row, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="truncate pl-5 md:pl-6">
                                                {label(row)}
                                            </TableCell>
                                            {columns.map(([name, cell]) => (
                                                <TableCell
                                                    key={name}
                                                    className="text-right tabular-nums last:pr-5 md:last:pr-6"
                                                >
                                                    {cell(row)}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )
                }
            </Skeleton>
        </MotionPanel>
    );
}

function ChartBox() {
    return <SkeletonBox height={192} width="100%" />;
}

function Failure({ status }: { status: Status }) {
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
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>{body}</AlertDescription>
        </Alert>
    );
}

// Presets as one segmented pill; Custom opens two date inputs and Apply.
function RangePicker({ range }: { range: Props['range'] }) {
    const { errors } = usePage().props as { errors: Record<string, string> };
    const [custom, setCustom] = useState(range.preset === null);
    const [from, setFrom] = useState(range.from);
    const [to, setTo] = useState(range.to);
    const today = new Date().toISOString().slice(0, 10);

    const apply = (event: FormEvent) => {
        event.preventDefault();
        router.get(analytics({ query: { from, to } }).url);
    };
    const pill = (active: boolean) =>
        cn(
            'inline-flex h-8 shrink-0 items-center rounded-full px-3 font-medium transition-colors duration-150',
            active
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
        );

    return (
        <div className="grid gap-3 sm:justify-items-end">
            <nav
                aria-label="Date range"
                className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1"
            >
                {Object.entries(range.presets).map(([key, days]) => {
                    const active = !custom && range.preset === key;

                    return (
                        <Link
                            key={key}
                            href={analytics({ query: { range: key } })}
                            aria-current={active ? 'page' : undefined}
                            onClick={() => setCustom(false)}
                            className={pill(active)}
                        >
                            {days} days
                        </Link>
                    );
                })}
                <button
                    type="button"
                    aria-expanded={custom}
                    onClick={() => setCustom(true)}
                    className={pill(custom)}
                >
                    <CalendarRange aria-hidden className="mr-1.5 size-4" />
                    Custom
                </button>
            </nav>
            {custom && (
                <form
                    onSubmit={apply}
                    className="flex flex-wrap items-center gap-2"
                >
                    <Input
                        type="date"
                        aria-label="From"
                        value={from}
                        min={range.earliest}
                        max={to}
                        onChange={(event) => setFrom(event.target.value)}
                        className="h-9 w-40 rounded-full"
                    />
                    <Input
                        type="date"
                        aria-label="To"
                        value={to}
                        min={from}
                        max={today}
                        onChange={(event) => setTo(event.target.value)}
                        className="h-9 w-40 rounded-full"
                    />
                    <Button type="submit" size="sm">
                        Apply
                    </Button>
                    <InputError message={errors.from ?? errors.to} />
                </form>
            )}
        </div>
    );
}
