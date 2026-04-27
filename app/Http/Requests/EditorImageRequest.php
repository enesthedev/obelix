<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * An image uploaded from the editor. Access is the route's job (its `can:` middleware).
 */
class EditorImageRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'image.required' => __('Choose an image to upload.'),
            'image.image' => __('The file must be an image.'),
            'image.mimes' => __('Use a JPG, PNG or WebP image.'),
            'image.max' => __('The image must be 4 MB or smaller.'),
        ];
    }
}
