<?php

namespace App\Http\Middleware;

use App\Enums\Locale;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Picks the request's language. A public page's URL decides its own language; elsewhere the user's saved choice,
 * then a guest's switcher choice, then the browser's language, then APP_LOCALE. Never redirects, so crawlers see
 * every URL as it is.
 */
class SetLocale
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $codes = array_column(Locale::cases(), 'value');
        $default = Locale::default()->value;

        $locale = Locale::tryFrom((string) ($request->route()?->defaults['locale'] ?? ''))
            ?? $request->user()->locale
            ?? Locale::tryFrom((string) $request->session()->get('locale'))
            ?? Locale::tryFrom((string) $request->getPreferredLanguage([$default, ...array_diff($codes, [$default])]))
            ?? Locale::default();

        app()->setLocale($locale->value);

        return $next($request);
    }
}
