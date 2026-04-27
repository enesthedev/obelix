<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * A Tiptap document: an array (or its JSON) whose root is `doc`.
 */
class TiptapDocument implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (is_string($value)) {
            $value = json_decode($value, true);
        }

        if (! is_array($value) || ($value['type'] ?? null) !== 'doc') {
            $fail(__('The :attribute must be an editor document.'));
        }
    }
}
