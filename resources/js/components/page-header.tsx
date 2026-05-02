import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/lib/i18n';
import { slide } from '@/lib/motion';
import { cn, toUrl } from '@/lib/utils';
import type { NavItem } from '@/types';

/** The top of every app page: title, optional description, actions and tabs (DESIGN.md: Page header). */
export function PageHeader({
    title,
    description,
    actions,
    tabs,
    className,
}: {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    tabs?: NavItem[];
    className?: string;
}) {
    return (
        <header
            className={cn(
                'flex flex-col gap-5 px-4 pt-6 md:px-8 md:pt-8',
                className,
            )}
        >
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                    <h1 className="text-[28px] leading-tight font-bold tracking-tight">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 text-muted-foreground">
                            {description}
                        </p>
                    )}
                </div>
                {actions && (
                    <div className="flex flex-wrap items-center gap-2">
                        {actions}
                    </div>
                )}
            </div>
            {tabs && <PageTabs items={tabs} />}
        </header>
    );
}

function PageTabs({ items }: { items: NavItem[] }) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { t } = useTranslation();

    return (
        <nav
            className="-mb-px flex gap-6 overflow-x-auto border-b"
            aria-label={t('Sections')}
        >
            {items.map((item) => {
                const isActive = isCurrentOrParentUrl(item.href);

                return (
                    <Link
                        key={toUrl(item.href)}
                        href={item.href}
                        prefetch
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                            'relative pb-3 font-medium whitespace-nowrap transition-colors duration-150',
                            isActive
                                ? 'text-foreground'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {t(item.title)}
                        {isActive && (
                            <motion.span
                                layoutId="page-tab"
                                transition={slide}
                                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-foreground"
                            />
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}
