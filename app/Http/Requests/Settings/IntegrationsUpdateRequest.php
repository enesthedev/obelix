<?php

namespace App\Http\Requests\Settings;

use App\Enums\Permission;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class IntegrationsUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->can(Permission::ManageIntegrations);
    }

    /**
     * A blank private key keeps the saved one.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'property_id' => ['required', 'digits_between:6,20'],
            'client_email' => ['required', 'email', 'max:255'],
            'private_key' => ['nullable', 'string', 'max:5000', 'regex:/-----BEGIN PRIVATE KEY-----/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'private_key.regex' => __('Paste the private_key value from the service account JSON, BEGIN and END lines included.'),
        ];
    }
}
