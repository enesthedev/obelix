<?php

namespace App\Http\Controllers;

use App\Support\GoogleAnalytics;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Google Analytics figures, read only. A block GA has to be asked for is deferred, so the page paints first; a cached
 * one comes with the page.
 */
class AnalyticsController extends Controller
{
    public function __invoke(Request $request): Response
    {
        abort_unless(GoogleAnalytics::configured(), 404);

        // A custom range starts no earlier than GA4's first day, ends today at the latest and spans a year at most.
        $query = $request->validate([
            'range' => ['nullable', 'in:'.implode(',', array_keys(GoogleAnalytics::PRESETS))],
            'from' => ['nullable', 'required_with:to', 'date_format:Y-m-d', 'after_or_equal:'.GoogleAnalytics::EARLIEST, 'before_or_equal:to'],
            'to' => ['nullable', 'required_with:from', 'date_format:Y-m-d', 'before_or_equal:today'],
        ]);

        if (isset($query['from'], $query['to'])) {
            $from = CarbonImmutable::parse($query['from']);
            $to = CarbonImmutable::parse($query['to']);
            $preset = null;

            if ($from->diffInDays($to) >= 366) {
                throw ValidationException::withMessages(['from' => __('Pick a range of a year or less.')]);
            }
        } else {
            $preset = $query['range'] ?? '28d';
            [$from, $to] = GoogleAnalytics::lastDays(GoogleAnalytics::PRESETS[$preset]);
        }

        return Inertia::render('analytics', [
            'range' => [
                'preset' => $preset,
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
                'presets' => GoogleAnalytics::PRESETS,
                'earliest' => GoogleAnalytics::EARLIEST,
            ],
            // Cached blocks go out with the page; only a GA call is deferred behind a skeleton.
            'report' => GoogleAnalytics::cachedReport($from, $to)
                ?? Inertia::defer(fn (): array => GoogleAnalytics::report($from, $to)),
            'realtime' => GoogleAnalytics::cachedRealtime()
                ?? Inertia::defer(fn (): array => GoogleAnalytics::realtime(), 'realtime'),
        ]);
    }
}
