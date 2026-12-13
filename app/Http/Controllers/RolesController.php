<?php

namespace App\Http\Controllers;

use App\Enums\Permission;
use App\Enums\Role;
use App\Http\Requests\RolesStoreRequest;
use App\Http\Requests\RolesUpdateRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role as RoleModel;

class RolesController extends Controller
{
    /**
     * Every role with what it may do, every permission the app knows, and those the actor may hand out.
     */
    public function index(Request $request): Response
    {
        /** @var User $actor */
        $actor = $request->user();

        $roles = RoleModel::query()
            ->with('permissions:id,name')
            ->withCount('users')
            ->orderBy('id')
            ->get()
            ->map(fn (RoleModel $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'label' => Role::labelFor($role->name),
                'builtIn' => Role::tryFrom($role->name) !== null,
                'locked' => $role->name === Role::Admin->value,
                'permissions' => $role->permissions->pluck('name')->all(),
                'usersCount' => $role->users_count,
            ]);

        return Inertia::render('users/roles', [
            'roles' => $roles,
            'permissions' => array_map(
                fn (Permission $permission): array => ['value' => $permission->value, 'label' => $permission->label()],
                Permission::cases(),
            ),
            // The checkboxes the actor may tick; the rest stay as they are.
            'grantable' => array_values(array_filter(
                array_column(Permission::cases(), 'value'),
                fn (string $permission): bool => $actor->canGrant([$permission]),
            )),
        ]);
    }

    /**
     * Add a role.
     */
    public function store(RolesStoreRequest $request): RedirectResponse
    {
        RoleModel::create(['name' => $request->validated('name'), 'guard_name' => 'web'])
            ->syncPermissions($request->validated('permissions', []));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Role added.')]);

        return back();
    }

    /**
     * Rename a role or change its permissions.
     */
    public function update(RolesUpdateRequest $request, RoleModel $role): RedirectResponse
    {
        if ($request->has('name')) {
            $role->update(['name' => $request->validated('name')]);
        }

        /** @var User $actor */
        $actor = $request->user();
        // Permissions the actor doesn't hold were not theirs to change, so they stay.
        $kept = $role->permissions->pluck('name')->reject(fn (string $permission): bool => $actor->canGrant([$permission]));

        $role->syncPermissions([...$request->validated('permissions', []), ...$kept]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Role updated.')]);

        return back();
    }

    /**
     * Delete an added role that nobody holds. Built-in roles stay.
     */
    public function destroy(RoleModel $role): RedirectResponse
    {
        abort_if(Role::tryFrom($role->name) !== null, 403);

        if ($role->users()->exists()) {
            throw ValidationException::withMessages(['role' => __('Move its users to another role before deleting it.')]);
        }

        $role->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Role deleted.')]);

        return back();
    }
}
