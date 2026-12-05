<?php

namespace App\Http\Controllers;

use App\Support\Vite;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Serves the private bundle to signed-in users only.
 *
 * @see docs/adr/0001-private-app-bundle.md
 */
class PrivateAssetController
{
    private const MIME_TYPES = [
        'js' => 'text/javascript',
        'css' => 'text/css',
        'map' => 'application/json',
        'json' => 'application/json',
        'svg' => 'image/svg+xml',
        'woff2' => 'font/woff2',
    ];

    public function __invoke(string $path): BinaryFileResponse
    {
        $root = realpath(Vite::privatePath());
        $file = $root ? realpath($root.'/'.$path) : false;

        abort_unless(
            $file && str_starts_with($file, $root.DIRECTORY_SEPARATOR) && is_file($file),
            404,
        );

        $type = self::MIME_TYPES[pathinfo($file, PATHINFO_EXTENSION)] ?? null;

        // BinaryFileResponse marks files public by default; a shared cache must never keep these.
        return response()->file($file, $type ? ['Content-Type' => $type] : [])
            ->setPrivate()
            ->setMaxAge(31536000)
            ->setImmutable();
    }
}
