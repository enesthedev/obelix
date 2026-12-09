import { Head } from '@inertiajs/react';
import { BookOpen, Rocket } from 'lucide-react';
import { motion } from 'motion/react';
import { PageHeader } from '@/components/page-header';
import { rise, stagger } from '@/lib/motion';
import { dashboard } from '@/routes';

export default function Dashboard() {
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
