import { Link, usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { useTranslation } from '@/lib/i18n';
import { update as updateLocale } from '@/routes/locale';

/**
 * The shipped languages side by side. For a guest on a translated page each one links to that page's URL in the
 * language, so crawlers follow it. Otherwise it saves the choice (on the account when signed in, in the session for a
 * guest), and a signed-in page then moves to the saved language's URL.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
    const { locale, locales, alternates, auth } = usePage().props;
    // Signed in, the choice is saved on the account; the page then moves to that language's URL.
    const linkTo = auth.user ? {} : alternates;
    const { t } = useTranslation();
    const link =
        'text-muted-foreground transition-colors hover:text-foreground';

    return (
        <nav
            aria-label={t('Language')}
            className={cn('flex items-center gap-3 text-sm', className)}
        >
            {locales.map(({ code, label }) =>
                code === locale ? (
                    <span
                        key={code}
                        aria-current="true"
                        className="font-medium text-foreground"
                    >
                        {label}
                    </span>
                ) : linkTo[code] ? (
                    <Link
                        key={code}
                        href={linkTo[code]}
                        hrefLang={code}
                        lang={code}
                        className={link}
                    >
                        {label}
                    </Link>
                ) : (
                    <Link
                        key={code}
                        href={updateLocale()}
                        data={{ locale: code }}
                        as="button"
                        lang={code}
                        preserveScroll
                        className={link}
                    >
                        {label}
                    </Link>
                ),
            )}
        </nav>
    );
}
