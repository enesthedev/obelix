<?php

namespace App\Support\RichText;

use Tiptap\Nodes\Image;

/**
 * An editor image with its layout: `left` or `right` floats it there with the text running
 * beside it; anything else is full width and renders no attribute.
 * NOTE: keep in step with RichImage in resources/js/components/editor/extensions.ts.
 */
class RichImage extends Image
{
    private const array LAYOUTS = ['left', 'right'];

    /**
     * An image's width and height, stored on upload so the page reserves its box, or none when unreadable.
     *
     * @return array{width: int, height: int}|array{}
     */
    public static function size(string $bytes): array
    {
        [$width, $height] = getimagesizefromstring($bytes) ?: [null, null];

        return $width === null ? [] : ['width' => $width, 'height' => $height];
    }

    /**
     * Content images load lazily and decode off the main thread.
     *
     * @return array<string, mixed>
     */
    public function addOptions(): array
    {
        return ['HTMLAttributes' => ['loading' => 'lazy', 'decoding' => 'async']];
    }

    /**
     * @return array<string, mixed>
     */
    public function addAttributes(): array
    {
        return [
            ...parent::addAttributes(),
            'layout' => [
                'renderHTML' => fn ($attributes) => in_array($attributes->layout ?? null, self::LAYOUTS, true)
                    ? ['data-layout' => $attributes->layout]
                    : null,
            ],
        ];
    }
}
