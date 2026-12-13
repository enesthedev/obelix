<?php

namespace App\Enums;

/**
 * What a role may do. Check these, never a role name: `$user->can(Permission::ViewAnalytics)`.
 */
enum Permission: string
{
    case ManageIntegrations = 'manage-integrations';
    case ManageUsers = 'manage-users';
    case ViewAnalytics = 'view-analytics';

    /**
     * The name shown in the role editor.
     */
    public function label(): string
    {
        return match ($this) {
            self::ManageIntegrations => __('Manage integrations'),
            self::ManageUsers => __('Manage users and roles'),
            self::ViewAnalytics => __('View analytics'),
        };
    }
}
