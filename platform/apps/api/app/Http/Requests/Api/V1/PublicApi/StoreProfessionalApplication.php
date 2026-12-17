<?php

namespace App\Http\Requests\Api\V1\PublicApi;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProfessionalApplication extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'application_type' => ['required', 'string', Rule::in(['partner', 'mediator', 'advisor', 'ma_capital_advisor'])],
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'organisation' => ['nullable', 'string', 'max:190'],
            'email' => ['required', 'email:rfc', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40'],
            'professional_title' => ['nullable', 'string', 'max:190'],
            'years_experience' => ['nullable', 'integer', 'min:0', 'max:70'],
            'expertise' => ['nullable', 'string', 'max:1200'],
            'message' => ['required', 'string', 'min:30', 'max:5000'],
            'consent_to_contact' => ['required', 'accepted'],
            'email_updates_consent' => ['sometimes', 'boolean'],
            'sms_updates_consent' => ['sometimes', 'boolean'],
            'website' => ['nullable', 'string', 'max:160'],
        ];
    }
}
