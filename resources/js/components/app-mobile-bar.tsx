import AppLogo from '@/components/app-logo';
import { SidebarTrigger } from '@/components/ui/sidebar';

/** On small screens the sidebar is a sheet; this bar opens it. */
export function AppMobileBar() {
    return (
        <div className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur-md md:hidden">
            <SidebarTrigger className="-ml-1" />
            <AppLogo />
        </div>
    );
}
