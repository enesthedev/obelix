<?php

use App\Enums\Permission;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\IntegrationsController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\PrivateAssetController;
use App\Support\Vite;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home')->translate();

Route::put('locale', LocaleController::class)->name('locale.update');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard')->translate();

    Route::get('analytics', AnalyticsController::class)
        ->middleware('can:'.Permission::ViewAnalytics->value)
        ->name('analytics')
        ->translate();

    Route::middleware('can:'.Permission::ManageIntegrations->value)->group(function () {
        Route::get('integrations', [IntegrationsController::class, 'edit'])->name('integrations.edit')->translate();
        Route::put('integrations', [IntegrationsController::class, 'update'])->name('integrations.update');
        Route::delete('integrations', [IntegrationsController::class, 'destroy'])->name('integrations.destroy');
    });
});

Route::get(Vite::PRIVATE_BUILD.'/{path}', PrivateAssetController::class)
    ->where('path', '.*')
    ->middleware('auth')
    ->name('private-asset');

require __DIR__.'/settings.php';
