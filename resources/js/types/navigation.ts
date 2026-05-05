import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { LocalizedRoute } from '@/lib/i18n';

export type BreadcrumbItem = {
    title: string;
    /** A translated route's per-language map is resolved to the active language. */
    href: NonNullable<InertiaLinkProps['href']> | LocalizedRoute;
};

export type NavItem = {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
    /** Shown only to users with this permission (app/Enums/Permission.php). */
    permission?: string;
    /** Shown only once this integration is connected. */
    feature?: 'analytics';
};
