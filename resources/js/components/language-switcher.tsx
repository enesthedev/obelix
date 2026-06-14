import { Link, usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { useTranslation } from '@/lib/i18n';
import { update as updateLocale } from '@/routes/locale';

/**
 * The shipped languages side by side. On a public page each one links to that page's own URL in the language, so
 * crawlers follow it; elsewhere it saves the choice (on the account when signed in, in the session otherwise).
 */
export function LanguageSwitcher({ className }: { className?: string }) {
    const { locale, locales, alternates } = usePage().props;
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
                ) : alternates[code] ? (
                    <Link
                        key={code}
                        href={alternates[code]}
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
