import { AppContent } from '@/components/app-content';
import { AppMobileBar } from '@/components/app-mobile-bar';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { PageTransition } from '@/components/page-transition';
import type { AppLayoutProps } from '@/types';

/**
 * Every signed-in page sits in a centred column of 1230px (Ghost 5's
 * dashboard layout) with a 20px gutter that grows to 48px (DESIGN.md: Layout).
 * `--page-gutter` lets a sticky row bleed into the gutter.
 */
export default function AppSidebarLayout({ children }: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="min-w-0 overflow-x-clip">
                <AppMobileBar />
                <div className="flex flex-1 flex-col px-(--page-gutter) [--page-gutter:20px] min-[800px]:[--page-gutter:48px]">
                    <div className="mx-auto flex w-full max-w-[1230px] flex-1 flex-col">
                        <PageTransition section>{children}</PageTransition>
                    </div>
                </div>
            </AppContent>
        </AppShell>
    );
}
