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
            /** The active language and the ones the app ships in. */
            locale: string;
            locales: { code: string; label: string }[];
            /** English text → this language's text; read through t(). */
            translations: Record<string, string>;
            /** This page in every language (locale → URL); empty for pages that are not localized. */
            alternates: Record<string, string>;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
