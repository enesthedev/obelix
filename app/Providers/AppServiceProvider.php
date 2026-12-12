<?php

namespace App\Providers;

use App\Enums\Locale;
use App\Settings\AnalyticsSettings;
use App\Support\GoogleAnalytics;
use App\Support\Vite;
use Carbon\CarbonImmutable;
use Closure;
use Google\Analytics\Data\V1beta\Client\BetaAnalyticsDataClient;
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Foundation\Vite as BaseVite;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Lang;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Spatie\Analytics\Analytics;
use Spatie\Analytics\AnalyticsClient;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(BaseVite::class, Vite::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureAnalytics();
        $this->configureLocalizedRoutes();

        // Signed-in pages' strings live apart, so the guest side never ships them (ADR 0001).
        Lang::addJsonPath(lang_path('dashboard'));
    }

    /**
     * Point spatie/laravel-analytics at the connection saved on the Integrations page. Bound here, after the
     * package's own bindings, and resolved only when a report runs.
     */
    protected function configureAnalytics(): void
    {
        $this->app->bind(AnalyticsClient::class, function (): AnalyticsClient {
            $settings = $this->app->make(AnalyticsSettings::class);
            // gax wants the whole client config, so the vendor's defaults get a per-call timeout (recheck on a
            // google/analytics-data upgrade).
            $clientConfig = json_decode((string) file_get_contents(base_path('vendor/google/analytics-data/src/V1beta/resources/beta_analytics_data_client_config.json')), true);

            foreach (['RunReport', 'RunRealtimeReport'] as $method) {
                $clientConfig['interfaces']['google.analytics.data.v1beta.BetaAnalyticsData']['methods'][$method]['timeout_millis'] = GoogleAnalytics::CALL_TIMEOUT_MS;
            }

            return (new AnalyticsClient(new BetaAnalyticsDataClient([
                'credentials' => [
                    'type' => 'service_account',
                    'client_email' => $settings->client_email,
                    'private_key' => $settings->private_key,
                ],
                'transport' => 'rest',
                'clientConfig' => $clientConfig,
            ]), $this->app->make(Repository::class)))->setCacheLifeTimeInMinutes(0);
        });

        $this->app->singleton('laravel-analytics', fn (): Analytics => new Analytics(
            $this->app->make(AnalyticsClient::class),
            (string) $this->app->make(AnalyticsSettings::class)->property_id,
        ));
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Route::localized('about', fn (string $uri) => Route::inertia($uri, 'about')) registers one real route per
     * language: /about named "about" for the default, /tr/hakkimizda named "tr.about" for Turkish. Slugs come from
     * lang/{locale}/routes.php. Each route carries its language, which SetLocale applies and the page's hreflang
     * links list (docs/adr/0004-every-string-is-translatable.md).
     */
    private function configureLocalizedRoutes(): void
    {
        Route::macro('localized', function (string $key, Closure $register): void {
            foreach (Locale::cases() as $locale) {
                $prefix = $locale->isDefault() ? '' : $locale->value;
                $slug = (string) trans('routes.'.$key, [], $locale->value);

                /** @var \Illuminate\Routing\Route $route */
                $route = $register(trim($prefix.'/'.$slug, '/') ?: '/', $locale);

                $route->name(($prefix ? $prefix.'.' : '').$key)
                    ->setAction([...$route->getAction(), 'locale' => $locale->value, 'localized' => $key]);
            }
        });
    }
}
