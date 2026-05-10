import { usePage } from '@inertiajs/react';

type Replacements = Record<string, string | number>;

/**
 * Laravel-style lookup: the key is the English text, a missing key falls back to it, and `:name` placeholders are
 * replaced (longest name first, as Laravel does). `a|b` picks the singular for a count of 1, otherwise the plural.
 */
export function translate(
    translations: Record<string, string>,
    key: string,
    replacements: Replacements = {},
    count?: number,
): string {
    let text = translations[key] || key;

    if (count !== undefined) {
        const [one, other = one] = text.split('|');
        text = count === 1 ? one : other;
        replacements = { count, ...replacements };
    }

    return Object.keys(replacements)
        .sort((a, b) => b.length - a.length)
        .reduce(
            (result, name) =>
                result.replaceAll(`:${name}`, String(replacements[name])),
            text,
        );
}

/** `t('Save')`, `t('Hello, :name', { name })`, `choice(':count day|:count days', 3)`, and the active locale for Intl. */
export function useTranslation() {
    const { translations, locale } = usePage().props;

    return {
        locale,
        t: (key: string, replacements?: Replacements) =>
            translate(translations, key, replacements),
        choice: (key: string, count: number, replacements?: Replacements) =>
            translate(translations, key, replacements, count),
    };
}

/**
 * A translated route (`->translate()` on the server) in the active language. Wayfinder exports one function per
 * language, so `useLocalizedRoute(home)()` with `import home from '@/routes/home'` links to `/` or `/tr`.
 */
export function useLocalizedRoute<T>(routes: Record<string, T>): T {
    const { locale } = usePage().props;

    return routes[locale] ?? Object.values(routes)[0];
}
