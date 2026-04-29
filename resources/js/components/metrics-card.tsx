import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Check, ChevronDown } from 'lucide-react';
import { lazy, memo, Suspense, useState } from 'react';
import { Skeleton, SkeletonBox } from 'skullet/react';
import { Panel } from '@/components/panel';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    changeNote,
    percentChange,
    perUser,
    useFormats,
} from '@/lib/analytics';
import type { Formats, Report, Totals } from '@/lib/analytics';
import { rise } from '@/lib/motion';
import { cn } from '@/lib/utils';

// Lazy, so recharts loads only when there is a chart to draw.
const Chart = lazy(() => import('@/components/analytics-chart'));

const MotionPanel = motion.create(Panel);

export type Metric = {
    label: string;
    /** Reads a period's totals and a day of the trend alike (both carry the same metrics). */
    value: (r: Totals) => number;
    format: Exclude<keyof Formats, 'day' | 'days'>;
    /** The series colour, a chart token. */
    color: string;
    /** A rise is bad news (bounce rate). */
    inverse?: boolean;
};

export const METRICS: Metric[] = [
    {
        label: 'Visitors',
        value: (r) => r.totalUsers,
        format: 'integer',
        color: 'var(--chart-1)',
    },
    {
        label: 'Page views',
        value: (r) => r.screenPageViews,
        format: 'integer',
        color: 'var(--chart-1)',
    },
    {
        label: 'Sessions',
        value: (r) => r.sessions,
        format: 'integer',
        color: 'var(--chart-1)',
    },
    {
        label: 'Bounce rate',
        value: (r) => r.bounceRate,
        format: 'percent',
        color: 'var(--chart-1)',
        inverse: true,
    },
    {
        label: 'Average engagement time',
        value: (r) => perUser(r.userEngagementDuration, r.activeUsers),
        format: 'duration',
        color: 'var(--chart-1)',
    },
    {
        label: 'Pages per session',
        value: (r) => (r.sessions > 0 ? r.screenPageViews / r.sessions : 0),
        format: 'decimal',
        color: 'var(--chart-1)',
    },
];

/** Picks metrics by label, in the given order. */
export const metrics = (...labels: string[]) =>
    labels.map((label) => METRICS.find((m) => m.label === label)!);

/**
 * Ghost 5's dashboard columns: side by side, split by vertical hairlines; stacked with horizontal ones on phones.
 */
const COLUMNS = 'flex flex-col sm:flex-row';
const COLUMN =
    'min-w-0 flex-1 border-t py-4 first:border-t-0 first:pt-0 last:pb-0 sm:border-t-0 sm:border-l sm:px-6 sm:py-1 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0';

/**
 * The KPI card (DESIGN.md: KPI card): a bold label over a large number with the change beside it, per column.
 */
export const KpiCard = memo(function KpiCard({
    report,
    metrics,
    className,
}: {
    report: Report | null;
    metrics: Metric[];
    className?: string;
}) {
    const f = useFormats();
    const { t } = f;

    return (
        <MotionPanel variants={rise} className={className}>
            <div className={COLUMNS}>
                {metrics.map((m) => (
                    <div key={m.label} className={COLUMN}>
                        <h3 className="mb-2 text-[15.5px] leading-none font-bold tracking-[-0.3px] whitespace-nowrap text-foreground">
                            {t(m.label)}
                        </h3>
                        <Skeleton
                            data={report ? m.value(report.totals) : undefined}
                            sample={12345}
                            label={t('Loading :name', { name: t(m.label) })}
                        >
                            {(loaded) => (
                                <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
                                    <span className="text-[32px] leading-none font-bold tracking-[-0.8px] text-foreground tabular-nums">
                                        {f[m.format](loaded)}
                                    </span>
                                    <Change
                                        current={loaded}
                                        previous={
                                            report
                                                ? m.value(report.previousTotals)
                                                : 11000
                                        }
                                        days={report?.trend.length ?? 0}
                                        inverse={m.inverse}
                                    />
                                </div>
                            )}
                        </Skeleton>
                    </div>
                ))}
            </div>
        </MotionPanel>
    );
});

export type MiniMetric = {
    label: string;
    /** Undefined while it loads. */
    value: number | undefined;
    format: (value: number) => string;
    /** Draws the metric's daily trend as a sparkline. */
    spark?: Metric;
};

/**
 * The chart card (DESIGN.md: Chart card): the title is a metric menu over one area chart, with an optional row of
 * mini metrics under it.
 */
export const ChartCard = memo(function ChartCard({
    report,
    metrics,
    minis,
    compact = false,
    className,
}: {
    report: Report | null;
    metrics: Metric[];
    minis?: MiniMetric[];
    /** A shorter chart, for the dashboard. */
    compact?: boolean;
    className?: string;
}) {
    const f = useFormats();
    const { t } = f;
    const [selected, setSelected] = useState(metrics[0]);

    return (
        <MotionPanel variants={rise} className={cn('gap-6', className)}>
            <div className="grid gap-5">
                <DropdownMenu>
                    <DropdownMenuTrigger className="-mx-1 -my-1 flex w-fit items-center gap-1 rounded-md px-1 py-1 text-[15px] leading-none font-bold tracking-[-0.3px] text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50">
                        {t(selected.label)}
                        <ChevronDown
                            aria-hidden
                            className="size-4 text-muted-foreground"
                            strokeWidth={2}
                        />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-48">
                        {metrics.map((m) => (
                            <DropdownMenuItem
                                key={m.label}
                                onSelect={() => setSelected(m)}
                            >
                                {t(m.label)}
                                {m === selected && (
                                    <Check aria-hidden className="ml-auto" />
                                )}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
                {report ? (
                    <Suspense fallback={<ChartBox compact={compact} />}>
                        <Chart
                            trend={report.trend}
                            label={t(selected.label)}
                            value={selected.value}
                            format={f[selected.format]}
                            color={selected.color}
                            className={compact ? 'h-[120px]' : 'h-[200px]'}
                        />
                    </Suspense>
                ) : (
                    <ChartBox compact={compact} />
                )}
            </div>
            {minis && (
                <div className={COLUMNS}>
                    {minis.map((mini) => (
                        <div
                            key={mini.label}
                            className={cn(COLUMN, 'flex items-end gap-4')}
                        >
                            <div className="grid shrink-0 gap-2">
                                <span className="text-[13px] leading-none font-medium whitespace-nowrap text-muted-foreground">
                                    {t(mini.label)}
                                </span>
                                <Skeleton
                                    data={mini.value}
                                    sample={1234}
                                    label={t('Loading :name', {
                                        name: t(mini.label),
                                    })}
                                >
                                    {(loaded) => (
                                        <span className="text-[26px] leading-none font-bold tracking-[-0.4px] text-foreground tabular-nums">
                                            {mini.format(loaded)}
                                        </span>
                                    )}
                                </Skeleton>
                            </div>
                            {mini.spark && report && (
                                <Suspense fallback={null}>
                                    <Chart
                                        trend={report.trend}
                                        label={t(mini.label)}
                                        value={mini.spark.value}
                                        format={f[mini.spark.format]}
                                        color={mini.spark.color}
                                        spark
                                        className="ml-auto h-10 max-w-40 min-w-0 flex-1"
                                    />
                                </Suspense>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </MotionPanel>
    );
});

function ChartBox({ compact }: { compact: boolean }) {
    // The chart plus the row of dates under it.
    return (
        <div className={compact ? 'h-[139px]' : 'h-[219px]'}>
            <SkeletonBox height="100%" width="100%" />
        </div>
    );
}

/**
 * The change against the previous period, Ghost's way: an arrow and the percentage in green or red, no badge;
 * judged by whether the change is good news, the sentence on hover.
 */
function Change({
    current,
    previous,
    days,
    inverse,
}: {
    current: number;
    previous: number;
    days: number;
    inverse?: boolean;
}) {
    const { t, integer } = useFormats();
    const change = percentChange(current, previous);

    if (change === null) {
        return null;
    }

    const good = inverse ? change < 0 : change > 0;
    const Icon = change < 0 ? ArrowDown : ArrowUp;

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <span
                    className={cn(
                        'mb-[3px] inline-flex items-center gap-0.5 text-[15px] leading-none font-medium tabular-nums',
                        change === 0
                            ? 'text-muted-foreground'
                            : good
                              ? 'text-positive'
                              : 'text-destructive',
                    )}
                >
                    {change !== 0 && (
                        <Icon
                            aria-hidden
                            className="size-3.5"
                            strokeWidth={2.25}
                        />
                    )}
                    {change > 0 ? '+' : change < 0 ? '−' : ''}
                    {integer(Math.abs(change))}%
                </span>
            </TooltipTrigger>
            <TooltipContent className="max-w-[240px]">
                {changeNote(current, previous, days, t, integer)}
            </TooltipContent>
        </Tooltip>
    );
}
