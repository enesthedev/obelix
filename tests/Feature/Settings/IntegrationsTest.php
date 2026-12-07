<?php

use App\Models\User;
use App\Settings\AnalyticsSettings;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

$key = "-----BEGIN PRIVATE KEY-----\nabc123\n-----END PRIVATE KEY-----";

test('users without the permission cannot open or change integrations', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get(route('integrations.edit'))->assertForbidden();
    $this->actingAs($user)->put(route('integrations.update'), [])->assertForbidden();
    $this->actingAs($user)->delete(route('integrations.destroy'))->assertForbidden();
});

test('an admin saves the connection and the key is stored encrypted', function () use ($key) {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('integrations.update'), [
            'property_id' => '123456789',
            'client_email' => 'reader@project.iam.gserviceaccount.com',
            'private_key' => $key,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('integrations.edit'));

    $settings = app(AnalyticsSettings::class);
    $settings->refresh();

    expect($settings->configured())->toBeTrue()
        ->and($settings->private_key)->toBe($key)
        ->and(DB::table('settings')->where(['group' => 'analytics', 'name' => 'private_key'])->value('payload'))
        ->not->toContain('abc123');
});

test('a blank key keeps the saved one and the key never reaches the page', function () use ($key) {
    $settings = app(AnalyticsSettings::class);
    $settings->fill(['property_id' => '1', 'client_email' => 'a@b.test', 'private_key' => $key])->save();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->put(route('integrations.update'), [
        'property_id' => '987654321',
        'client_email' => 'reader@project.iam.gserviceaccount.com',
        'private_key' => '',
    ])->assertSessionHasNoErrors();

    $settings->refresh();
    expect($settings->private_key)->toBe($key)->and($settings->property_id)->toBe('987654321');

    $this->actingAs($admin)->get(route('integrations.edit'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/integrations')
            ->where('analytics.hasPrivateKey', true)
            ->missing('analytics.privateKey'))
        ->assertDontSee('abc123');
});

test('an admin can disconnect google analytics', function () use ($key) {
    $settings = app(AnalyticsSettings::class);
    $settings->fill(['property_id' => '1', 'client_email' => 'a@b.test', 'private_key' => $key])->save();

    $this->actingAs(User::factory()->admin()->create())
        ->delete(route('integrations.destroy'))
        ->assertRedirect(route('integrations.edit'));

    $settings->refresh();
    expect($settings->configured())->toBeFalse()->and($settings->private_key)->toBeNull();
});
