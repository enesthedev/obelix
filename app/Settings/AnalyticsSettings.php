<?php

namespace App\Settings;

use Spatie\LaravelSettings\Attributes\ShouldBeEncrypted;
use Spatie\LaravelSettings\Settings;

/**
 * The Google Analytics 4 connection, set in Settings → Integrations. The private key is encrypted with APP_KEY and
 * never leaves the server.
 */
class AnalyticsSettings extends Settings
{
    public ?string $property_id;

    public ?string $client_email;

    #[ShouldBeEncrypted]
    public ?string $private_key;

    public static function group(): string
    {
        return 'analytics';
    }

    public function configured(): bool
    {
        return filled($this->property_id) && filled($this->client_email) && filled($this->private_key);
    }
}
