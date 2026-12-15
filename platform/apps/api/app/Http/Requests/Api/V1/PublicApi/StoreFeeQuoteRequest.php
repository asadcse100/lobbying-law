<?php

namespace App\Http\Requests\Api\V1\PublicApi;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFeeQuoteRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'email' => ['required', 'email:rfc', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40'],
            'organisation' => ['nullable', 'string', 'max:190'],
            'dispute_type' => ['required', 'string', Rule::in(['bank_recovery', 'commercial', 'contractual', 'other'])],
            'claim_amount_range' => ['nullable', 'string', 'max:80'],
            'details' => ['nullable', 'string', 'max:3000'],
        ];
    }
}
