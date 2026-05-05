import { Link } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { CommandPalette } from '@/components/command-palette';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useTranslation } from '@/lib/i18n';
import { useNavigation } from '@/navigation';
import { useLocalizedRoute } from '@/lib/i18n';
import dashboard from '@/routes/dashboard';

export function AppSidebar() {
    const dashboardRoute = useLocalizedRoute(dashboard);
    const navigation = useNavigation();
    const { t } = useTranslation();

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="gap-4 px-2 pt-4">
                <div className="flex items-center gap-2 group-data-[collapsible=icon]:flex-col">
                    <SidebarMenu className="min-w-0 flex-1">
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                className="h-9 gap-2.5 px-1 group-data-[collapsible=icon]:p-1! hover:bg-transparent active:bg-transparent"
                            >
                                <Link href={dashboardRoute()} prefetch>
                                    <AppLogo />
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <SidebarTrigger className="size-8 shrink-0 text-muted-foreground hover:text-foreground" />
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            {t('Toggle sidebar')}{' '}
                            <kbd className="ml-1 opacity-70">⌘B</kbd>
                        </TooltipContent>
                    </Tooltip>
                </div>
                <CommandPalette />
            </SidebarHeader>

            <SidebarContent className="gap-4 pt-3">
                {navigation.main.map((group, index) => (
                    <NavMain
                        key={group.label ?? index}
                        label={group.label}
                        items={group.items}
                    />
                ))}
            </SidebarContent>

            <SidebarFooter className="gap-2 pb-3">
                <NavUser />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
