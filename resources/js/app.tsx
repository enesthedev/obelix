import AuthLayout from '@/layouts/auth-layout';
import { startApp } from '@/start-app';

// Public bundle: only what a signed-out visitor may load. Never import the
// app shell or signed-in pages here (docs/adr/0001-private-app-bundle.md).
startApp(
    import.meta.glob(['./pages/welcome.tsx', './pages/auth/**/*.tsx']),
    (name) => (name.startsWith('auth/') ? AuthLayout : null),
);
