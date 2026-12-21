<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OnlineMediationApplication extends Model
{
    protected $fillable = [
        'reference',
        'applicant_type',
        'applicant_name',
        'organisation',
        'email',
        'phone',
        'counterparty_name',
        'dispute_category',
        'claim_amount_band',
        'summary',
        'party_count',
        'language',
        'application_data',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'party_count' => 'integer',
            'application_data' => 'array',
        ];
    }
}
