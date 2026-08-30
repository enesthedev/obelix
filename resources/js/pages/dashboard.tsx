import { Head } from '@inertiajs/react';
import { BookOpen, Rocket } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { AvatarGroup } from '@/components/avatar-group';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { Badge } from '@/components/ui/badge';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useCountUp } from '@/hooks/use-count-up';
import { rise, slide, stagger } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';

// Sample data so the starter kit has something to show. Replace it with props
// from a controller when you build the real dashboard.
const today = new Date();
const series = (base: number, growth: number, wave: number) =>
    Array.from({ length: 180 }, (_, i) => {
        const date = new Date(today);
        date.setDate(today.getDate() - (179 - i));

        return {
            date: date.toISOString().slice(0, 10),
            value: Math.max(
                0,
                Math.round(
                    base +
                        i * growth +
                        Math.sin(i / 4) * wave +
                        Math.cos(i / 11) * wave * 0.6,
                ),
            ),
        };
    });

const money = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
});
const count = new Intl.NumberFormat('en-US');
const shortDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
});
const formatDate = (value: string) => shortDate.format(new Date(value));

const metrics = [
    {
        key: 'revenue',
        label: 'Revenue',
        data: series(2400, 9, 380),
        total: 'sum',
        format: (value: number) => money.format(value),
    },
    {
        key: 'subscribers',
        label: 'Subscribers',
        data: series(1650, 2.2, 40),
        total: 'last',
        format: (value: number) => count.format(Math.round(value)),
    },
    {
        key: 'active',
        label: 'Active users',
        data: series(820, 1.4, 120),
        total: 'average',
        format: (value: number) => count.format(Math.round(value)),
    },
] as const;

type MetricKey = (typeof metrics)[number]['key'];

const ranges = {
    '7': 'Last 7 days',
    '30': 'Last 30 days',
    '90': 'Last 90 days',
};
type Range = keyof typeof ranges;

function summarize(metric: (typeof metrics)[number], days: number) {
    const values = metric.data.map((point) => point.value);
    const reduce = (slice: number[]) =>
        metric.total === 'sum'
            ? slice.reduce((sum, value) => sum + value, 0)
            : metric.total === 'last'
              ? slice[slice.length - 1]
              : slice.reduce((sum, value) => sum + value, 0) / slice.length;
    const current = reduce(values.slice(-days));
    const previous = reduce(values.slice(-days * 2, -days));

    return { current, change: ((current - previous) / previous) * 100 };
}

const plans = [
    {
        name: 'Starter',
        customers: 1284,
        change: 4.2,
        people: [
            'Ada Lovelace',
            'Alan Turing',
            'Grace Hopper',
            'Linus Torvalds',
            'Margaret Hamilton',
        ],
    },
    {
        name: 'Team',
        customers: 612,
        change: 9.8,
        people: [
            'Ken Thompson',
            'Barbara Liskov',
            'Dennis Ritchie',
            'Frances Allen',
        ],
    },
    {
        name: 'Business',
        customers: 148,
        change: -1.6,
        people: ['Edsger Dijkstra', 'Radia Perlman'],
    },
];

const customers = [
    {
        name: 'Northwind Labs',
        email: 'ops@northwind.test',
        plan: 'Business',
        joined: '2026-11-28',
        seats: [
            'Mia Chen',
            'Omar Haddad',
            'Lea Schmidt',
            'Kai Tanaka',
            'Ana Ruiz',
        ],
        status: 'Active',
    },
    {
        name: 'Juniper Studio',
        email: 'hello@juniper.test',
        plan: 'Team',
        joined: '2026-11-21',
        seats: ['Noah Brooks', 'Ivy Patel'],
        status: 'Trial',
    },
    {
        name: 'Atlas Freight',
        email: 'it@atlas.test',
        plan: 'Team',
        joined: '2026-11-12',
        seats: ['Sara Lind', 'Tomás Vidal', 'Emre Kaya'],
        status: 'Active',
    },
    {
        name: 'Pebble Health',
        email: 'admin@pebble.test',
        plan: 'Starter',
        joined: '2026-10-30',
        seats: ['Lucy Grant'],
        status: 'Past due',
    },
];

const statusStyles: Record<string, string> = {
    Active: 'border-border text-foreground',
    Trial: 'border-brand/30 bg-brand-soft text-brand',
    'Past due': 'border-destructive/30 text-destructive',
};

const MotionPanel = motion.create(Panel);

export default function Dashboard() {
    const [range, setRange] = useState<Range>('30');

    return (
        <>
            <Head title="Dashboard" />
            <PageHeader
                title="Dashboard"
                description="How your product is doing"
                actions={
                    <Select
                        value={range}
                        onValueChange={(value) => setRange(value as Range)}
                    >
                        <SelectTrigger className="h-9 w-40 rounded-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="end">
                            {Object.entries(ranges).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                }
            />
            <motion.div
                variants={stagger}
                initial="initial"
                animate="animate"
                className="grid flex-1 auto-rows-min gap-4 px-4 py-6 md:px-8 lg:grid-cols-3"
            >
                <MetricsPanel
                    days={Number(range)}
                    rangeLabel={ranges[range].toLowerCase()}
                />
                <CustomersPanel />
                <PlansPanel />
                <motion.div
                    variants={stagger}
                    className="grid gap-4 md:grid-cols-2 lg:col-span-3"
                >
                    <HelpCard
                        icon={BookOpen}
                        title="Make the theme yours"
                        description="Colors, type and spacing live in DESIGN.md and resources/css/app.css."
                        href="https://github.com/enesthedev/obelix/blob/main/DESIGN.md"
                    />
                    <HelpCard
                        icon={Rocket}
                        title="Ship your first feature"
                        description="Build it with your agent, run composer ci:check, then ask it to ship."
                        href="https://github.com/enesthedev/obelix#working-with-agents"
                    />
                </motion.div>
            </motion.div>
        </>
    );
}

function MetricsPanel({
    days,
    rangeLabel,
}: {
    days: number;
    rangeLabel: string;
}) {
    const [selected, setSelected] = useState<MetricKey>('revenue');
    const metric = metrics.find((item) => item.key === selected)!;
    const config = {
        value: { label: metric.label, color: 'var(--brand)' },
    } satisfies ChartConfig;

    return (
        <MotionPanel variants={rise} className="gap-0 p-0 md:p-0 lg:col-span-3">
            <div
                className="grid border-b sm:grid-cols-3"
                role="tablist"
                aria-label="Metrics"
            >
                {metrics.map((item) => (
                    <MetricTab
                        key={item.key}
                        metric={item}
                        days={days}
                        rangeLabel={rangeLabel}
                        isSelected={item.key === selected}
                        onSelect={() => setSelected(item.key)}
                    />
                ))}
            </div>
            <ChartContainer
                config={config}
                className="aspect-auto h-64 w-full px-2 pt-6 pb-2 md:h-72"
            >
                <AreaChart
                    data={metric.data.slice(-days)}
                    margin={{ left: 12, right: 12 }}
                >
                    <defs>
                        <linearGradient
                            id="metric-fill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor="var(--color-value)"
                                stopOpacity={0.18}
                            />
                            <stop
                                offset="100%"
                                stopColor="var(--color-value)"
                                stopOpacity={0}
                            />
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="date"
                        tickFormatter={formatDate}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={40}
                        tickMargin={8}
                    />
                    <YAxis hide domain={['auto', 'auto']} />
                    <ChartTooltip
                        cursor={false}
                        content={
                            <ChartTooltipContent
                                indicator="line"
                                labelFormatter={(_, payload) =>
                                    formatDate(
                                        String(payload[0]?.payload?.date),
                                    )
                                }
                                formatter={(value) => (
                                    <span className="font-medium tabular-nums">
                                        {metric.format(Number(value))}
                                    </span>
                                )}
                            />
                        }
                    />
                    <Area
                        key={`${selected}-${days}`}
                        type="monotone"
                        dataKey="value"
                        stroke="var(--color-value)"
                        strokeWidth={2}
                        fill="url(#metric-fill)"
                        animationDuration={700}
                        animationEasing="ease-out"
                    />
                </AreaChart>
            </ChartContainer>
        </MotionPanel>
    );
}

function MetricTab({
    metric,
    days,
    rangeLabel,
    isSelected,
    onSelect,
}: {
    metric: (typeof metrics)[number];
    days: number;
    rangeLabel: string;
    isSelected: boolean;
    onSelect: () => void;
}) {
    const { current, change } = summarize(metric, days);
    const shown = useCountUp(current);

    return (
        <button
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={onSelect}
            className="relative flex flex-col gap-1 border-b px-5 py-5 text-left transition-colors duration-150 last:border-b-0 hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-none sm:border-r sm:border-b-0 sm:last:border-r-0 md:px-6"
        >
            <span
                className={cn(
                    'flex items-center gap-2 font-medium',
                    isSelected ? 'text-foreground' : 'text-muted-foreground',
                )}
            >
                <span
                    className={cn(
                        'size-2 rounded-full transition-colors duration-150',
                        isSelected ? 'bg-brand' : 'bg-border',
                    )}
                />
                {metric.label}
            </span>
            <span className="text-[28px] leading-tight font-semibold tracking-tight tabular-nums">
                {metric.format(shown)}
            </span>
            <span className="text-xs text-muted-foreground">
                <span
                    className={cn(
                        'font-semibold',
                        change >= 0 ? 'text-positive' : 'text-destructive',
                    )}
                >
                    {change >= 0 ? 'Up' : 'Down'} {Math.abs(change).toFixed(1)}%
                </span>{' '}
                compared to the previous {rangeLabel.replace('last ', '')}
            </span>
            {isSelected && (
                <motion.span
                    layoutId="metric-selected"
                    transition={slide}
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-brand"
                />
            )}
        </button>
    );
}

function CustomersPanel() {
    return (
        <MotionPanel
            variants={rise}
            title="Recent customers"
            description="Accounts created in the last 30 days"
            className="lg:col-span-2"
        >
            {customers.length === 0 ? (
                <p className="rounded-lg bg-muted p-6 text-center text-muted-foreground">
                    New customers show up here as soon as they sign up.
                </p>
            ) : (
                <div className="-mx-5 overflow-x-auto md:-mx-6">
                    <table className="w-full min-w-[600px]">
                        <thead>
                            <tr className="border-b text-left text-xs text-muted-foreground">
                                <th className="px-5 pb-2 font-medium md:px-6">
                                    Customer
                                </th>
                                <th className="px-3 pb-2 font-medium">Plan</th>
                                <th className="px-3 pb-2 font-medium">
                                    Joined
                                </th>
                                <th className="px-3 pb-2 font-medium">Seats</th>
                                <th className="px-5 pb-2 text-right font-medium md:px-6">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <motion.tbody variants={stagger}>
                            {customers.map((customer) => (
                                <motion.tr
                                    key={customer.email}
                                    variants={rise}
                                    className="border-b transition-colors duration-150 last:border-b-0 hover:bg-accent/50"
                                >
                                    <td className="px-5 py-3 md:px-6">
                                        <p className="font-medium">
                                            {customer.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {customer.email}
                                        </p>
                                    </td>
                                    <td className="px-3 py-3">
                                        {customer.plan}
                                    </td>
                                    <td className="px-3 py-3 text-muted-foreground tabular-nums">
                                        {formatDate(customer.joined)}
                                    </td>
                                    <td className="px-3 py-3">
                                        <AvatarGroup names={customer.seats} />
                                    </td>
                                    <td className="px-5 py-3 text-right md:px-6">
                                        <Badge
                                            variant="outline"
                                            className={cn(
                                                'rounded-full',
                                                statusStyles[customer.status],
                                            )}
                                        >
                                            {customer.status}
                                        </Badge>
                                    </td>
                                </motion.tr>
                            ))}
                        </motion.tbody>
                    </table>
                </div>
            )}
        </MotionPanel>
    );
}

function PlansPanel() {
    return (
        <MotionPanel
            variants={rise}
            title="Top plans"
            description="Customers per plan"
        >
            <motion.ul variants={stagger} className="-mx-2 flex flex-col">
                {plans.map((plan) => (
                    <motion.li
                        key={plan.name}
                        variants={rise}
                        className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors duration-150 hover:bg-accent/60"
                    >
                        <div>
                            <p className="font-medium">{plan.name}</p>
                            <p className="text-xs text-muted-foreground tabular-nums">
                                {count.format(plan.customers)} customers{' '}
                                <span
                                    className={
                                        plan.change >= 0
                                            ? 'text-positive'
                                            : 'text-destructive'
                                    }
                                >
                                    {plan.change >= 0 ? '+' : '−'}
                                    {Math.abs(plan.change)}%
                                </span>
                            </p>
                        </div>
                        <AvatarGroup names={plan.people} />
                    </motion.li>
                ))}
            </motion.ul>
        </MotionPanel>
    );
}

function HelpCard({
    icon: Icon,
    title,
    description,
    href,
}: {
    icon: typeof BookOpen;
    title: string;
    description: string;
    href: string;
}) {
    return (
        <motion.a
            variants={rise}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-5 rounded-xl border bg-card p-5 transition-[box-shadow,background-color] duration-150 hover:bg-accent/40 hover:shadow-xs md:p-6"
        >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand transition-transform duration-150 group-hover:scale-105">
                <Icon className="size-5" />
            </span>
            <span className="flex flex-col gap-0.5">
                <span className="text-base font-semibold">{title}</span>
                <span className="text-muted-foreground">{description}</span>
            </span>
        </motion.a>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
