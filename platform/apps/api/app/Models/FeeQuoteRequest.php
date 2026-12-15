<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FeeQuoteRequest extends Model
{
    protected $fillable = [
        'reference', 'name', 'email', 'phone', 'organisation',
        'dispute_type', 'claim_amount_range', 'details', 'status',
    ];
}
