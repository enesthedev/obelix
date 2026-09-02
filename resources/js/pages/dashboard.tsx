import { Head } from '@inertiajs/react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import type { TooltipContentProps } from 'recharts';
import type {
    NameType,
    ValueType,
} from 'recharts/types/component/DefaultTooltipContent';
import { AvatarGroup } from '@/components/avatar-group';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { Stat } from '@/components/stat';
import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useCountUp } from '@/hooks/use-count-up';
import { ease, rise, slide, stagger } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';

// Sample data so the theme has something to show. Replace it with props from
// a controller when you build the real dashboard.
const today = new Date();
const revenue = Array.from({ length: 180 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (179 - i));

    return {
        date: date.toISOString().slice(0, 10),
        value: Math.round(
            2400 + i * 9 + Math.sin(i / 4) * 380 + Math.cos(i / 9) * 260,
        ),
    };
});

const ranges = { '7d': 7, '30d': 30, '90d': 90 } as const;
type Range = keyof typeof ranges;

const plans = [
    {
        name: 'Starter',
        customers: 1284,
        delta: 4.2,
        team: [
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
        delta: 9.8,
        team: [
            'Ken Thompson',
            'Barbara Liskov',
            'Dennis Ritchie',
            'Frances Allen',
        ],
    },
    {
        name: 'Business',
        customers: 148,
        delta: -1.6,
        team: ['Edsger Dijkstra', 'Radia Perlman'],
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

const money = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
});
const shortDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
});
const formatDate = (value: string) => shortDate.format(new Date(value));

const MotionPanel = motion.create(Panel);

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard" />
            <PageHeader title="Dashboard" />
            <motion.div
                variants={stagger}
                initial="initial"
                animate="animate"
                className="grid flex-1 auto-rows-min gap-3 px-4 py-6 md:px-8 lg:grid-cols-12"
            >
                <RevenuePanel />
                <SubscriptionsPanel />
                <NextStepsPanel />
                <PlansPanel />
                <CustomersPanel />
            </motion.div>
        </>
    );
}

function RevenuePanel() {
    const [range, setRange] = useState<Range>('30d');
    const days = ranges[range];
    const current = revenue.slice(-days);
    const previous = revenue.slice(-days * 2, -days);
    const total = current.reduce((sum, day) => sum + day.value, 0);
    const before = previous.reduce((sum, day) => sum + day.value, 0);
    const shown = useCountUp(total);

    return (
        <MotionPanel
            variants={rise}
            title="Revenue"
            description="Paid invoices, before refunds"
            className="lg:col-span-5"
            action={
                <ToggleGroup
                    type="single"
                    value={range}
                    onValueChange={(value) => value && setRange(value as Range)}
                    className="rounded-full bg-muted p-1"
                >
                    {Object.keys(ranges).map((key) => (
                        <ToggleGroupItem
                            key={key}
                            value={key}
                            className="relative h-7 rounded-full! px-3 text-xs text-muted-foreground transition-colors duration-150 data-[state=on]:bg-transparent data-[state=on]:text-foreground"
                        >
                            {range === key && (
                                <motion.span
                                    layoutId="revenue-range"
                                    transition={slide}
                                    className="absolute inset-0 rounded-full bg-surface shadow-xs"
                                />
                            )}
                            <span className="relative">{key}</span>
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            }
        >
            <div className="flex items-end justify-between gap-4">
                <p className="text-4xl font-semibold tracking-tight tabular-nums">
                    {money.format(shown)}
                </p>
                <Stat
                    label="vs previous period"
                    value=""
                    delta={((total - before) / before) * 100}
                    className="items-end text-right [&>span:nth-child(2)]:hidden"
                />
            </div>
            <div className="-mx-2 h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={current} margin={{ left: 0, right: 8 }}>
                        <defs>
                            <linearGradient
                                id="revenue-fill"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="0%"
                                    stopColor="var(--brand)"
                                    stopOpacity={0.22}
                                />
                                <stop
                                    offset="100%"
                                    stopColor="var(--brand)"
                                    stopOpacity={0}
                                />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            vertical={false}
                            stroke="var(--border)"
                        />
                        <XAxis
                            dataKey="date"
                            tickFormatter={formatDate}
                            tickLine={false}
                            axisLine={false}
                            minTickGap={32}
                            tick={{
                                fill: 'var(--muted-foreground)',
                                fontSize: 12,
                            }}
                        />
                        <YAxis
                            hide
                            domain={['dataMin - 400', 'dataMax + 200']}
                        />
                        <Tooltip
                            content={RevenueTooltip}
                            cursor={{ stroke: 'var(--border)' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="var(--brand)"
                            strokeWidth={2}
                            fill="url(#revenue-fill)"
                            activeDot={{
                                r: 4,
                                strokeWidth: 2,
                                stroke: 'var(--surface)',
                            }}
                            animationDuration={700}
                            animationEasing="ease-out"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </MotionPanel>
    );
}

function RevenueTooltip({
    active,
    payload,
}: TooltipContentProps<ValueType, NameType>) {
    const point = payload?.[0]?.payload as (typeof revenue)[number] | undefined;

    if (!active || !point) {
        return null;
    }

    return (
        <div className="rounded-xl border bg-popover px-3 py-2 text-xs shadow-md">
            <p className="text-muted-foreground">{formatDate(point.date)}</p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums">
                {money.format(point.value)}
            </p>
        </div>
    );
}

function SubscriptionsPanel() {
    const active = 2044;
    const goal = 2500;
    const shown = useCountUp(active);

    return (
        <MotionPanel
            variants={rise}
            title="Subscriptions"
            description="Customers on a paid plan"
            className="lg:col-span-4"
        >
            <p className="text-4xl font-semibold tracking-tight tabular-nums">
                {Math.round(shown).toLocaleString('en-US')}
            </p>
            <div className="grid grid-cols-3 gap-2">
                {[
                    { label: 'MRR', value: money.format(48210), delta: 6.4 },
                    { label: 'New', value: '186', delta: 12.1 },
                    { label: 'Churn', value: '1.9%', delta: -0.3 },
                ].map((stat) => (
                    <Stat
                        key={stat.label}
                        {...stat}
                        className="rounded-xl bg-muted p-3 [&>span:nth-child(2)]:text-base"
                    />
                ))}
            </div>
            <div className="mt-auto flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Quarter goal</span>
                    <span className="font-medium tabular-nums">
                        {active.toLocaleString('en-US')} /{' '}
                        {goal.toLocaleString('en-US')}
                    </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.9, ease, delay: 0.2 }}
                        className="h-full origin-left rounded-full bg-brand"
                        style={{ width: `${(active / goal) * 100}%` }}
                    />
                </div>
            </div>
        </MotionPanel>
    );
}

function NextStepsPanel() {
    const steps = [
        {
            title: 'Make the theme yours',
            detail: 'Edit the tokens in DESIGN.md and resources/css/app.css.',
        },
        {
            title: 'Replace this sample data',
            detail: 'Pass real numbers to the dashboard from a controller.',
        },
        {
            title: 'Ship with confidence',
            detail: 'Run composer ci:check, then ask your agent to ship.',
        },
    ];

    return (
        <MotionPanel
            variants={rise}
            title="Next steps"
            description="Turn Obelix into your product"
            className="bg-primary text-primary-foreground lg:col-span-3 [&_header_p]:text-primary-foreground/60"
        >
            <ol className="flex flex-col gap-3">
                {steps.map((step, index) => (
                    <li key={step.title} className="flex gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10 text-xs font-semibold tabular-nums">
                            {index + 1}
                        </span>
                        <div>
                            <p className="font-medium">{step.title}</p>
                            <p className="mt-0.5 text-xs text-primary-foreground/60">
                                {step.detail}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </MotionPanel>
    );
}

function PlansPanel() {
    return (
        <MotionPanel
            variants={rise}
            title="Plans"
            description="Customers per plan"
            className="lg:col-span-4"
        >
            <motion.ul variants={stagger} className="flex flex-col gap-2">
                {plans.map((plan) => (
                    <motion.li
                        key={plan.name}
                        variants={rise}
                        className="flex items-center justify-between gap-3 rounded-xl bg-muted p-3 transition-colors duration-150 hover:bg-accent"
                    >
                        <div>
                            <p className="font-medium">{plan.name}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                                {plan.customers.toLocaleString('en-US')}{' '}
                                customers
                                <span
                                    className={cn(
                                        'ml-1.5',
                                        plan.delta >= 0
                                            ? 'text-positive'
                                            : 'text-destructive',
                                    )}
                                >
                                    {plan.delta >= 0 ? '+' : '−'}
                                    {Math.abs(plan.delta)}%
                                </span>
                            </p>
                        </div>
                        <AvatarGroup names={plan.team} />
                    </motion.li>
                ))}
            </motion.ul>
        </MotionPanel>
    );
}

const statusStyles: Record<string, string> = {
    Active: 'border-border text-foreground',
    Trial: 'border-brand/30 bg-brand-soft text-brand',
    'Past due': 'border-destructive/30 text-destructive',
};

function CustomersPanel() {
    return (
        <MotionPanel
            variants={rise}
            title="Recent customers"
            description="Accounts created in the last 30 days"
            className="lg:col-span-8"
        >
            {customers.length === 0 ? (
                <p className="rounded-xl bg-muted p-6 text-center text-muted-foreground">
                    New customers show up here as soon as they sign up.
                </p>
            ) : (
                <div className="-mx-4 overflow-x-auto">
                    <table className="w-full min-w-[640px] text-sm">
                        <thead>
                            <tr className="text-left text-xs text-muted-foreground">
                                <th className="px-4 pb-2 font-medium">
                                    Customer
                                </th>
                                <th className="px-4 pb-2 font-medium">Plan</th>
                                <th className="px-4 pb-2 font-medium">
                                    Joined
                                </th>
                                <th className="px-4 pb-2 font-medium">Seats</th>
                                <th className="px-4 pb-2 text-right font-medium">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <motion.tbody variants={stagger}>
                            {customers.map((customer) => (
                                <motion.tr
                                    key={customer.email}
                                    variants={rise}
                                    className="border-t transition-colors duration-150 hover:bg-accent/60"
                                >
                                    <td className="px-4 py-2.5">
                                        <p className="font-medium">
                                            {customer.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {customer.email}
                                        </p>
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {customer.plan}
                                    </td>
                                    <td className="px-4 py-2.5 text-muted-foreground tabular-nums">
                                        {formatDate(customer.joined)}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <AvatarGroup names={customer.seats} />
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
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

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
