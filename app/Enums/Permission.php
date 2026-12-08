<?php

namespace App\Enums;

/**
 * What a role may do. Check these, never a role name: `$user->can(Permission::ViewAnalytics)`.
 */
enum Permission: string
{
    case ManageIntegrations = 'manage-integrations';
    case ViewAnalytics = 'view-analytics';
}
