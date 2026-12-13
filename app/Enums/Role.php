<?php

namespace App\Enums;

/**
 * The built-in roles every install starts with; more can be added on the Roles page. The account created on the setup
 * screen is the admin: the super user, who always holds every permission.
 */
enum Role: string
{
    case Admin = 'admin';
    case User = 'user';

    /**
     * @return list<Permission>
     */
    public function permissions(): array
    {
        return match ($this) {
            self::Admin => Permission::cases(),
            self::User => [],
        };
    }

    /**
     * The name shown in the app; a role added on the Roles page shows its own name.
     */
    public function label(): string
    {
        return match ($this) {
            self::Admin => __('Super admin'),
            self::User => __('User'),
        };
    }

    /**
     * The label for any stored role: built-in roles are translated, added ones keep their name.
     */
    public static function labelFor(string $name): string
    {
        return self::tryFrom($name)?->label() ?? $name;
    }
}
