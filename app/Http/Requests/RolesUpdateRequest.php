<?php

namespace App\Http\Requests;

use App\Enums\Permission;
use App\Enums\Role;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role as RoleModel;

class RolesUpdateRequest extends FormRequest
{
    /**
     * The super admin role always holds every permission, so it can't be edited.
     */
    public function authorize(): bool
    {
        // Only permissions the actor holds can be handed out (User::canGrant).
        return (bool) $this->user()?->can(Permission::ManageUsers)
            && $this->role()->name !== Role::Admin->value
            && $this->user()->canGrant(array_filter((array) $this->input('permissions', []), 'is_string'));
    }

    /**
     * Get the validation rules that apply to the request. A built-in role keeps its name.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => Role::tryFrom($this->role()->name)
                ? ['prohibited']
                : ['required', 'string', 'max:50', Rule::unique('roles', 'name')->ignore($this->role()->id)],
            'permissions' => ['array'],
            'permissions.*' => [Rule::enum(Permission::class)],
        ];
    }

    private function role(): RoleModel
    {
        /** @var RoleModel */
        return $this->route('role');
    }
}
