import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ChartCard, KpiCard, metrics } from '@/components/metrics-card';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { useDeferredBlocks } from '@/hooks/use-deferred-blocks';
import { useFormats } from '@/lib/analytics';
import type { Block, Report } from '@/lib/analytics';
import { useLocalizedRoute, useTranslation } from '@/lib/i18n';
import { rise, stagger } from '@/lib/motion';
import analyticsPage from '@/routes/analytics';
import dashboard from '@/routes/dashboard';

const MotionPanel = motion.create(Panel);

/** The dashboard's figures: the three counts, then the rates under the chart. */
const COUNTS = metrics('Visitors', 'Page views', 'Sessions');
const [BOUNCE, ENGAGEMENT, DEPTH] = metrics(
    'Bounce rate',
    'Average engagement time',
    'Pages per session',
);

type Props = {
    /** Undefined while it loads, null when GA is not connected or the user may not see it. */
    analytics?: Block<Report> | null;
};

export default function Dashboard({ analytics }: Props) {
    const { t } = useTranslation();
    const analyticsRoute = useLocalizedRoute(analyticsPage);
    const openAnalytics = (
        <Link
            href={analyticsRoute()}
            className="inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium text-foreground outline-hidden transition-colors duration-150 hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
        >
            {t('Open analytics')}
            <ArrowRight aria-hidden className="size-3.5" />
        </Link>
    );

    return (
        <>
            <Head title={t('Dashboard')} />
            <PageHeader
                title={t('Dashboard')}
                description={analytics !== null && t('Last 28 days')}
                actions={analytics !== null && openAnalytics}
            />
            <motion.div
                variants={stagger}
                initial="initial"
                animate="animate"
                className="grid gap-6 pb-12"
            >
                {analytics !== null && <Visitors block={analytics} />}
            </motion.div>
        </>
    );
}

function Visitors({ block }: { block: Block<Report> | undefined }) {
    const { analytics } = useDeferredBlocks({ analytics: block });
    const data = analytics?.status === 'ok' ? analytics.data : null;
    const f = useFormats();
    const { t } = f;

    if (analytics && !data) {
        return (
            <MotionPanel variants={rise} title={t('Visitors')}>
                <p className="rounded-md bg-muted p-6 text-center text-muted-foreground">
                    {t(
                        'Google Analytics is unavailable right now. The Analytics page says why.',
                    )}
                </p>
            </MotionPanel>
        );
    }

    const totals = data?.totals;

    return (
        <>
            <KpiCard report={data} metrics={COUNTS} />
            <ChartCard
                report={data}
                metrics={COUNTS}
                compact
                minis={[BOUNCE, ENGAGEMENT, DEPTH].map((m) => ({
                    label: m.label,
                    value: totals && m.value(totals),
                    format: f[m.format],
                    spark: m,
                }))}
            />
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard,
        },
    ],
};
