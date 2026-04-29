import { useId, useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { useFormats } from '@/lib/analytics';
import type { TrendPoint } from '@/lib/analytics';
import { cn } from '@/lib/utils';

/**
 * One metric per day, after Ghost 5's dashboard chart: a monotone line over a soft fill, a dashed vertical
 * gridline per day, no value axis, the first and last day under the chart and a dashed cursor. `spark` drops
 * everything but the line, for mini metrics. Default export so pages can lazy-load recharts.
 */
export default function AnalyticsChart({
    trend,
    label,
    value,
    format,
    color = 'var(--chart-1)',
    spark = false,
    className,
}: {
    trend: TrendPoint[];
    label: string;
    value: (point: TrendPoint) => number;
    format: (value: number) => string;
    /** A chart token, `var(--chart-N)`. */
    color?: string;
    /** A sparkline: no grid, dates or tooltip. */
    spark?: boolean;
    /** The chart's height. */
    className?: string;
}) {
    const { day } = useFormats();
    const fillId = `fill-${useId().replace(/:/g, '')}`;
    const config = { value: { label, color } } satisfies ChartConfig;
    const data = useMemo(
        () =>
            trend.map((point) => ({
                label: day(new Date(point.date)),
                value: value(point),
            })),
        [trend, value, day],
    );
    const max = Math.max(0, ...data.map((d) => d.value));

    const chart = (
        <ChartContainer
            config={config}
            className={cn('aspect-auto w-full text-[11px]', className)}
        >
            <AreaChart
                accessibilityLayer={!spark}
                data={data}
                margin={{ left: 1, right: 1, top: 2, bottom: 0 }}
            >
                <defs>
                    <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                        <stop
                            offset="0%"
                            stopColor="var(--color-value)"
                            stopOpacity={0.2}
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--color-value)"
                            stopOpacity={spark ? 0 : 0.1}
                        />
                    </linearGradient>
                </defs>
                {!spark && (
                    <CartesianGrid
                        horizontal={false}
                        stroke="var(--chart-grid)"
                        strokeDasharray="3 4"
                    />
                )}
                <XAxis
                    dataKey="label"
                    hide={spark}
                    interval={0}
                    tick={false}
                    tickLine={false}
                    height={1}
                    axisLine={{ stroke: 'var(--chart-grid)', strokeWidth: 1 }}
                />
                <YAxis hide domain={[0, max || 1]} />
                {!spark && (
                    <ChartTooltip
                        cursor={{
                            stroke: 'var(--muted-foreground)',
                            strokeDasharray: '3 4',
                        }}
                        isAnimationActive={false}
                        content={({ active, payload }) => {
                            const point = payload?.[0]?.payload as
                                | (typeof data)[number]
                                | undefined;

                            return active && point ? (
                                <div className="grid gap-2 rounded-[9px] bg-background p-3 shadow-lg">
                                    <span className="text-xs leading-none font-medium whitespace-nowrap text-muted-foreground">
                                        {point.label}
                                    </span>
                                    <span className="flex items-baseline gap-1.5 leading-none whitespace-nowrap">
                                        <span
                                            aria-hidden
                                            className="size-[9px] shrink-0 self-center rounded-full"
                                            style={{ backgroundColor: color }}
                                        />
                                        <span className="text-[15px] font-bold text-foreground tabular-nums">
                                            {format(point.value)}
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            {label}
                                        </span>
                                    </span>
                                </div>
                            ) : null;
                        }}
                    />
                )}
                <Area
                    dataKey="value"
                    type="monotone"
                    stroke="var(--color-value)"
                    strokeWidth={spark ? 1.5 : 2}
                    fill={`url(#${fillId})`}
                    activeDot={false}
                    isAnimationActive={false}
                />
            </AreaChart>
        </ChartContainer>
    );

    if (spark || !data.length) {
        return chart;
    }

    return (
        <div>
            {chart}
            <div className="flex justify-between pt-2 text-[11px] leading-none font-medium text-muted-foreground">
                <span>{data[0].label}</span>
                <span>{data[data.length - 1].label}</span>
            </div>
        </div>
    );
}
