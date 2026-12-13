<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * While the install has no accounts, every page leads to the setup screen.
 */
class RedirectToSetup
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->isMethod('GET') || $request->routeIs('setup.*') || User::query()->exists()) {
            return $next($request);
        }

        return to_route('setup.create');
    }
}
