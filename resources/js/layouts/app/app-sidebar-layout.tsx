import { AppContent } from '@/components/app-content';
import { AppMobileBar } from '@/components/app-mobile-bar';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { PageTransition } from '@/components/page-transition';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({ children }: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="min-w-0 overflow-x-clip">
                <AppMobileBar />
                <PageTransition section>{children}</PageTransition>
            </AppContent>
        </AppShell>
    );
}
