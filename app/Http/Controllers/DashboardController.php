<?php

namespace App\Http\Controllers;

use App\Enums\Permission;
use App\Support\GoogleAnalytics;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $showsAnalytics = $request->user()->can(Permission::ViewAnalytics) && GoogleAnalytics::configured();

        return Inertia::render('dashboard', [
            // The same cached 28-day report the Analytics page opens with, so both share one GA round.
            'analytics' => $showsAnalytics
                ? Inertia::defer(fn (): array => GoogleAnalytics::report(...GoogleAnalytics::lastDays(28)), 'analytics')
                : null,
        ]);
    }
}
