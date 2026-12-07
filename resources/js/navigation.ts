import { usePage } from '@inertiajs/react';
import {
    Blocks,
    LayoutGrid,
    Settings,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import { dashboard } from '@/routes';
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
        items: [{ title: 'Dashboard', href: dashboard(), icon: LayoutGrid }],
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

/** The navigation the current user may see: items behind a permission they lack are left out. */
export function useNavigation() {
    const { permissions } = usePage().props.auth;
    const allowed = (item: NavItem) =>
        !item.permission || permissions.includes(item.permission);

    return {
        main: mainNavigation
            .map((group) => ({ ...group, items: group.items.filter(allowed) }))
            .filter((group) => group.items.length > 0),
        settings: settingsNavigation.filter(allowed),
    };
}
