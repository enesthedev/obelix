import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            /** Pages that exist only once their integration is connected. */
            features: { analytics: boolean };
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
