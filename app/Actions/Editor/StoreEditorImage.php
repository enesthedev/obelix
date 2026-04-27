<?php

namespace App\Actions\Editor;

use App\Support\RichText\RichImage;
use App\Support\RichText\RichText;
use Illuminate\Http\UploadedFile;
use Spatie\MediaLibrary\HasMedia;

/**
 * Stores an image dropped, pasted or picked in the editor on the model it belongs to.
 * The editor keeps the returned `media` uuid in the document; `src` shows it straight away.
 */
class StoreEditorImage
{
    /**
     * @return array{media: string, src: string}
     */
    public function handle(HasMedia $model, UploadedFile $image): array
    {
        $media = $model->addMedia($image)
            ->withCustomProperties(RichImage::size((string) $image->get()))
            ->toMediaCollection(RichText::IMAGES);

        return ['media' => $media->uuid, 'src' => $media->getUrl()];
    }
}
