<?php

namespace App\Http\Controllers;

use App\Enums\Locale;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LocaleController extends Controller
{
    /**
     * Save the language choice: on the account when signed in, in the session for a guest.
     */
    public function __invoke(Request $request): RedirectResponse
    {
        $locale = Locale::from($request->validate([
            'locale' => ['required', Rule::enum(Locale::class)],
        ])['locale']);

        if ($user = $request->user()) {
            $user->update(['locale' => $locale]);
        } else {
            $request->session()->put('locale', $locale->value);
        }

        return back();
    }
}
