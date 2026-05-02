import { useReducedMotion } from 'motion/react';
import { useId, useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { useFormats } from '@/lib/analytics';
import type { TrendPoint } from '@/lib/analytics';
import { cn } from '@/lib/utils';

export type Series = {
    label: string;
    value: (point: TrendPoint) => number;
    /** Axis and tooltip format; plain numbers without it. */
    format?: (value: number) => string;
};

const COLORS = ['var(--chart-1)', 'var(--chart-4)'];

/**
 * Up to two series per day: the first filled, the second a line, with a legend when there are two.
 * Default export so pages can lazy-load recharts.
 */
export default function AnalyticsChart({
    trend,
    series,
    compact = false,
}: {
    trend: TrendPoint[];
    series: Series[];
    compact?: boolean;
}) {
    const { day } = useFormats();
    const reduce = useReducedMotion();
    const id = useId();
    const config = Object.fromEntries(
        series.map((s, i) => [`s${i}`, { label: s.label, color: COLORS[i] }]),
    ) satisfies ChartConfig;
    const data = useMemo(
        () =>
            trend.map((point) => ({
                label: day(new Date(point.date)),
                ...Object.fromEntries(
                    series.map((s, i) => [`s${i}`, s.value(point)]),
                ),
            })),
        [trend, series, day],
    );
    const format = series[0].format;

    return (
        <ChartContainer
            config={config}
            className={cn('aspect-auto w-full', compact ? 'h-20' : 'h-64')}
        >
            <AreaChart
                accessibilityLayer
                data={data}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
                <defs>
                    <linearGradient
                        id={`${id}-fill`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="var(--color-s0)"
                            stopOpacity={0.18}
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--color-s0)"
                            stopOpacity={0}
                        />
                    </linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={32}
                    tickMargin={8}
                    hide={compact}
                />
                <YAxis
                    width={48}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    tickFormatter={format}
                    hide={compact}
                />
                <ChartTooltip
                    content={
                        <ChartTooltipContent
                            indicator="line"
                            formatter={
                                format &&
                                ((value) => (
                                    <span className="font-medium tabular-nums">
                                        {format(Number(value))}
                                    </span>
                                ))
                            }
                        />
                    }
                />
                {!compact && series.length > 1 && (
                    <ChartLegend
                        verticalAlign="top"
                        align="right"
                        content={
                            <ChartLegendContent className="justify-end pt-0 pb-3" />
                        }
                    />
                )}
                {series.map((_, i) => (
                    <Area
                        key={i}
                        dataKey={`s${i}`}
                        type="monotone"
                        stroke={`var(--color-s${i})`}
                        strokeWidth={i === 0 ? 2 : 1.5}
                        fill={i === 0 ? `url(#${id}-fill)` : 'none'}
                        isAnimationActive={!reduce}
                    />
                ))}
            </AreaChart>
        </ChartContainer>
    );
}
