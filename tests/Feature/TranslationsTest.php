<?php

use Illuminate\Support\Facades\File;

/**
 * Every English key the app passes to t(), choice() or __() has a Turkish entry, so a new string can't ship untranslated.
 * Dotted keys (validation.required) are Laravel's PHP group files and are skipped.
 */
test('every string has a Turkish translation', function () {
    $turkish = [
        ...json_decode(File::get(lang_path('tr.json')), true),
        ...json_decode(File::get(lang_path('dashboard/tr.json')), true),
    ];

    $files = collect([...File::allFiles(resource_path('js')), ...File::allFiles(app_path())])
        ->filter(fn (SplFileInfo $file): bool => in_array($file->getExtension(), ['ts', 'tsx', 'php'], true))
        ->reject(fn (SplFileInfo $file): bool => str_contains($file->getPathname(), '/components/ui/') || str_ends_with($file->getPathname(), 'lib/i18n.ts'));

    $missing = $files->flatMap(function (SplFileInfo $file): array {
        preg_match_all('/(?<![\w.])(?:t|choice|__)\(\s*([\'"])((?:\\\\.|(?!\1).)*)\1/s', File::get($file->getPathname()), $matches);

        return array_map(fn (string $key): string => stripslashes($key), $matches[2]);
    })
        ->unique()
        ->reject(fn (string $key): bool => (bool) preg_match('/^[\w-]+(\.[\w-]+)+$/', $key))
        ->reject(fn (string $key): bool => array_key_exists($key, $turkish))
        ->values()
        ->all();

    expect($missing)->toBe([]);
});
