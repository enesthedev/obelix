<?php

use App\Enums\Locale;

return [

    /*
    |--------------------------------------------------------------------------
    | Supported Locales
    |--------------------------------------------------------------------------
    |
    | Every translated route is registered once per locale, under /{locale}/...
    | and named "{name}.{locale}". The list comes from App\Enums\Locale, so a
    | new language is added in one place.
    |
    */

    'supported_locales' => collect(Locale::cases())
        ->mapWithKeys(fn (Locale $locale): array => [$locale->value => ['name' => $locale->englishName(), 'native' => $locale->label()]])
        ->all(),

    /*
    |--------------------------------------------------------------------------
    | Default Locale
    |--------------------------------------------------------------------------
    |
    | Served without a prefix (/about-us, not /en/about-us) and used as
    | hreflang's x-default. null means config('app.locale') at boot, which
    | APP_LOCALE sets.
    |
    */

    'default_locale' => null,

    'hide_default_locale' => true,

];
