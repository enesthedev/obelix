import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, BookOpen, Rocket } from 'lucide-react';
import { motion } from 'motion/react';
import { lazy, Suspense } from 'react';
import { Skeleton, SkeletonBox } from 'skullet/react';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { useCountUp } from '@/hooks/use-count-up';
import { useDeferredBlocks } from '@/hooks/use-deferred-blocks';
import { changeNote, integer } from '@/lib/analytics';
import type { Block, Report } from '@/lib/analytics';
import { rise, stagger } from '@/lib/motion';
import { analytics as analyticsPage, dashboard } from '@/routes';

// Lazy, so recharts loads only when there is a chart to draw.
const Chart = lazy(() => import('@/components/analytics-chart'));

const MotionPanel = motion.create(Panel);

type Props = {
    /** Undefined while it loads, null when GA is not connected or the user may not see it. */
    analytics?: Block<Report> | null;
};

export default function Dashboard({ analytics }: Props) {
    return (
        <>
            <Head title="Dashboard" />
            <PageHeader title="Dashboard" />
            <motion.div
                variants={stagger}
                initial="initial"
                animate="animate"
                className="grid gap-4 px-4 py-6 md:grid-cols-2 md:px-8"
            >
                {analytics !== null && <VisitorsCard block={analytics} />}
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
        </>
    );
}

function VisitorsCard({ block }: { block: Block<Report> | undefined }) {
    const { analytics } = useDeferredBlocks({ analytics: block });
    const data = analytics?.status === 'ok' ? analytics.data : null;
    const failed = analytics && !data;

    return (
        <MotionPanel
            variants={rise}
            title="Visitors"
            description="Last 28 days, from Google Analytics"
            action={
                <Link
                    href={analyticsPage()}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                    Open analytics
                    <ArrowUpRight aria-hidden className="size-4" />
                </Link>
            }
            className="md:col-span-2"
        >
            {failed ? (
                <p className="rounded-lg bg-muted p-6 text-center text-muted-foreground">
                    Google Analytics is unavailable right now. The Analytics
                    page says why.
                </p>
            ) : (
                <div className="grid gap-6 lg:grid-cols-[minmax(0,14rem)_1fr]">
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
                        <Figure
                            label="Users"
                            value={data?.totals.totalUsers}
                            previous={data?.previousTotals.totalUsers}
                        />
                        <Figure
                            label="Sessions"
                            value={data?.totals.sessions}
                            previous={data?.previousTotals.sessions}
                        />
                    </div>
                    {data ? (
                        <Suspense fallback={<ChartBox />}>
                            <Chart trend={data.trend} compact />
                        </Suspense>
                    ) : (
                        <ChartBox />
                    )}
                </div>
            )}
        </MotionPanel>
    );
}

function Figure({
    label,
    value,
    previous,
}: {
    label: string;
    value: number | undefined;
    previous: number | undefined;
}) {
    return (
        <div className="grid gap-1">
            <span className="font-medium text-muted-foreground">{label}</span>
            <Skeleton data={value} sample={1234} label={`Loading ${label}`}>
                {(loaded) => (
                    <>
                        <Count value={loaded} />
                        <span className="block truncate text-xs text-muted-foreground">
                            {changeNote(loaded, previous ?? 0, 28)}
                        </span>
                    </>
                )}
            </Skeleton>
        </div>
    );
}

function Count({ value }: { value: number }) {
    const shown = useCountUp(value);

    return (
        <span className="block text-[28px] leading-tight font-semibold tracking-tight tabular-nums">
            {integer(shown)}
        </span>
    );
}

function ChartBox() {
    return <SkeletonBox height={128} width="100%" />;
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
