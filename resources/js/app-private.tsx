import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { startApp } from '@/start-app';

// Private bundle: served only to signed-in users (docs/adr/0001-private-app-bundle.md).
startApp(import.meta.glob('./pages/**/*.tsx'), (name) => {
    switch (true) {
        case name === 'welcome':
            return null;
        case name.startsWith('auth/'):
            return AuthLayout;
        case name.startsWith('settings/'):
            return [AppLayout, SettingsLayout];
        default:
            return AppLayout;
    }
});
