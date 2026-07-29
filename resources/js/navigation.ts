import { usePage } from '@inertiajs/react';
import {
    BarChart3,
    Blocks,
    LayoutGrid,
    Settings,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import { analytics, dashboard } from '@/routes';
import { edit as editIntegrations } from '@/routes/integrations';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

/**
 * The app's navigation in one place: the sidebar and the command palette both
 * read it, so a page added here shows up in both.
 */
export const mainNavigation: { label?: string; items: NavItem[] }[] = [
    {
        items: [
            { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
            {
                title: 'Analytics',
                href: analytics(),
                icon: BarChart3,
                permission: 'view-analytics',
                feature: 'analytics',
            },
        ],
    },
];

export const settingsNavigation: NavItem[] = [
    { title: 'Profile', href: editProfile(), icon: UserRound },
    { title: 'Security', href: editSecurity(), icon: ShieldCheck },
    {
        title: 'Integrations',
        href: editIntegrations(),
        icon: Blocks,
        permission: 'manage-integrations',
    },
];

export const settingsEntry: NavItem = {
    title: 'Settings',
    href: editProfile(),
    icon: Settings,
};

/** The navigation the current user may see: items behind a missing permission or an unconnected integration are left out. */
export function useNavigation() {
    const { auth, features } = usePage().props;
    const allowed = (item: NavItem) =>
        (!item.permission || auth.permissions.includes(item.permission)) &&
        (!item.feature || features[item.feature]);

    return {
        main: mainNavigation
            .map((group) => ({ ...group, items: group.items.filter(allowed) }))
            .filter((group) => group.items.length > 0),
        settings: settingsNavigation.filter(allowed),
    };
}
