<?php

use App\Enums\Permission;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PrivateAssetController;
use App\Support\Vite;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('analytics', AnalyticsController::class)
        ->middleware('can:'.Permission::ViewAnalytics->value)
        ->name('analytics');
});

Route::get(Vite::PRIVATE_BUILD.'/{path}', PrivateAssetController::class)
    ->where('path', '.*')
    ->middleware('auth')
    ->name('private-asset');

require __DIR__.'/settings.php';
