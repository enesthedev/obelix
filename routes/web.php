<?php

use App\Enums\Permission;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\IntegrationsController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\PrivateAssetController;
use App\Http\Controllers\RolesController;
use App\Http\Controllers\SetupController;
use App\Http\Controllers\UsersController;
use App\Support\Vite;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home')->translate();

Route::put('locale', LocaleController::class)->name('locale.update');

Route::middleware('guest')->group(function () {
    Route::get('setup', [SetupController::class, 'create'])->name('setup.create')->translate();
    Route::post('setup', [SetupController::class, 'store'])->middleware('throttle:6,1')->name('setup.store');
});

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

    Route::middleware('can:'.Permission::ManageUsers->value)->group(function () {
        Route::get('users', [UsersController::class, 'index'])->name('users.index')->translate();
        Route::post('users', [UsersController::class, 'store'])->name('users.store');
        Route::put('users/{user}', [UsersController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [UsersController::class, 'destroy'])->name('users.destroy');

        Route::get('users/roles', [RolesController::class, 'index'])->name('roles.index')->translate();
        Route::post('users/roles', [RolesController::class, 'store'])->name('roles.store');
        Route::put('users/roles/{role}', [RolesController::class, 'update'])->name('roles.update');
        Route::delete('users/roles/{role}', [RolesController::class, 'destroy'])->name('roles.destroy');
    });
});

Route::get(Vite::PRIVATE_BUILD.'/{path}', PrivateAssetController::class)
    ->where('path', '.*')
    ->middleware('auth')
    ->name('private-asset');

require __DIR__.'/settings.php';
