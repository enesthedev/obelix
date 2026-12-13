<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    installed();

    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('the first user to register becomes the admin and later users do not', function () {
    $register = fn (string $email) => $this->post(route('register.store'), [
        'name' => 'Someone',
        'email' => $email,
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $register('first@example.com');
    auth()->logout();
    $register('second@example.com');

    expect(User::firstWhere('email', 'first@example.com')->can(Permission::ManageIntegrations))->toBeTrue()
        ->and(User::firstWhere('email', 'second@example.com')->can(Permission::ManageIntegrations))->toBeFalse()
        ->and(User::firstWhere('email', 'second@example.com')->hasRole(Role::User))->toBeTrue();
});
