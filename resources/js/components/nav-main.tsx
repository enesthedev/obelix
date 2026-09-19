import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { slide } from '@/lib/motion';
import type { NavItem } from '@/types';

export function NavMain({ items }: { items: NavItem[] }) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarMenu className="gap-1">
                {items.map((item) => {
                    const isActive = isCurrentOrParentUrl(item.href);

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                tooltip={{ children: item.title }}
                                className="text-muted-foreground transition-colors duration-150 hover:text-foreground data-[active=true]:bg-transparent data-[active=true]:text-brand"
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
                                            className="absolute inset-0 rounded-md bg-brand-soft"
                                        />
                                    )}
                                    {item.icon && (
                                        <item.icon className="relative" />
                                    )}
                                    <span className="relative">
                                        {item.title}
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
