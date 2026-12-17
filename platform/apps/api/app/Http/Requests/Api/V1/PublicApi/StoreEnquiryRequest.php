<?php

namespace App\Http\Requests\Api\V1\PublicApi;

use Illuminate\Foundation\Http\FormRequest;

class StoreEnquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'email' => ['required', 'email:rfc', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40'],
            'organisation' => ['nullable', 'string', 'max:190'],
            'country' => ['nullable', 'string', 'max:100'],
            'service_category' => [
                'required',
                'in:government_relations,legal_advisory,adr_dispute_resolution,corporate_restructuring,investment_trade,procurement_regulatory,other',
            ],
            'preferred_language' => ['required', 'in:en,bn'],
            'privacy_consent' => ['required', 'accepted'],
            'email_updates_consent' => ['sometimes', 'boolean'],
            'sms_updates_consent' => ['sometimes', 'boolean'],
            'source_path' => ['nullable', 'string', 'max:255'],
            'website' => ['nullable', 'string', 'max:0'],
            'subject' => ['nullable', 'string', 'max:190'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ];
    }
}
