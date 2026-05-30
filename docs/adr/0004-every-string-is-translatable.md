# 0004: Every string is translatable; public URLs carry their language

Status: Accepted (2026-12-12)

## Context

Obelix ships in English and Turkish, and products built on it add languages. Hard-coded text has to be hunted down later, one page at a time. Public pages need one indexable URL per language; signed-in pages are noindex and gain nothing from a language in the URL.

## Decision

- No hard-coded UI text. The frontend uses `t()` / `choice()` from `resources/js/lib/i18n.ts`, the backend `__()`. The key is the English text; English needs no JSON entry.
- Turkish (and any further language) lives in `lang/{locale}.json` for strings any signed-out page uses, and in `lang/dashboard/{locale}.json` for strings only signed-in pages use. Guests are never sent the dashboard file (ADR 0001).
- Numbers and dates format with `Intl` and the active `locale`, never a hard-coded locale.
- Public pages are registered with `Route::localized('key', fn (string $uri) => ...)`. The default language (`APP_LOCALE`) has unprefixed URLs, every other one `/{code}`; slugs come from `lang/{locale}/routes.php`. Such a page gets canonical, hreflang (with `x-default`) and `og:locale` links. Every other page is noindex.
- The URL decides a public page's language. Elsewhere: the user's saved `locale`, a guest's session choice, the browser's `Accept-Language`, then `APP_LOCALE`. Nothing redirects by language.
- The signed-in app has no language in its URLs; the choice is saved on the account and used for mail.
- Translated content (blog posts and the like) will use spatie/laravel-translatable with a translated slug column, added with the first content model.

## Consequences

- A new language is a case on `App\Enums\Locale`, its `lang/` files (`php artisan lang:add <code>` brings Laravel's own strings) and its route slugs.
- A new public page adds its slug to every `lang/{locale}/routes.php`.
- Turkish text runs about 30% longer than English; layouts must not depend on a label's width.

## Enforcement

`tests/Feature/TranslationsTest.php` fails when a key passed to `t()`, `choice()` or `__()` has no Turkish entry. `tests/Feature/LocalizedRoutesTest.php` checks the URLs, hreflang and noindex; `tests/Feature/LocaleTest.php` the language order and that guests don't receive signed-in strings.
