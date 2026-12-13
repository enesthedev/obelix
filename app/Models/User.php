<?php

namespace App\Models;

use App\Enums\Locale;
use App\Enums\Role;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Contracts\Translation\HasLocalePreference;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Spatie\Permission\Models\Role as RoleModel;
use Spatie\Permission\Traits\HasRoles;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Locale|null $locale
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'locale', 'password'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements HasLocalePreference, MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasRoles, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'locale' => Locale::class,
        ];
    }

    /** Mail and notifications go out in the user's language. */
    public function preferredLocale(): ?string
    {
        return $this->locale?->value;
    }

    /** The account made on the setup screen, and anyone given its role: holds every permission, always. */
    public function isSuperAdmin(): bool
    {
        return $this->hasRole(Role::Admin);
    }

    /**
     * Delegation stays within what you hold: a super admin hands out every permission, anyone else only their own, so
     * nobody can raise an account, theirs included, above themselves.
     *
     * @param  iterable<string>  $permissions
     */
    public function canGrant(iterable $permissions): bool
    {
        return $this->isSuperAdmin()
            || collect($permissions)->diff($this->getAllPermissions()->pluck('name'))->isEmpty();
    }

    /** Whether this user may give someone the role. Only a super admin makes another one. */
    public function canAssign(RoleModel $role): bool
    {
        return $role->name === Role::Admin->value
            ? $this->isSuperAdmin()
            : $this->canGrant($role->permissions->pluck('name'));
    }

    /** Whether this user may edit or delete the account. Only a super admin touches a super admin. */
    public function canManage(self $user): bool
    {
        return $user->isSuperAdmin()
            ? $this->isSuperAdmin()
            : $this->canGrant($user->getAllPermissions()->pluck('name'));
    }
}
