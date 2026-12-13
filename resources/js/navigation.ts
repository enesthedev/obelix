import { usePage } from '@inertiajs/react';
import {
    BarChart3,
    Blocks,
    LayoutGrid,
    ShieldCheck,
    UserRound,
    Users,
} from 'lucide-react';
import { localizedRoute } from '@/lib/i18n';
import analytics from '@/routes/analytics';
import dashboard from '@/routes/dashboard';
import editIntegrations from '@/routes/integrations/edit';
import editProfile from '@/routes/profile/edit';
import editSecurity from '@/routes/security/edit';
import usersIndex from '@/routes/users/index/index';
import type { NavItem } from '@/types';

/**
 * The app's navigation in one place: the sidebar and the command palette both
 * read it, so a page added here shows up in both.
 */
/** Built per language, since every page has its own URL in each one. */
export const mainNavigation = (
    locale: string,
): { label?: string; items: NavItem[] }[] => [
    {
        items: [
            {
                title: 'Dashboard',
                href: localizedRoute(dashboard, locale)(),
                icon: LayoutGrid,
            },
            {
                title: 'Analytics',
                href: localizedRoute(analytics, locale)(),
                icon: BarChart3,
                permission: 'view-analytics',
                feature: 'analytics',
            },
            {
                title: 'Integrations',
                href: localizedRoute(editIntegrations, locale)(),
                icon: Blocks,
                permission: 'manage-integrations',
            },
            {
                title: 'Users',
                href: localizedRoute(usersIndex, locale)(),
                icon: Users,
                permission: 'manage-users',
            },
        ],
    },
];

export const settingsNavigation = (locale: string): NavItem[] => [
    {
        title: 'Profile',
        href: localizedRoute(editProfile, locale)(),
        icon: UserRound,
    },
    {
        title: 'Security',
        href: localizedRoute(editSecurity, locale)(),
        icon: ShieldCheck,
    },
];

/** The navigation the current user may see: items behind a missing permission or an unconnected integration are left out. */
export function useNavigation() {
    const { auth, features, locale } = usePage().props;
    const allowed = (item: NavItem) =>
        (!item.permission || auth.permissions.includes(item.permission)) &&
        (!item.feature || features[item.feature]);

    return {
        main: mainNavigation(locale)
            .map((group) => ({ ...group, items: group.items.filter(allowed) }))
            .filter((group) => group.items.length > 0),
        settings: settingsNavigation(locale).filter(allowed),
    };
}
