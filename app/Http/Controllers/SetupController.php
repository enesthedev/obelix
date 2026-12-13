<?php

namespace App\Http\Controllers;

use App\Actions\Fortify\CreateNewUser;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The first-run screen: while the install has no accounts, every page leads here, and the account made here is the
 * super admin. Once one exists the screen is gone.
 */
class SetupController extends Controller
{
    /**
     * Show the setup screen.
     */
    public function create(): Response
    {
        abort_if(User::query()->exists(), 404);

        return Inertia::render('auth/setup', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    /**
     * Create the super admin and sign them in. The person installing the app owns the address, so it starts verified.
     */
    public function store(Request $request, CreateNewUser $creator): RedirectResponse
    {
        abort_if(User::query()->exists(), 404);

        // The first account always gets the admin role (CreateNewUser).
        $user = $creator->create($request->only('name', 'email', 'password', 'password_confirmation'));
        $user->forceFill(['email_verified_at' => now()])->save();

        Auth::login($user);
        $request->session()->regenerate();

        return to_route('dashboard');
    }
}
