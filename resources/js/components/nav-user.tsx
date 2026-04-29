import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, Settings } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { useIsMobile } from '@/hooks/use-mobile';
import { useLocalizedRoute, useTranslation } from '@/lib/i18n';
import editProfile from '@/routes/profile/edit';

export function NavUser() {
    const { auth } = usePage().props;
    const { state } = useSidebar();
    const isMobile = useIsMobile();
    const getInitials = useInitials();
    const profileRoute = useLocalizedRoute(editProfile);
    const { t } = useTranslation();

    if (!auth.user) {
        return null;
    }

    return (
        // Ghost's footer: the avatar opens the account menu, the gear opens Settings.
        <SidebarMenu className="flex-row items-center justify-between group-data-[collapsible=icon]:flex-col">
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            aria-label={t('Account')}
                            className="h-auto w-auto gap-1 rounded-full p-0 hover:bg-transparent data-[state=open]:bg-transparent"
                        >
                            <Avatar className="size-9 overflow-hidden rounded-full">
                                <AvatarImage
                                    src={auth.user.avatar}
                                    alt={auth.user.name}
                                />
                                <AvatarFallback className="rounded-full bg-muted text-foreground">
                                    {getInitials(auth.user.name)}
                                </AvatarFallback>
                            </Avatar>
                            <ChevronDown className="size-3.5 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="mb-2 min-w-56 rounded-md"
                        align="start"
                        sideOffset={10}
                        side={
                            isMobile || state !== 'collapsed' ? 'top' : 'right'
                        }
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
            <SidebarMenuItem className="group-data-[collapsible=icon]:hidden">
                <Link
                    href={profileRoute()}
                    prefetch
                    aria-label={t('Settings')}
                    title={t('Settings')}
                    className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                    <Settings className="size-5" strokeWidth={1.5} />
                </Link>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
