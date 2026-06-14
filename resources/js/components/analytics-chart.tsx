import { useReducedMotion } from 'motion/react';
import { useId, useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import type { TrendPoint } from '@/lib/analytics';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** Users (filled) and sessions (line) per day. Default export so pages can lazy-load recharts. */
export default function AnalyticsChart({
    trend,
    compact = false,
}: {
    trend: TrendPoint[];
    compact?: boolean;
}) {
    const { t, locale } = useTranslation();
    const reduce = useReducedMotion();
    const id = useId();
    const config = {
        users: { label: t('Users'), color: 'var(--chart-1)' },
        sessions: { label: t('Sessions'), color: 'var(--chart-4)' },
    } satisfies ChartConfig;
    const data = useMemo(() => {
        const day = new Intl.DateTimeFormat(locale, {
            month: 'short',
            day: 'numeric',
        });

        return trend.map((point) => ({
            ...point,
            label: day.format(new Date(point.date)),
        }));
    }, [trend, locale]);

    return (
        <ChartContainer
            config={config}
            className={cn('aspect-auto w-full', compact ? 'h-28' : 'h-48')}
        >
            <AreaChart
                accessibilityLayer
                data={data}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
                <defs>
                    <linearGradient
                        id={`${id}-users`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="var(--color-users)"
                            stopOpacity={0.18}
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--color-users)"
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
                    width={40}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    hide={compact}
                />
                <ChartTooltip
                    content={<ChartTooltipContent indicator="line" />}
                />
                <Area
                    dataKey="sessions"
                    type="monotone"
                    stroke="var(--color-sessions)"
                    strokeWidth={1.5}
                    fill="none"
                    isAnimationActive={!reduce}
                />
                <Area
                    dataKey="users"
                    type="monotone"
                    stroke="var(--color-users)"
                    strokeWidth={2}
                    fill={`url(#${id}-users)`}
                    isAnimationActive={!reduce}
                />
            </AreaChart>
        </ChartContainer>
    );
}
