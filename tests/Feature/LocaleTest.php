<?php

use App\Enums\Locale;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests get the default language, or their browser language', function () {
    $this->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'en'));

    $this->withHeader('Accept-Language', 'tr-TR,tr;q=0.9')->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'tr'));
});

test('a guest switches language for the session', function () {
    $this->from(route('login'))->put(route('locale.update'), ['locale' => 'tr'])
        ->assertRedirect(route('login'));

    $this->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'tr')
            ->where('translations.Log in', 'Giriş yap'));
});

test('a signed-in user saves the language on the account', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->put(route('locale.update'), ['locale' => 'tr'])->assertRedirect();

    expect($user->fresh()->locale)->toBe(Locale::Tr)
        ->and($user->fresh()->preferredLocale())->toBe('tr');

    $this->withHeader('Accept-Language', 'en')->get(route('profile.edit'))
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'tr'));
});

test('an unknown language is refused', function () {
    $this->put(route('locale.update'), ['locale' => 'xx'])->assertSessionHasErrors('locale');
});

test('validation messages follow the language', function () {
    $this->withSession(['locale' => 'tr'])->post(route('login.store'), [])
        ->assertSessionHasErrors(['email' => 'E-posta mutlaka gereklidir.']);
});
