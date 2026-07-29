<?php

/*
 * spatie/laravel-analytics. The property and the service account come from Settings → Integrations
 * (App\Settings\AnalyticsSettings, bound in AppServiceProvider), not from here or from .env.
 */
return [
    'property_id' => null,

    'service_account_credentials_json' => [],

    // Off: App\Support\GoogleAnalytics caches each shaped report itself.
    'cache_lifetime_in_minutes' => 0,

    'cache' => [
        'store' => null,
    ],
];
