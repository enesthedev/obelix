<?php

use App\Enums\Permission;
use App\Enums\Role;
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
        PermissionModel::findOrCreate(Permission::ManageUsers->value, 'web');

        RoleModel::findOrCreate(Role::Admin->value, 'web')->givePermissionTo(Permission::ManageUsers->value);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        PermissionModel::where('name', Permission::ManageUsers->value)->delete();
    }
};
