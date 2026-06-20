import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { lazy, Suspense } from 'react';
import { Skeleton, SkeletonBox } from 'skullet/react';
import { CountUp } from '@/components/count-up';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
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
                <div className="grid gap-6">
                    <div className="grid grid-cols-2 gap-6 sm:max-w-xl">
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
                    <div className="min-w-0">
                        {data ? (
                            <Suspense fallback={<ChartBox />}>
                                <Chart trend={data.trend} compact />
                            </Suspense>
                        ) : (
                            <ChartBox />
                        )}
                    </div>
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
        <div className="grid min-w-0 gap-1">
            <span className="font-medium text-muted-foreground">{label}</span>
            <Skeleton data={value} sample={1234} label={`Loading ${label}`}>
                {(loaded) => (
                    <>
                        <CountUp value={loaded} format={integer} />
                        <span className="block truncate text-xs text-muted-foreground">
                            {/* The skeleton measures a typical note, so the reveal keeps its size. */}
                            {previous === undefined
                                ? 'Up 10% compared to the previous 28 days'
                                : changeNote(loaded, previous, 28)}
                        </span>
                    </>
                )}
            </Skeleton>
        </div>
    );
}

function ChartBox() {
    return <SkeletonBox height={112} width="100%" />;
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
