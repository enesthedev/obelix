<?php

namespace App\Support;

use Illuminate\Foundation\Vite as BaseVite;
use Illuminate\Http\Request;

/**
 * Reads the private bundle's manifest from outside public/.
 *
 * @see docs/adr/0001-private-app-bundle.md
 */
class Vite extends BaseVite
{
    public const PUBLIC_BUILD = 'build';

    public const PRIVATE_BUILD = '_app';

    /**
     * The build a request may load: signed-in users get the private one.
     */
    public static function buildFor(Request $request): string
    {
        return $request->user() ? self::PRIVATE_BUILD : self::PUBLIC_BUILD;
    }

    /**
     * Absolute directory of the private build.
     */
    public static function privatePath(string $path = ''): string
    {
        return storage_path('app/private/'.self::PRIVATE_BUILD.($path === '' ? '' : '/'.$path));
    }

    /**
     * @param  string  $buildDirectory
     */
    protected function manifestPath($buildDirectory): string
    {
        return $buildDirectory === self::PRIVATE_BUILD
            ? self::privatePath($this->manifestFilename)
            : parent::manifestPath($buildDirectory);
    }
}
