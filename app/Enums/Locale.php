<?php

namespace App\Enums;

use Enes\TranslatedRoutes\Facades\TranslatedRoutes;

/**
 * The languages the app ships in. Add a case (and its lang files) to add a language.
 */
enum Locale: string
{
    case En = 'en';
    case Tr = 'tr';

    public function label(): string
    {
        return match ($this) {
            self::En => 'English',
            self::Tr => 'Türkçe',
        };
    }

    /** The language's name in English. */
    public function englishName(): string
    {
        return match ($this) {
            self::En => 'English',
            self::Tr => 'Turkish',
        };
    }

    /** The Open Graph form, language_TERRITORY. */
    public function ogLocale(): string
    {
        return match ($this) {
            self::En => 'en_US',
            self::Tr => 'tr_TR',
        };
    }

    /** The language with unprefixed URLs, from APP_LOCALE. */
    public static function default(): self
    {
        return self::tryFrom(TranslatedRoutes::defaultLocale()) ?? self::En;
    }

    public function isDefault(): bool
    {
        return $this === self::default();
    }
}
