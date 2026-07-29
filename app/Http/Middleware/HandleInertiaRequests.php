<?php

namespace App\Http\Middleware;

use App\Support\GoogleAnalytics;
use App\Support\Vite;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite as ViteFacade;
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
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
