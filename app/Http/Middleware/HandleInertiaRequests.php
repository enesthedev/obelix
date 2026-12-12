<?php

namespace App\Http\Middleware;

use App\Enums\Locale;
use App\Support\GoogleAnalytics;
use App\Support\Vite;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite as ViteFacade;
use Inertia\Inertia;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        // Each side gets its own version, so crossing login or logout forces
        // a full reload that loads the other bundle.
        $build = Vite::buildFor($request);

        return $build.':'.ViteFacade::manifestHash($build);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
                'permissions' => $request->user()?->getAllPermissions()->pluck('name') ?? [],
            ],
            // Pages that exist only once an integration is connected; the nav hides the rest.
            'features' => [
                'analytics' => fn (): bool => (bool) $request->user() && GoogleAnalytics::configured(),
            ],
            'locale' => app()->getLocale(),
            'locales' => array_map(fn (Locale $locale): array => ['code' => $locale->value, 'label' => $locale->label()], Locale::cases()),
            // Sent once per language: the client keeps it until the language changes.
            'translations' => Inertia::once(fn (): array => $this->translations($request))->as('translations.'.app()->getLocale()),
            'alternates' => $this->alternates($request),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * This page's URL in every language, for a page registered with Route::localized; empty elsewhere. The
     * language switcher links to them and the root view turns them into hreflang links.
     *
     * @return array<string, string>
     */
    private function alternates(Request $request): array
    {
        $route = $request->route();
        $key = $route?->getAction('localized');

        if (! $route || ! is_string($key)) {
            return [];
        }

        $urls = [];
        $parameters = $route->originalParameters();

        foreach (Locale::cases() as $locale) {
            $uri = (string) Route::getRoutes()->getByName(($locale->isDefault() ? '' : $locale->value.'.').$key)?->uri();

            // Built from the URI, not route(): route() appends a route's defaults (Inertia's component) as a query.
            $urls[$locale->value] = URL::to(preg_replace_callback(
                '/\{(\w+)\??\}/',
                fn (array $match): string => (string) ($parameters[$match[1]] ?? ''),
                $uri,
            ) ?? '');
        }

        return $urls;
    }

    /**
     * The strings the frontend's t() reads. Signed-in strings are added only for a signed-in user, so the guest side
     * never ships them (ADR 0001).
     *
     * @return array<string, string>
     */
    private function translations(Request $request): array
    {
        $locale = app()->getLocale();
        $files = [lang_path($locale.'.json')];

        if ($request->user()) {
            $files[] = lang_path('dashboard/'.$locale.'.json');
        }

        return array_merge(...array_map(
            fn (string $file): array => is_file($file) ? (array) json_decode((string) file_get_contents($file), true) : [],
            $files,
        ));
    }
}
