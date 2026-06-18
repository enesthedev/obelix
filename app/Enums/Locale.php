<?php

namespace App\Enums;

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

    /** The language with unprefixed URLs, from APP_LOCALE. */
    public static function default(): self
    {
        return self::tryFrom((string) config('app.locale')) ?? self::En;
    }

    public function isDefault(): bool
    {
        return $this === self::default();
    }
}
