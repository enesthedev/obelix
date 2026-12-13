<?php

use App\Enums\Locale;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests get the default language, or their browser language', function () {
    installed();

    $this->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'en'));

    $this->withHeader('Accept-Language', 'tr-TR,tr;q=0.9')->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'tr'));
});

test('a guest switches language for the session', function () {
    installed();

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

    $this->withHeader('Accept-Language', 'en')->get('/settings/profile')
        ->assertRedirect(url('/tr/ayarlar/profil'));
});

test('an unknown language is refused', function () {
    $this->put(route('locale.update'), ['locale' => 'xx'])->assertSessionHasErrors('locale');
});

test('validation messages follow the language', function () {
    $this->withSession(['locale' => 'tr'])->post(route('login.store'), [])
        ->assertSessionHasErrors(['email' => 'E-posta mutlaka gereklidir.']);
});

test('guests are not sent the signed-in strings', function () {
    installed();

    $this->withSession(['locale' => 'tr'])->get(route('login'))
        ->assertInertia(fn (Assert $page) => $page->missing('translations.Open analytics'));

    $this->actingAs(User::factory()->create(['locale' => 'tr']))->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->has('translations.Open analytics'));
});
