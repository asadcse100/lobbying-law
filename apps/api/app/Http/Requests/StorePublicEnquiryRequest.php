<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePublicEnquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('email') && is_string($this->input('email'))) {
            $this->merge(['email' => mb_strtolower(trim($this->input('email')))]);
        }

        foreach (['name', 'organization', 'country', 'service_category', 'message'] as $field) {
            if ($this->has($field) && is_string($this->input($field))) {
                $this->merge([$field => trim($this->input($field))]);
            }
        }
    }

    public function rules(): array
    {
        // A filled honeypot is allowed through validation so the controller can
        // return a generic acknowledgement without creating a CRM record.
        if ($this->filled('website')) {
            return ['website' => ['nullable', 'string', 'max:500']];
        }

        return [
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'email' => ['required', 'string', 'email:rfc', 'max:254'],
            'phone' => ['nullable', 'string', 'max:40'],
            'organization' => ['nullable', 'string', 'max:180'],
            'country' => ['nullable', 'string', 'max:100'],
            'service_category' => [
                'required',
                'string',
                Rule::in([
                    'government_relations',
                    'legal_advisory',
                    'adr_dispute_resolution',
                    'corporate_restructuring',
                    'investment_trade',
                    'procurement_regulatory',
                    'other',
                ]),
            ],
            'message' => ['required', 'string', 'min:15', 'max:3000'],
            'preferred_language' => ['required', Rule::in(['en', 'bn'])],
            'privacy_consent' => ['required', 'accepted'],
            'source_path' => ['nullable', 'string', 'max:500'],
            'website' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'privacy_consent.accepted' => 'Please accept the privacy notice before submitting.',
            'service_category.in' => 'Please select a valid service category.',
        ];
    }
}
