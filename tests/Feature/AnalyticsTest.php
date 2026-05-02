<?php

use App\Models\User;
use App\Settings\AnalyticsSettings;
use App\Support\GoogleAnalytics;
use Carbon\CarbonImmutable;
use Google\ApiCore\ApiException;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Analytics\Facades\Analytics;

function connectAnalytics(): void
{
    app(AnalyticsSettings::class)->fill([
        'property_id' => '123456789',
        'client_email' => 'reader@project.iam.gserviceaccount.com',
        'private_key' => "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----",
    ])->save();
}

test('guests are sent to log in', function () {
    $this->get(route('analytics'))->assertRedirect(route('login'));
});

test('users without the permission are forbidden', function () {
    connectAnalytics();

    $this->actingAs(User::factory()->create())->get(route('analytics'))->assertForbidden();
});

test('the page does not exist until google analytics is connected', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('analytics'))->assertNotFound();
    $this->actingAs($admin)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('features.analytics', false));
});

test('an admin gets the page with both blocks deferred until they are cached', function () {
    connectAnalytics();

    $this->actingAs(User::factory()->admin()->create())
        ->get(route('analytics', ['range' => '7d']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('analytics')
            ->where('range.preset', '7d')
            ->where('features.analytics', true)
            ->missing('report')
            ->missing('realtime'));

    // Cached blocks come with the page, so there is no skeleton to flash.
    [$from, $to] = GoogleAnalytics::lastDays(7);
    Cache::put("ga:123456789:report:{$from->toDateString()}:{$to->toDateString()}", ['data' => ['totals' => []], 'fetchedAt' => now()->toIso8601String()]);
    Cache::put('ga:123456789:realtime', ['data' => ['activeUsers' => 3, 'countries' => []], 'fetchedAt' => now()->toIso8601String()]);

    $this->get(route('analytics', ['range' => '7d']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('report.status', 'ok')
            ->where('realtime.data.activeUsers', 3));
});

test('a custom range over a year is refused', function () {
    connectAnalytics();

    $this->actingAs(User::factory()->admin()->create())
        ->get(route('analytics', ['from' => '2024-01-01', 'to' => '2025-06-01']))
        ->assertSessionHasErrors('from');
});

test('a report is shaped from google analytics rows and cached', function () {
    connectAnalytics();
    Analytics::shouldReceive('get')->andReturnUsing(fn ($period, array $metrics, array $dimensions = []) => collect(match (true) {
        $dimensions === ['date'] => [['date' => CarbonImmutable::today(), 'totalUsers' => '5', 'sessions' => '7', 'bounceRate' => '0.25']],
        $dimensions === [] => [array_fill_keys($metrics, '3')],
        default => [array_fill_keys($dimensions, 'x') + array_fill_keys($metrics, '2')],
    }));

    [$from, $to] = GoogleAnalytics::lastDays(7);
    $first = GoogleAnalytics::report($from, $to);
    $second = GoogleAnalytics::report($from, $to);

    expect($first['status'])->toBe('ok')
        ->and($first['data']['totals']['sessions'])->toBe(3)
        ->and($first['data']['trend'])->toHaveCount(7)
        ->and(end($first['data']['trend']))->toMatchArray(['totalUsers' => 5, 'sessions' => 7, 'bounceRate' => 0.25, 'screenPageViews' => 0])
        ->and($first['data']['channels'][0]['sessions'])->toBe(2)
        ->and($second)->toBe($first);
});

test('a quota error is reported as such and never cached', function () {
    connectAnalytics();
    Analytics::shouldReceive('get')->twice()->andThrow(new ApiException('Quota exhausted', 8, 'RESOURCE_EXHAUSTED'));

    [$from, $to] = GoogleAnalytics::lastDays(7);

    expect(GoogleAnalytics::report($from, $to)['status'])->toBe('quota')
        ->and(GoogleAnalytics::report($from, $to)['status'])->toBe('quota');
});

test('the dashboard defers the visitors card only when it can be shown', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('analytics', null));

    connectAnalytics();

    $this->actingAs($admin)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->missing('analytics'));

    $this->actingAs(User::factory()->create())->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('analytics', null));
});
