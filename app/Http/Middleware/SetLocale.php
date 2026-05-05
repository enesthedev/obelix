<?php

namespace App\Http\Middleware;

use App\Enums\Locale;
use Closure;
use Enes\TranslatedRoutes\Facades\TranslatedRoutes;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Symfony\Component\HttpFoundation\Response;

/**
 * Picks the request's language. A translated route's URL decides its language (a signed-in page first moves to the
 * user's saved language); elsewhere the user's saved choice,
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

        $fromUrl = Locale::tryFrom((string) $request->route()?->getAction('locale'));

        // A guest who opens a page in a language keeps it on the pages without one in the URL (login, register).
        if ($fromUrl && ! $request->user()) {
            $request->session()->put('locale', $fromUrl->value);
        }

        $locale = $fromUrl
            ?? $request->user()->locale
            ?? Locale::tryFrom((string) $request->session()->get('locale'))
            ?? Locale::tryFrom((string) $request->getPreferredLanguage([$default, ...array_diff($codes, [$default])]))
            ?? Locale::default();

        // Signed-in pages follow the user's saved language: another language's URL leads to theirs.
        $saved = $request->user()?->locale;

        if ($fromUrl && $saved && $saved !== $fromUrl && $request->isMethod('GET')
            && in_array('auth', $request->route()?->gatherMiddleware() ?? [], true)) {
            $target = TranslatedRoutes::alternates()[$saved->value] ?? null;

            if ($target) {
                $query = $request->getQueryString();

                return redirect($query ? $target.'?'.$query : $target);
            }
        }

        app()->setLocale($locale->value);
        Date::setLocale($locale->value);

        return $next($request);
    }
}
