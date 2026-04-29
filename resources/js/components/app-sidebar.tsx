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

/** Full-height side navigation with a hairline on the right, Ghost's classic sidebar (DESIGN.md: Layout). */
export function AppSidebar() {
    const dashboardRoute = useLocalizedRoute(dashboard);
    const navigation = useNavigation();
    const { t } = useTranslation();

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="px-6 pt-7 pb-0 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:pt-4">
                <div className="flex items-center gap-2 group-data-[collapsible=icon]:flex-col">
                    <Link
                        href={dashboardRoute()}
                        prefetch
                        className="flex min-w-0 flex-1 items-center gap-2 rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:[&>span:last-child]:hidden"
                    >
                        <AppLogo />
                    </Link>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <SidebarTrigger className="hidden size-8 shrink-0 text-muted-foreground group-data-[collapsible=icon]:flex hover:text-foreground" />
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            {t('Toggle sidebar')}{' '}
                            <kbd className="ml-1 opacity-70">⌘B</kbd>
                        </TooltipContent>
                    </Tooltip>
                    <CommandPalette />
                </div>
            </SidebarHeader>

            <SidebarContent className="gap-8 px-4 pt-8 pb-2 group-data-[collapsible=icon]:px-2">
                {navigation.main.map((group, index) => (
                    <NavMain
                        key={group.label ?? index}
                        label={group.label}
                        items={group.items}
                    />
                ))}
            </SidebarContent>

            <SidebarFooter className="gap-0 px-6 pt-3 pb-6 group-data-[collapsible=icon]:p-2">
                <NavUser />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
