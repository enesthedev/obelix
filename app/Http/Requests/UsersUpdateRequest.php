<?php

namespace App\Http\Requests;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Spatie\Permission\Models\Role as RoleModel;

class UsersUpdateRequest extends FormRequest
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $actor = $this->user();
        /** @var User $user */
        $user = $this->route('user');
        $role = RoleModel::find($this->integer('role_id'));

        // An unknown role is left to validation.
        return (bool) $actor?->can(Permission::ManageUsers)
            && $actor->canManage($user)
            && ($role === null || $actor->canAssign($role));
    }

    /**
     * Get the validation rules that apply to the request. A blank password keeps the current one.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var User $user */
        $user = $this->route('user');

        return [
            ...$this->profileRules($user->id),
            'password' => ['nullable', ...array_slice($this->passwordRules(), 1)],
            'role_id' => ['required', 'integer', Rule::exists('roles', 'id')],
        ];
    }

    /**
     * The install always keeps one super admin.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                /** @var User $user */
                $user = $this->route('user');
                $staysSuperAdmin = RoleModel::whereKey($this->integer('role_id'))->where('name', Role::Admin->value)->exists();

                if (! $staysSuperAdmin && $user->isSuperAdmin() && User::role(Role::Admin)->count() === 1) {
                    $validator->errors()->add('role_id', __('The last super admin cannot be given another role.'));
                }
            },
        ];
    }
}
