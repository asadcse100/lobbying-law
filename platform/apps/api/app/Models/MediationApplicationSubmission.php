<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MediationApplicationSubmission extends Model
{
    protected $fillable = [
        'reference',
        'application_type',
        'original_filename',
        'storage_path',
        'mime_type',
        'size_bytes',
        'sha256',
        'scan_status',
        'scanned_at',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
            'scanned_at' => 'immutable_datetime',
        ];
    }
}
