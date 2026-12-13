<?php

use App\Enums\Role;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role as RoleModel;

function roleId(Role $role): int
{
    return RoleModel::findByName($role->value)->id;
}

test('guests are sent to log in', function () {
    User::factory()->create();

    $this->get(route('users.index'))->assertRedirect(route('login'));
});

test('users without the permission cannot manage users', function () {
    $user = User::factory()->create();
    $other = User::factory()->create();

    $this->actingAs($user)->get(route('users.index'))->assertForbidden();
    $this->actingAs($user)->post(route('users.store'), [])->assertForbidden();
    $this->actingAs($user)->put(route('users.update', $other), [])->assertForbidden();
    $this->actingAs($user)->delete(route('users.destroy', $other))->assertForbidden();
});

test('the table is searched, filtered by role and paged', function () {
    $admin = User::factory()->admin()->create(['name' => 'Ada Admin']);
    User::factory()->create(['name' => 'Grace Hopper', 'email' => 'grace@example.com'])->assignRole(Role::User);
    User::factory()->count(25)->create();

    $this->actingAs($admin)->get(route('users.index', ['search' => 'grace']))
        ->assertInertia(fn (Assert $page) => $page
            ->component('users/index')
            ->has('users.data', 1)
            ->where('users.data.0.email', 'grace@example.com')
            ->where('users.data.0.roleId', roleId(Role::User))
            ->where('filters.search', 'grace')
            ->has('roles', 2));

    $this->actingAs($admin)->get(route('users.index', ['role' => roleId(Role::Admin)]))
        ->assertInertia(fn (Assert $page) => $page->has('users.data', 1)->where('users.data.0.name', 'Ada Admin'));

    $this->actingAs($admin)->get(route('users.index'))
        ->assertInertia(fn (Assert $page) => $page->has('users.data', 20)->where('users.total', 27));
});

test('an admin adds a verified user with a role', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('users.store'), [
            'name' => 'New Person',
            'email' => 'new@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role_id' => roleId(Role::User),
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $user = User::firstWhere('email', 'new@example.com');

    expect($user->hasRole(Role::User))->toBeTrue()
        ->and($user->hasVerifiedEmail())->toBeTrue();
});

test('an admin changes a role and a blank password keeps the old one', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();
    $user->assignRole(Role::User);
    $password = $user->password;

    $this->actingAs($admin)->put(route('users.update', $user), [
        'name' => 'Renamed',
        'email' => $user->email,
        'password' => '',
        'role_id' => roleId(Role::Admin),
    ])->assertSessionHasNoErrors();

    $user->refresh();

    expect($user->name)->toBe('Renamed')
        ->and($user->password)->toBe($password)
        ->and($user->hasRole(Role::Admin))->toBeTrue()
        ->and($user->hasRole(Role::User))->toBeFalse();
});

test('the last super admin keeps the role', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->put(route('users.update', $admin), [
        'name' => $admin->name,
        'email' => $admin->email,
        'role_id' => roleId(Role::User),
    ])->assertSessionHasErrors('role_id');

    expect($admin->fresh()->hasRole(Role::Admin))->toBeTrue();
});

test('only a super admin edits, deletes or makes a super admin', function () {
    $admin = User::factory()->admin()->create();
    $manager = RoleModel::create(['name' => 'manager'])->givePermissionTo('manage-users');
    $actor = User::factory()->create()->assignRole($manager);

    $this->actingAs($actor)->put(route('users.update', $actor), [
        'name' => $actor->name,
        'email' => $actor->email,
        'role_id' => roleId(Role::Admin),
    ])->assertForbidden();

    $this->actingAs($actor)->put(route('users.update', $admin), [
        'name' => $admin->name,
        'email' => $admin->email,
        'password' => 'hijacked1',
        'password_confirmation' => 'hijacked1',
        'role_id' => roleId(Role::Admin),
    ])->assertForbidden();

    $this->actingAs($actor)->post(route('users.store'), [
        'name' => 'Sock Puppet',
        'email' => 'sock@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role_id' => roleId(Role::Admin),
    ])->assertForbidden();

    $this->actingAs($actor)->delete(route('users.destroy', $admin))->assertForbidden();

    expect($actor->fresh()->hasRole(Role::Admin))->toBeFalse()
        ->and($admin->fresh())->not->toBeNull();
});

test('nobody deletes their own account here, but others can be deleted', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();

    $this->actingAs($admin)->delete(route('users.destroy', $admin))->assertSessionHasErrors('user');
    $this->actingAs($admin)->delete(route('users.destroy', $user))->assertSessionHasNoErrors();

    expect($admin->fresh())->not->toBeNull()->and($user->fresh())->toBeNull();
});

test('someone who is not a super admin manages only accounts and roles within their own permissions', function () {
    $manager = User::factory()->create()->assignRole(
        RoleModel::create(['name' => 'manager'])->givePermissionTo('manage-users'),
    );
    $analyst = RoleModel::create(['name' => 'analyst'])->givePermissionTo('view-analytics');
    $reader = User::factory()->create()->assignRole($analyst);
    $member = User::factory()->create()->assignRole(Role::User);
    User::factory()->admin()->create();

    $this->actingAs($manager)->get(route('users.index', ['sort' => 'created_at', 'direction' => 'asc']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('users.data.0.manageable', true)
            ->where('users.data.1.manageable', false)
            ->where('users.data.2.manageable', true)
            ->where('users.data.3.manageable', false)
            ->where('roles.0.assignable', false)
            ->where('roles.1.assignable', true)
            ->where('roles.3.assignable', false));

    $this->actingAs($manager)->put(route('users.update', $member), [
        'name' => $member->name,
        'email' => $member->email,
        'role_id' => $analyst->id,
    ])->assertForbidden();

    $this->actingAs($manager)->delete(route('users.destroy', $reader))->assertForbidden();
    $this->actingAs($manager)->delete(route('users.destroy', $member))->assertSessionHasNoErrors();
});
