<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role as RoleModel;

test('users without the permission cannot manage roles', function () {
    $user = User::factory()->create();
    $role = RoleModel::findByName(Role::User->value);

    $this->actingAs($user)->get(route('roles.index'))->assertForbidden();
    $this->actingAs($user)->post(route('roles.store'), [])->assertForbidden();
    $this->actingAs($user)->put(route('roles.update', $role), [])->assertForbidden();
    $this->actingAs($user)->delete(route('roles.destroy', $role))->assertForbidden();
});

test('the roles page lists roles with their permissions and every permission', function () {
    $this->actingAs(User::factory()->admin()->create())->get(route('roles.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('users/roles')
            ->has('roles', 2)
            ->where('roles.0.name', Role::Admin->value)
            ->where('roles.0.locked', true)
            ->where('roles.0.usersCount', 1)
            ->has('permissions', count(Permission::cases())));
});

test('an added role grants its permissions to its users', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->post(route('roles.store'), [
        'name' => 'Analyst',
        'permissions' => [Permission::ViewAnalytics->value],
    ])->assertSessionHasNoErrors();

    $user = User::factory()->create()->assignRole('Analyst');

    expect($user->can(Permission::ViewAnalytics))->toBeTrue()
        ->and($user->can(Permission::ManageUsers))->toBeFalse();

    $role = RoleModel::findByName('Analyst');

    $this->actingAs($admin)->put(route('roles.update', $role), [
        'name' => 'Analysts',
        'permissions' => [],
    ])->assertSessionHasNoErrors();

    expect($role->fresh()->name)->toBe('Analysts')->and($user->fresh()->can(Permission::ViewAnalytics))->toBeFalse();
});

test('the super admin role is locked and built-in roles stay', function () {
    $admin = User::factory()->admin()->create();
    $adminRole = RoleModel::findByName(Role::Admin->value);
    $userRole = RoleModel::findByName(Role::User->value);

    $this->actingAs($admin)->put(route('roles.update', $adminRole), ['permissions' => []])->assertForbidden();
    $this->actingAs($admin)->delete(route('roles.destroy', $userRole))->assertForbidden();
    $this->actingAs($admin)->put(route('roles.update', $userRole), ['name' => 'Members'])->assertSessionHasErrors('name');

    $this->actingAs($admin)->put(route('roles.update', $userRole), [
        'permissions' => [Permission::ViewAnalytics->value],
    ])->assertSessionHasNoErrors();

    expect($adminRole->fresh()->permissions)->toHaveCount(count(Permission::cases()))
        ->and($userRole->fresh()->hasPermissionTo(Permission::ViewAnalytics->value))->toBeTrue();
});

test('a role is deleted only once nobody holds it', function () {
    $admin = User::factory()->admin()->create();
    $role = RoleModel::create(['name' => 'Editor']);
    $holder = User::factory()->create()->assignRole($role);

    $this->actingAs($admin)->delete(route('roles.destroy', $role))->assertSessionHasErrors('role');

    $holder->syncRoles([]);

    $this->actingAs($admin)->delete(route('roles.destroy', $role))->assertSessionHasNoErrors();

    expect(RoleModel::where('name', 'Editor')->exists())->toBeFalse();
});

test('someone who is not a super admin hands out only the permissions they hold', function () {
    $manager = User::factory()->create()->assignRole(
        RoleModel::create(['name' => 'manager'])->givePermissionTo(Permission::ManageUsers->value),
    );

    $this->actingAs($manager)->get(route('roles.index'))
        ->assertInertia(fn (Assert $page) => $page->where('grantable', [Permission::ManageUsers->value]));

    $this->actingAs($manager)->post(route('roles.store'), [
        'name' => 'Analyst',
        'permissions' => [Permission::ViewAnalytics->value],
    ])->assertForbidden();

    $this->actingAs($manager)->post(route('roles.store'), [
        'name' => 'Helper',
        'permissions' => [Permission::ManageUsers->value],
    ])->assertSessionHasNoErrors();

    $reporting = RoleModel::create(['name' => 'Reporting'])->givePermissionTo(Permission::ViewAnalytics->value);

    $this->actingAs($manager)->put(route('roles.update', $reporting), [
        'name' => 'Reports',
        'permissions' => [Permission::ManageUsers->value],
    ])->assertSessionHasNoErrors();

    // Analytics was not theirs to take away, so it stays.
    expect($reporting->fresh()->permissions->pluck('name')->sort()->values()->all())
        ->toBe([Permission::ManageUsers->value, Permission::ViewAnalytics->value]);
});
