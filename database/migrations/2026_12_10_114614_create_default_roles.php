<?php

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission as PermissionModel;
use Spatie\Permission\Models\Role as RoleModel;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        foreach (Permission::cases() as $permission) {
            PermissionModel::findOrCreate($permission->value, 'web');
        }

        foreach (Role::cases() as $role) {
            RoleModel::findOrCreate($role->value, 'web')->syncPermissions(
                array_column($role->permissions(), 'value'),
            );
        }

        // An install that already has accounts: the oldest runs it, the rest are users.
        User::query()->oldest('id')->each(
            fn (User $user, int $index) => $user->assignRole($index === 0 ? Role::Admin : Role::User),
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        RoleModel::whereIn('name', array_column(Role::cases(), 'value'))->delete();
        PermissionModel::whereIn('name', array_column(Permission::cases(), 'value'))->delete();
    }
};
