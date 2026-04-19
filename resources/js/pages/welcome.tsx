import { Head, Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { LanguageSwitcher } from '@/components/language-switcher';
import { Button } from '@/components/ui/button';
import { useLocalizedRoute, useTranslation } from '@/lib/i18n';
import { login, register } from '@/routes';
import dashboard from '@/routes/dashboard';
import home from '@/routes/home';

/**
 * The page a fresh install opens on. The product built on Obelix replaces it with its own.
 */
export default function Welcome() {
    const { auth, name } = usePage().props;
    const { t } = useTranslation();
    const homeRoute = useLocalizedRoute(home);
    const dashboardRoute = useLocalizedRoute(dashboard);

    return (
        <>
            <Head title={t('Welcome')} />

            <div className="flex min-h-svh flex-col bg-background [--page-gutter:20px] min-[800px]:[--page-gutter:48px]">
                <header className="mx-auto flex h-16 w-full max-w-[1230px] items-center gap-4 px-(--page-gutter)">
                    <Link
                        href={homeRoute()}
                        className="flex items-center gap-2.5 font-semibold"
                    >
                        <AppLogoIcon
                            aria-hidden
                            className="h-6 fill-current text-foreground"
                        />
                        <span className="text-[15px]">{name}</span>
                    </Link>
                    <LanguageSwitcher className="ml-auto" />
                </header>

                <main className="mx-auto flex w-full max-w-[1230px] flex-1 flex-col justify-center px-(--page-gutter) pb-16">
                    <h1 className="max-w-2xl text-[40px] leading-[1.1] font-bold tracking-[-0.05em] text-balance sm:text-[56px]">
                        {t('Your app is running.')}
                    </h1>
                    <div className="mt-8 flex flex-wrap gap-3">
                        {auth.user ? (
                            <Button asChild size="lg">
                                <Link href={dashboardRoute()}>
                                    {t('Dashboard')}
                                </Link>
                            </Button>
                        ) : (
                            <>
                                <Button asChild size="lg">
                                    <Link href={register()}>
                                        {t('Register')}
                                    </Link>
                                </Button>
                                <Button asChild size="lg" variant="outline">
                                    <Link href={login()}>{t('Log in')}</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}
