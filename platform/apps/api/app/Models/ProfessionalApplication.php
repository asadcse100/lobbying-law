<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProfessionalApplication extends Model
{
    protected $fillable = [
        'reference', 'application_type', 'name', 'organisation', 'email', 'phone',
        'professional_title', 'years_experience', 'expertise', 'message',
        'consent_at', 'status', 'reviewed_by', 'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'consent_at' => 'immutable_datetime',
            'reviewed_at' => 'immutable_datetime',
            'years_experience' => 'integer',
        ];
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
