import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useLocalizedRoute } from '@/lib/i18n';
import home from '@/routes/home';
import type { AuthLayoutProps } from '@/types';

/**
 * Signed-out pages: the product's mark on a muted panel at the left, the form at the right.
 * Phones and tablets drop the panel and keep a small mark above the form.
 */
export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const homeRoute = useLocalizedRoute(home);
    const { name } = usePage().props;

    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <aside className="relative hidden flex-col items-center justify-center gap-8 border-r bg-muted p-12 lg:flex">
                <Link
                    href={homeRoute()}
                    className="absolute top-8 left-10 text-[15px] font-semibold"
                >
                    {name}
                </Link>
                <AppLogoIcon
                    aria-hidden
                    className="h-44 fill-current text-foreground xl:h-56"
                />
            </aside>

            <div className="flex min-w-0 flex-col px-5 py-8 min-[800px]:px-12">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href={homeRoute()}
                        className="flex items-center gap-2.5 font-semibold lg:invisible"
                    >
                        <AppLogoIcon
                            aria-hidden
                            className="h-6 fill-current text-foreground"
                        />
                        <span className="text-[15px]">{name}</span>
                    </Link>
                    <LanguageSwitcher />
                </div>

                <main className="mx-auto flex w-full max-w-[360px] flex-1 flex-col justify-center gap-8 py-12">
                    <div className="space-y-2">
                        <h1 className="text-[32px] leading-[1.3] font-bold tracking-[-0.05em]">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm text-balance text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {children}
                </main>
            </div>
        </div>
    );
}
