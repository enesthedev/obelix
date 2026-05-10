<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('the default language has unprefixed URLs and the other is prefixed', function () {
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
    $this->get(route('login'))
        ->assertSee('<meta name="robots" content="noindex">', false)
        ->assertDontSee('hreflang');

    $this->actingAs(User::factory()->create())->get(route('dashboard'))
        ->assertSee('<meta name="robots" content="noindex">', false)
        ->assertDontSee('hreflang');
});

test('a guest who opens a page in Turkish keeps Turkish on the login page', function () {
    $this->get('/tr');

    $this->get(route('login'))->assertInertia(fn (Assert $page) => $page->where('locale', 'tr'));
});
