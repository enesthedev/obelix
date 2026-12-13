<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Http\Requests\UsersStoreRequest;
use App\Http\Requests\UsersUpdateRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role as RoleModel;

class UsersController extends Controller
{
    /**
     * The users table: searched, filtered by role, sorted and paged on the server.
     */
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'role' => ['nullable', 'integer'],
            'sort' => ['nullable', 'in:name,email,created_at'],
            'direction' => ['nullable', 'in:asc,desc'],
        ]);

        /** @var User $actor */
        $actor = $request->user();
        $sort = $filters['sort'] ?? 'created_at';
        $direction = $filters['direction'] ?? ($sort === 'created_at' ? 'desc' : 'asc');

        $users = User::query()
            ->with('roles.permissions', 'permissions')
            ->when($filters['search'] ?? null, fn ($query, string $search) => $query->where(
                fn ($query) => $query->whereLike('name', "%{$search}%")->orWhereLike('email', "%{$search}%"),
            ))
            ->when($filters['role'] ?? null, fn ($query, int $role) => $query->whereRelation('roles', 'id', $role))
            ->orderBy($sort, $direction)
            ->orderBy('id', $direction)
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'emailVerified' => $user->email_verified_at !== null,
                'roleId' => $user->roles->modelKeys()[0] ?? null,
                'createdAt' => $user->created_at?->toIso8601String(),
                'manageable' => $actor->canManage($user),
            ]);

        return Inertia::render('users/index', [
            'users' => $users,
            'roles' => $this->roles($actor),
            'filters' => [
                'search' => $filters['search'] ?? '',
                'role' => $filters['role'] ?? null,
                'sort' => $sort,
                'direction' => $direction,
            ],
        ]);
    }

    /**
     * Add an account. An admin vouches for the address, so it starts verified.
     */
    public function store(UsersStoreRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request): void {
            $user = User::create($request->safe()->only('name', 'email', 'password'));
            $user->forceFill(['email_verified_at' => now()])->save();
            $user->syncRoles(RoleModel::findById($request->integer('role_id')));
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User added.')]);

        return back();
    }

    /**
     * Change an account's details or role. A blank password keeps the current one.
     */
    public function update(UsersUpdateRequest $request, User $user): RedirectResponse
    {
        DB::transaction(function () use ($request, $user): void {
            $user->fill($request->safe()->only('name', 'email'));

            if (filled($request->validated('password'))) {
                $user->password = $request->validated('password');
            }

            $user->save();
            $user->syncRoles(RoleModel::findById($request->integer('role_id')));
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User updated.')]);

        return back();
    }

    /**
     * Delete an account. Your own account is deleted from Settings, so a super admin always remains.
     */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        abort_unless($request->user()?->canManage($user), 403);

        if ($user->is($request->user())) {
            throw ValidationException::withMessages(['user' => __('You cannot delete your own account here.')]);
        }

        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User deleted.')]);

        return back();
    }

    /**
     * Every role, for the filter and the role picker, which offers only the roles the actor may give.
     *
     * @return array<int, array{id: int|string, name: string, label: string, assignable: bool}>
     */
    private function roles(User $actor): array
    {
        return RoleModel::query()->with('permissions')->orderBy('id')->get()
            ->map(fn (RoleModel $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'label' => Role::labelFor($role->name),
                'assignable' => $actor->canAssign($role),
            ])
            ->all();
    }
}
