<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('the default language has unprefixed URLs and the other is prefixed', function () {
    installed();

    expect(route('home.en'))->toBe(url('/'))
        ->and(route('home.tr'))->toBe(url('/tr'));

    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page->where('locale', 'en'));
    $this->get('/tr')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('locale', 'tr')
        ->where('alternates', ['en' => url('/'), 'tr' => url('/tr')]));
});

test('the URL decides the language of a public page, whatever was chosen elsewhere', function () {
    $this->actingAs(User::factory()->create(['locale' => 'en']))
        ->get('/tr')->assertInertia(fn (Assert $page) => $page->where('locale', 'tr'));
});

test('public pages list their languages for search engines', function () {
    installed();

    $this->get('/tr')
        ->assertSee('<html lang="tr">', false)
        ->assertSee('<link rel="canonical" href="'.url('/tr').'">', false)
        ->assertSee('<link rel="alternate" hreflang="en" href="'.url('/').'">', false)
        ->assertSee('<link rel="alternate" hreflang="tr" href="'.url('/tr').'">', false)
        ->assertSee('<link rel="alternate" hreflang="x-default" href="'.url('/').'">', false)
        ->assertSee('<meta property="og:locale" content="tr_TR">', false)
        ->assertDontSee('noindex');
});

test('auth and signed-in pages stay out of search and have no alternates', function () {
    installed();

    $this->get(route('login'))
        ->assertSee('<meta name="robots" content="noindex">', false)
        ->assertDontSee('hreflang');

    $this->actingAs(User::factory()->create())->get(route('dashboard'))
        ->assertSee('<meta name="robots" content="noindex">', false)
        ->assertDontSee('hreflang');
});

test('a guest who opens a page in Turkish keeps Turkish on the login page', function () {
    installed();

    $this->get('/tr');

    $this->get(route('login'))->assertInertia(fn (Assert $page) => $page->where('locale', 'tr'));
});

test('signed-in pages have a URL per language', function () {
    $this->actingAs(User::factory()->create())->get('/tr/panel')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'tr')
            ->where('alternates', ['en' => url('/dashboard'), 'tr' => url('/tr/panel')]));

    $this->get('/tr/ayarlar/profil')->assertOk();
    $this->get('/settings/profile')->assertOk();
});

test('signed-in pages move to the user\'s saved language', function () {
    $user = User::factory()->create(['locale' => 'tr']);

    $this->actingAs($user)->get('/dashboard')->assertRedirect(url('/tr/panel'));
    $this->get('/analytics?range=7d')->assertRedirect(url('/tr/analitik?range=7d'));

    $user->update(['locale' => 'en']);
    $this->get('/tr/panel')->assertRedirect(url('/dashboard'));
});

test('switching language on a signed-in page lands on that language\'s URL', function () {
    $this->actingAs(User::factory()->create(['locale' => 'en']))
        ->from('/dashboard')
        ->followingRedirects()
        ->put(route('locale.update'), ['locale' => 'tr'])
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'tr')->url('/tr/panel'));
});
