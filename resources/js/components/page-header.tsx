import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/lib/i18n';
import { slide } from '@/lib/motion';
import { cn, toUrl } from '@/lib/utils';
import type { NavItem } from '@/types';

/**
 * The top of every app page (DESIGN.md: Page header), Ghost 5's canvas header:
 * a 32px bold title with quiet controls on the right of the same row. With
 * tabs, a sticky row holds the pill tabs and the actions.
 */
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
    const actionRow = actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
    );

    return (
        <>
            <header
                className={cn(
                    'flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 sm:py-8',
                    className,
                )}
            >
                <h1 className="flex min-h-[35px] items-center truncate text-[32px] leading-[1.3] font-bold tracking-[-0.05em] text-foreground">
                    {title}
                </h1>
                {(description || (actions && !tabs)) && (
                    <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
                        {description && (
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        )}
                        {!tabs && actionRow}
                    </div>
                )}
            </header>
            {/* A sibling of the page content, so it sticks while the page scrolls. */}
            {tabs && (
                <div className="sticky top-14 z-40 -mx-(--page-gutter) grid gap-3 bg-background/70 px-(--page-gutter) pt-2 pb-6 backdrop-blur-md md:top-0 lg:grid-cols-[1fr_auto] lg:items-center">
                    <PageTabs items={tabs} />
                    {actionRow}
                </div>
            )}
        </>
    );
}

function PageTabs({ items }: { items: NavItem[] }) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { t } = useTranslation();
    // The deepest match wins, so /users/roles marks Roles, not also Users.
    const active = items
        .filter((item) => isCurrentOrParentUrl(item.href))
        .sort((a, b) => toUrl(b.href).length - toUrl(a.href).length)[0];

    return (
        <nav
            className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1"
            aria-label={t('Sections')}
        >
            {items.map((item) => {
                const isActive = item === active;

                return (
                    <Link
                        key={toUrl(item.href)}
                        href={item.href}
                        prefetch
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                            'relative flex h-8 shrink-0 items-center rounded-full px-3 text-[13px] font-medium whitespace-nowrap outline-hidden transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/50',
                            isActive
                                ? 'text-foreground'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {isActive && (
                            <motion.span
                                layoutId="page-tab"
                                transition={slide}
                                className="absolute inset-0 rounded-full bg-tab-active"
                            />
                        )}
                        <span className="relative">{t(item.title)}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
