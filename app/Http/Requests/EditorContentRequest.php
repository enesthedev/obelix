<?php

namespace App\Http\Requests;

use App\Rules\TiptapDocument;
use App\Support\RichText\RichText;
use Illuminate\Foundation\Http\FormRequest;

/**
 * What the full-page editor sends: each field keyed by language (`title.en`, `body.tr`).
 * Extend it per model to authorize and to add rules, such as a unique slug:
 * `return [...parent::rules(), 'slug.*' => [...]];`.
 */
class EditorContentRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $locales = 'array:'.implode(',', RichText::locales());

        return [
            'title' => ['required', $locales],
            'title.*' => ['nullable', 'string', 'max:255'],
            'slug' => ['required', $locales],
            'slug.*' => ['nullable', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'meta_title' => ['required', $locales],
            'meta_title.*' => ['nullable', 'string', 'max:70'],
            'meta_description' => ['required', $locales],
            'meta_description.*' => ['nullable', 'string', 'max:160'],
            'body' => ['required', $locales],
            'body.*' => ['required', new TiptapDocument],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'slug.*.regex' => __('Use lowercase letters, numbers and hyphens.'),
        ];
    }
}
