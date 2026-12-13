<?php

use App\Models\User;
use App\Support\Vite;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Vite as ViteFacade;

// docs/adr/0001-private-app-bundle.md

beforeEach(function () {
    $this->fixture = Vite::privatePath('assets/pest-fixture.js');
    File::ensureDirectoryExists(dirname($this->fixture));
    File::put($this->fixture, 'export {};');
});

afterEach(function () {
    File::delete($this->fixture);
});

test('guests cannot download the private bundle', function () {
    $this->get('/_app/assets/pest-fixture.js')->assertRedirect(route('login'));
});

test('signed-in users get the private bundle as a cacheable module', function () {
    $this->actingAs(User::factory()->create())
        ->get('/_app/assets/pest-fixture.js')
        ->assertOk()
        ->assertHeader('Content-Type', 'text/javascript; charset=utf-8')
        ->assertHeader('Cache-Control', 'immutable, max-age=31536000, private');
});

test('the asset route never leaves the private build', function (string $path) {
    $this->actingAs(User::factory()->create())
        ->get('/_app/'.$path)
        ->assertNotFound();
})->with(['..%2F..%2F..%2F.env', '%2E%2E/%2E%2E/%2E%2E/.env', 'assets', 'missing.js']);

test('crossing login forces a reload into the private bundle', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('dashboard'), [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => Vite::PUBLIC_BUILD.':'.ViteFacade::manifestHash(Vite::PUBLIC_BUILD),
        ])
        ->assertStatus(409);
});

test('pages load the bundle that matches the session', function () {
    installed();

    // Read the built manifests even while `composer dev` is running.
    ViteFacade::useHotFile(storage_path('framework/testing-no-hot'));

    $this->get(route('home'))
        ->assertSee('/build/assets/', false)
        ->assertDontSee('/_app/', false);

    $this->actingAs(User::factory()->create())
        ->get(route('dashboard'))
        ->assertSee('/_app/assets/', false)
        ->assertDontSee('/build/assets/app-', false);
})->skip(fn () => ! is_file(public_path('build/manifest.json')), 'Run npm run build first.');

test('the public bundle holds only signed-out pages', function () {
    $pages = collect(json_decode(File::get(public_path('build/manifest.json')), true))
        ->keys()
        ->filter(fn (string $key) => str_starts_with($key, 'resources/js/pages/'))
        ->reject(fn (string $key) => $key === 'resources/js/pages/welcome.tsx'
            || str_starts_with($key, 'resources/js/pages/auth/'));

    expect($pages->all())->toBe([]);
})->skip(fn () => ! is_file(public_path('build/manifest.json')), 'Run npm run build first.');
