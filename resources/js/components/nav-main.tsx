import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/lib/i18n';
import { slide } from '@/lib/motion';
import type { NavItem } from '@/types';

export function NavMain({
    label,
    items,
}: {
    label?: string;
    items: NavItem[];
}) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { t } = useTranslation();

    return (
        <SidebarGroup className="px-2 py-0">
            {label && <SidebarGroupLabel>{t(label)}</SidebarGroupLabel>}
            <SidebarMenu className="gap-1">
                {items.map((item) => {
                    const isActive = isCurrentOrParentUrl(item.href);

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                tooltip={{ children: t(item.title) }}
                                className="font-medium text-sidebar-foreground/80 transition-colors duration-150 hover:text-sidebar-foreground data-[active=true]:bg-transparent data-[active=true]:text-sidebar-foreground [&[data-active=true]>svg]:text-brand"
                            >
                                <Link
                                    href={item.href}
                                    prefetch
                                    className="relative"
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="nav-active"
                                            transition={slide}
                                            className="absolute inset-0 rounded-md bg-sidebar-accent"
                                        />
                                    )}
                                    {item.icon && (
                                        <item.icon className="relative" />
                                    )}
                                    <span className="relative">
                                        {t(item.title)}
                                    </span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
