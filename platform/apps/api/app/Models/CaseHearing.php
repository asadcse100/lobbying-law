<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CaseHearing extends Model
{
    protected $fillable = [
        'mediation_case_id', 'created_by', 'title', 'starts_at', 'duration_minutes',
        'channel', 'venue_or_join_instructions', 'status', 'internal_notes', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'immutable_datetime',
            'completed_at' => 'immutable_datetime',
        ];
    }
}
