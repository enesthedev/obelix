<?php

namespace App\Models\Concerns;

use App\Support\RichText\RichText;
use Illuminate\Support\Collection;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Spatie\Translatable\HasTranslations;

/**
 * Content written in the full-page editor: `title`, `slug`, `meta_title`, `meta_description`
 * and `body` (a Tiptap document), each one per language, with images uploaded into the body.
 *
 * The model implements HasMedia, lists those columns in `$translatable` and `#[Fillable]`,
 * and stores each one as a json column. See the rich-text-editor skill.
 *
 * @phpstan-require-implements HasMedia
 */
trait HasRichContent
{
    use HasTranslations;
    use InteractsWithMedia;

    /**
     * A model that needs more collections defines this method itself and calls registerEditorImages().
     */
    public function registerMediaCollections(): void
    {
        $this->registerEditorImages();
    }

    public function registerMediaConversions(?Media $media = null): void
    {
        $this->registerEditorImageConversions();
    }

    public function registerEditorImages(): void
    {
        $this->addMediaCollection(RichText::IMAGES);
    }

    /** A WebP copy at the same size, served in place of the upload once the queue has made it. */
    public function registerEditorImageConversions(): void
    {
        $this->addMediaConversion('webp')->performOnCollections(RichText::IMAGES)->format('webp');
    }

    /**
     * The body as HTML in one language (the current one by default), for showing inside `.rich-text`.
     */
    public function richHtml(?string $locale = null): string
    {
        $body = $this->getTranslation('body', $locale ?? app()->getLocale());

        return RichText::html($this->resolveImages(is_array($body) ? $body : RichText::EMPTY));
    }

    /**
     * What the full-page editor opens with: every language's fields, empty where a language
     * has nothing yet (no fallback, so a missing translation shows as missing).
     *
     * @return array<string, array{title: string, slug: string, meta_title: string, meta_description: string, body: array<string, mixed>}>
     */
    public function toEditor(): array
    {
        $content = [];

        foreach (RichText::locales() as $locale) {
            $body = $this->getTranslation('body', $locale, false);

            $content[$locale] = [
                'title' => (string) $this->getTranslation('title', $locale, false),
                'slug' => (string) $this->getTranslation('slug', $locale, false),
                'meta_title' => (string) $this->getTranslation('meta_title', $locale, false),
                'meta_description' => (string) $this->getTranslation('meta_description', $locale, false),
                'body' => $this->resolveImages(is_array($body) && $body !== [] ? $body : RichText::EMPTY),
            ];
        }

        return $content;
    }

    /**
     * A document with every image pointed at its file's current URL. An image that is not one
     * of this model's uploads is dropped, so the content only ever shows files the model owns.
     *
     * @param  array<string, mixed>  $document
     * @return array<string, mixed>
     */
    public function resolveImages(array $document): array
    {
        return $this->resolveImageNodes($document, $this->getMedia(RichText::IMAGES)->keyBy('uuid'));
    }

    /**
     * @param  array<mixed>  $node
     * @param  Collection<array-key, Media>  $images
     * @return array<string, mixed>
     */
    private function resolveImageNodes(array $node, Collection $images): array
    {
        if (! is_array($node['content'] ?? null)) {
            return $node;
        }

        $content = [];

        foreach ($node['content'] as $child) {
            if (! is_array($child)) {
                continue;
            }

            if (($child['type'] ?? null) === 'image') {
                $uuid = $child['attrs']['media'] ?? null;
                $media = is_string($uuid) ? $images->get($uuid) : null;

                if ($media === null) {
                    continue;
                }

                $child['attrs']['src'] = $media->getAvailableUrl(['webp']);
                $child['attrs']['width'] = $media->getCustomProperty('width');
                $child['attrs']['height'] = $media->getCustomProperty('height');
            }

            $content[] = $this->resolveImageNodes($child, $images);
        }

        $node['content'] = $content;

        return $node;
    }
}
