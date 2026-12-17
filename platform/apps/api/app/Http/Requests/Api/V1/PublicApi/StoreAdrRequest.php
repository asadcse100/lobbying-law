<?php

namespace App\Http\Requests\Api\V1\PublicApi;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAdrRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'applicant_type' => ['required', 'string', Rule::in(['bank', 'finance_company', 'borrower', 'authorised_representative', 'other'])],
            'organisation' => ['nullable', 'string', 'max:190'],
            'applicant_name' => ['required', 'string', 'min:2', 'max:160'],
            'email' => ['required', 'email:rfc', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40'],
            'counterparty_name' => ['nullable', 'string', 'max:190'],
            'dispute_category' => ['required', 'string', Rule::in(['defaulted_loan', 'other'])],
            'claim_amount_band' => ['nullable', 'string', 'max:80'],
            'summary' => ['required', 'string', 'min:30', 'max:3000'],
            'consent_to_contact' => ['required', 'accepted'],
            'email_updates_consent' => ['sometimes', 'boolean'],
            'sms_updates_consent' => ['sometimes', 'boolean'],
        ];
    }
}
