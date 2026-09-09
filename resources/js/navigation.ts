import { LayoutGrid, Settings, ShieldCheck, UserRound } from 'lucide-react';
import { dashboard } from '@/routes';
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
];

export const settingsEntry: NavItem = {
    title: 'Settings',
    href: editProfile(),
    icon: Settings,
};
