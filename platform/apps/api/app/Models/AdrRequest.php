<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdrRequest extends Model
{
    protected $fillable = [
        'reference', 'applicant_type', 'organisation', 'applicant_name',
        'email', 'phone', 'counterparty_name', 'dispute_category',
        'claim_amount_band', 'summary', 'consent_to_contact_at', 'status',
    ];

    protected function casts(): array
    {
        return [
            'consent_to_contact_at' => 'immutable_datetime',
        ];
    }
}
