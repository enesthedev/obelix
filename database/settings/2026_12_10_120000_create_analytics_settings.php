<?php

use Spatie\LaravelSettings\Migrations\SettingsMigration;

return new class extends SettingsMigration
{
    public function up(): void
    {
        $this->migrator->add('analytics.property_id', null);
        $this->migrator->add('analytics.client_email', null);
        $this->migrator->addEncrypted('analytics.private_key', null);
    }
};
