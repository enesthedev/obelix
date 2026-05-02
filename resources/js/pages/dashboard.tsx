import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { lazy, Suspense, useMemo } from 'react';
import { Skeleton, SkeletonBox } from 'skullet/react';
import { CountUp } from '@/components/count-up';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { useDeferredBlocks } from '@/hooks/use-deferred-blocks';
import { changeNote, useFormats } from '@/lib/analytics';
import type { Block, Report, TrendPoint } from '@/lib/analytics';
import { useTranslation, useLocalizedRoute } from '@/lib/i18n';
import { rise, stagger } from '@/lib/motion';
import analyticsPage from '@/routes/analytics';
import dashboard from '@/routes/dashboard';

// Lazy, so recharts loads only when there is a chart to draw.
const Chart = lazy(() => import('@/components/analytics-chart'));

const MotionPanel = motion.create(Panel);

type Props = {
    /** Undefined while it loads, null when GA is not connected or the user may not see it. */
    analytics?: Block<Report> | null;
};

export default function Dashboard({ analytics }: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Dashboard')} />
            <PageHeader title={t('Dashboard')} />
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
    const analyticsRoute = useLocalizedRoute(analyticsPage);
    const { analytics } = useDeferredBlocks({ analytics: block });
    const data = analytics?.status === 'ok' ? analytics.data : null;
    const failed = analytics && !data;
    const { t } = useTranslation();
    const series = useMemo(
        () => [
            { label: t('Users'), value: (p: TrendPoint) => p.totalUsers },
            { label: t('Sessions'), value: (p: TrendPoint) => p.sessions },
        ],
        [t],
    );

    return (
        <MotionPanel
            variants={rise}
            title={t('Visitors')}
            description={t('Last 28 days, from Google Analytics')}
            action={
                <Link
                    href={analyticsRoute()}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                    {t('Open analytics')}
                    <ArrowUpRight aria-hidden className="size-4" />
                </Link>
            }
            className="md:col-span-2"
        >
            {failed ? (
                <p className="rounded-lg bg-muted p-6 text-center text-muted-foreground">
                    {t(
                        'Google Analytics is unavailable right now. The Analytics page says why.',
                    )}
                </p>
            ) : (
                /* Figures on the left, a short trend beside them; stacked on narrow screens. */
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:items-center">
                    <div className="grid grid-cols-2 gap-6">
                        <Figure
                            label={t('Users')}
                            value={data?.totals.totalUsers}
                            previous={data?.previousTotals.totalUsers}
                        />
                        <Figure
                            label={t('Sessions')}
                            value={data?.totals.sessions}
                            previous={data?.previousTotals.sessions}
                        />
                    </div>
                    <div className="min-w-0">
                        {data ? (
                            <Suspense fallback={<ChartBox />}>
                                <Chart
                                    trend={data.trend}
                                    series={series}
                                    compact
                                />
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
    const { t, integer } = useFormats();

    return (
        <div className="grid min-w-0 gap-1">
            <span className="font-medium text-muted-foreground">{label}</span>
            <Skeleton
                data={value}
                sample={1234}
                label={t('Loading :name', { name: label })}
                className="min-w-0"
            >
                {(loaded) => (
                    <>
                        <CountUp value={loaded} format={integer} />
                        <span className="line-clamp-2 text-xs text-muted-foreground">
                            {/* The skeleton measures a typical note, so the reveal keeps its size. */}
                            {previous === undefined
                                ? t(
                                      'Up :percent% compared to the previous :days days',
                                      {
                                          percent: integer(10),
                                          days: integer(28),
                                      },
                                  )
                                : changeNote(loaded, previous, 28, t, integer)}
                        </span>
                    </>
                )}
            </Skeleton>
        </div>
    );
}

function ChartBox() {
    return <SkeletonBox height={80} width="100%" />;
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard,
        },
    ],
};
