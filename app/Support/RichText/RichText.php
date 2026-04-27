<?php

namespace App\Support\RichText;

use App\Enums\Locale;
use Tiptap\Editor;
use Tiptap\Extensions\StarterKit;
use Tiptap\Marks\Link;

/**
 * The server side of the rich text editor: what a Tiptap document may hold and how it renders.
 * NOTE: keep in step with resources/js/components/editor/extensions.ts; a node the editor makes
 * but this class does not know is dropped from the HTML.
 */
final class RichText
{
    /** The media collection editor images upload into. */
    public const string IMAGES = 'editor-images';

    /** @var array{type: string, content: list<array{type: string}>} */
    public const array EMPTY = ['type' => 'doc', 'content' => [['type' => 'paragraph']]];

    /** The fields the full-page editor writes, each one per language. */
    public const array FIELDS = ['title', 'slug', 'meta_title', 'meta_description', 'body'];

    /**
     * A document as HTML. Only the editor's schema renders: unknown nodes and raw HTML in
     * text never reach the page, and unsafe link protocols (javascript: and the like) are dropped.
     *
     * @param  array<string, mixed>  $document
     */
    public static function html(array $document): string
    {
        return (new Editor([
            'extensions' => [
                new StarterKit([
                    // The editor's Heading 1–3: the page title stays the page's one h1.
                    'heading' => ['levels' => [2, 3, 4]],
                    'code' => false,
                    'codeBlock' => false,
                ]),
                new Link,
                new RichImage,
            ],
        ]))->setContent($document)->getHTML();
    }

    /**
     * The language codes content is written in.
     *
     * @return list<string>
     */
    public static function locales(): array
    {
        return array_map(fn (Locale $locale): string => $locale->value, Locale::cases());
    }
}
