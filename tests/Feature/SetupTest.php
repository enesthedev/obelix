<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('a fresh install sends every page to the setup screen', function () {
    $this->get(route('home'))->assertRedirect(route('setup.create'));
    $this->get(route('login'))->assertRedirect(route('setup.create'));

    $this->get(route('setup.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('auth/setup'));
});

test('the setup account is a signed-in, verified super admin', function () {
    $this->post(route('setup.store'), [
        'name' => 'Owner',
        'email' => 'owner@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertRedirect(route('dashboard'));

    $owner = User::firstWhere('email', 'owner@example.com');

    $this->assertAuthenticatedAs($owner);
    expect($owner->hasRole(Role::Admin))->toBeTrue()
        ->and($owner->hasVerifiedEmail())->toBeTrue()
        ->and($owner->can(Permission::ManageUsers))->toBeTrue();
});

test('setup is gone once an account exists', function () {
    User::factory()->create();

    $this->get(route('setup.create'))->assertNotFound();
    $this->post(route('setup.store'), [
        'name' => 'Intruder',
        'email' => 'intruder@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertNotFound();
    $this->get(route('login'))->assertOk();
});
