<?php

namespace App\Support;

use App\Settings\AnalyticsSettings;
use Carbon\CarbonImmutable;
use Closure;
use Google\Analytics\Data\V1beta\MinuteRange;
use Google\ApiCore\ApiException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Spatie\Analytics\Facades\Analytics;
use Spatie\Analytics\OrderBy;
use Spatie\Analytics\Period;
use Throwable;
use UnexpectedValueException;

/**
 * Read-only GA4 reports for the Analytics page and the dashboard. Only aggregated rows leave this class; the key
 * never does.
 *
 * @phpstan-type Block array{status: 'ok'|'not-configured'|'quota'|'error', data: array<mixed>|null, fetchedAt: string|null}
 */
final class GoogleAnalytics
{
    public const int TTL = 15 * 60;

    public const int REALTIME_TTL = 60;

    /** One GA call's limit. A cold property's first report can take several seconds, so 4 s was too tight. */
    public const int CALL_TIMEOUT_MS = 10000;

    /** The range presets in days, today included. */
    public const array PRESETS = ['7d' => 7, '28d' => 28, '90d' => 90];

    /** GA4 holds no data before this day. */
    public const string EARLIEST = '2015-08-14';

    /** Each breakdown: its dimensions, its metrics, and the metric that ranks the top 10. */
    private const array BREAKDOWNS = [
        'channels' => [['sessionDefaultChannelGroup'], ['sessions', 'totalUsers', 'keyEvents'], 'sessions'],
        'sources' => [['sessionSourceMedium'], ['sessions', 'totalUsers', 'keyEvents'], 'sessions'],
        'pages' => [['pagePath', 'pageTitle'], ['screenPageViews', 'activeUsers', 'userEngagementDuration'], 'screenPageViews'],
        'landingPages' => [['landingPage'], ['sessions', 'engagementRate', 'keyEvents'], 'sessions'],
        'countries' => [['country'], ['activeUsers', 'sessions'], 'activeUsers'],
        'cities' => [['city', 'country'], ['activeUsers', 'sessions'], 'activeUsers'],
        'devices' => [['deviceCategory'], ['activeUsers', 'sessions'], 'activeUsers'],
        'browsers' => [['browser'], ['activeUsers', 'sessions'], 'activeUsers'],
        'keyEvents' => [['eventName'], ['keyEvents'], 'keyEvents'],
    ];

    private const array TOTALS = ['totalUsers', 'newUsers', 'sessions', 'engagementRate', 'userEngagementDuration', 'activeUsers', 'keyEvents'];

    public static function configured(): bool
    {
        return app(AnalyticsSettings::class)->configured();
    }

    /**
     * The last N days, today included.
     *
     * @return array{CarbonImmutable, CarbonImmutable}
     */
    public static function lastDays(int $days): array
    {
        $today = CarbonImmutable::today();

        return [$today->subDays($days - 1), $today];
    }

    /**
     * Totals, the previous period's totals, a daily trend and the top-10 breakdowns for a range.
     *
     * @return Block
     */
    public static function report(CarbonImmutable $from, CarbonImmutable $to): array
    {
        return self::cached("report:{$from->toDateString()}:{$to->toDateString()}", self::TTL, fn (): array => self::fetchReport($from, $to));
    }

    /**
     * The report if it is already cached, without calling GA: the page can then send it with the first response
     * instead of deferring it, so a cached report never flashes a skeleton.
     *
     * @return Block|null
     */
    public static function cachedReport(CarbonImmutable $from, CarbonImmutable $to): ?array
    {
        return self::peek("report:{$from->toDateString()}:{$to->toDateString()}");
    }

    /**
     * The realtime block if it is already cached, without calling GA.
     *
     * @return Block|null
     */
    public static function cachedRealtime(): ?array
    {
        return self::peek('realtime');
    }

    /**
     * Active users in the last 30 minutes, the total and the top 10 countries.
     *
     * @return Block
     */
    public static function realtime(): array
    {
        return self::cached('realtime', self::REALTIME_TTL, function (): array {
            // The package's Period::toMinuteRange() reads the end's minute of the hour as "minutes ago", so the last
            // 30 minutes are stated outright.
            $lastHalfHour = new class(now()->subMinutes(29), now()) extends Period
            {
                public function toMinuteRange(): MinuteRange
                {
                    return (new MinuteRange)->setStartMinutesAgo(29)->setEndMinutesAgo(0);
                }
            };
            // A visitor is in one country, so the sum over countries is the total.
            $countries = self::rows(Analytics::getRealtime($lastHalfHour, ['activeUsers'], ['country'], 250), ['activeUsers']);

            return ['activeUsers' => array_sum(array_column($countries, 'activeUsers')), 'countries' => array_slice($countries, 0, 10)];
        });
    }

    /**
     * A cache hit as a block, or null when the entry is missing or unreadable.
     *
     * @return Block|null
     */
    private static function peek(string $key): ?array
    {
        if (! self::configured()) {
            return null;
        }

        $hit = Cache::get(self::cacheKey($key));

        return is_array($hit) && is_array($hit['data'] ?? null) && is_string($hit['fetchedAt'] ?? null)
            ? ['status' => 'ok', 'data' => $hit['data'], 'fetchedAt' => $hit['fetchedAt']]
            : null;
    }

    /** Keyed by property, so connecting another one never shows the old figures. */
    private static function cacheKey(string $key): string
    {
        return 'ga:'.app(AnalyticsSettings::class)->property_id.':'.$key;
    }

    /**
     * A cache hit, or one GA round under a lock so a burst of reloads makes one call. Failures are never cached.
     *
     * @param  Closure(): array<mixed>  $fetch
     * @return Block
     */
    private static function cached(string $key, int $ttl, Closure $fetch): array
    {
        if (! self::configured()) {
            return ['status' => 'not-configured', 'data' => null, 'fetchedAt' => null];
        }

        $key = self::cacheKey($key);

        try {
            $hit = Cache::get($key) ?? Cache::lock("{$key}:lock", 30)->block(20, fn () => Cache::remember(
                $key,
                $ttl,
                fn (): array => ['data' => $fetch(), 'fetchedAt' => now()->toIso8601String()],
            ));

            if (! is_array($hit) || ! is_array($hit['data'] ?? null) || ! is_string($hit['fetchedAt'] ?? null)) {
                throw new UnexpectedValueException("Unreadable analytics cache entry {$key}.");
            }

            return ['status' => 'ok', 'data' => $hit['data'], 'fetchedAt' => $hit['fetchedAt']];
        } catch (ApiException $e) {
            // Google's status and message only; never the request, which carries the token.
            Log::warning('Google Analytics request failed.', ['status' => $e->getStatus(), 'message' => $e->getBasicMessage()]);

            return ['status' => $e->getStatus() === 'RESOURCE_EXHAUSTED' ? 'quota' : 'error', 'data' => null, 'fetchedAt' => null];
        } catch (Throwable $e) {
            // A bad key, a timeout or a bug: reported, and the page says it is unavailable instead of failing.
            report($e);

            return ['status' => 'error', 'data' => null, 'fetchedAt' => null];
        }
    }

    /** @return array<string, mixed> */
    private static function fetchReport(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $period = Period::create($from, $to);
        $days = (int) $from->diffInDays($to) + 1;
        $previous = Period::create($from->subDays($days), $from->subDay());

        $trend = collect(self::rows(Analytics::get($period, ['activeUsers', 'sessions'], ['date'], 400), ['activeUsers', 'sessions']))
            ->keyBy(fn (array $row): string => $row['date']->format('Y-m-d'));

        // ponytail: one call per breakdown, about 12 a round; batchRunReports (5 a batch) if latency or quota matters.
        return [
            'totals' => self::totals($period),
            'previousTotals' => self::totals($previous),
            // Every day of the range; a day GA has no row for is zero.
            'trend' => collect(range(0, $days - 1))->map(function (int $i) use ($from, $trend): array {
                $date = $from->addDays($i)->toDateString();

                return ['date' => $date, 'users' => $trend[$date]['activeUsers'] ?? 0, 'sessions' => $trend[$date]['sessions'] ?? 0];
            })->all(),
            ...collect(self::BREAKDOWNS)->map(fn (array $breakdown): array => self::breakdown($period, ...$breakdown))->all(),
        ];
    }

    /**
     * @param  list<string>  $dimensions
     * @param  list<string>  $metrics
     * @return list<array<mixed>>
     */
    private static function breakdown(Period $period, array $dimensions, array $metrics, string $rankBy): array
    {
        $rows = self::rows(Analytics::get($period, $metrics, $dimensions, 10, [OrderBy::metric($rankBy, true)]), $metrics);

        return array_values(array_filter($rows, fn (array $row): bool => $row[$rankBy] > 0));
    }

    /** @return array<string, int|float> */
    private static function totals(Period $period): array
    {
        $row = self::rows(Analytics::get($period, self::TOTALS), self::TOTALS)[0] ?? [];

        return collect(self::TOTALS)->mapWithKeys(fn (string $metric): array => [$metric => $row[$metric] ?? 0])->all();
    }

    /**
     * The package casts only some metrics; every requested metric becomes a number, dimensions stay strings.
     *
     * @param  Collection<int, array<mixed>>  $rows
     * @param  list<string>  $metrics
     * @return array<int, array<mixed>>
     */
    private static function rows(Collection $rows, array $metrics): array
    {
        return $rows->map(function (array $row) use ($metrics): array {
            foreach ($metrics as $metric) {
                if (is_string($row[$metric] ?? null) && is_numeric($row[$metric])) {
                    $row[$metric] += 0;
                }
            }

            return $row;
        })->all();
    }
}
