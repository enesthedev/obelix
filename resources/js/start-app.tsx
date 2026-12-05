import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';

type Layout = ComponentType<any> | ComponentType<any>[] | null;

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

/**
 * Boots Inertia with the pages one bundle is allowed to contain.
 * See docs/adr/0001-private-app-bundle.md.
 */
export function startApp(
    pages: Record<string, () => Promise<unknown>>,
    layout: (name: string) => Layout,
): void {
    void createInertiaApp({
        title: (title) => (title ? `${title} - ${appName}` : appName),
        resolve: (name) =>
            resolvePageComponent(`./pages/${name}.tsx`, pages) as never,
        layout,
        strictMode: true,
        withApp(app) {
            return (
                <TooltipProvider delayDuration={0}>
                    {app}
                    <Toaster />
                </TooltipProvider>
            );
        },
        progress: {
            color: '#4B5563',
        },
    });

    // This will set light / dark mode on load...
    initializeTheme();
}
