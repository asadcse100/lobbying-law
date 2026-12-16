<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Enquiry extends Model
{
    protected $fillable = [
        'reference', 'name', 'email', 'phone', 'organisation',
        'subject', 'message', 'status', 'country', 'service_category',
        'preferred_language', 'privacy_consent', 'source_path',
    ];
}
