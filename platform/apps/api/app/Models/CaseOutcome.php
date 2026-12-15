<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CaseOutcome extends Model
{
    protected $fillable = [
        'mediation_case_id', 'recorded_by', 'outcome_type',
        'outcome_summary', 'agreement_reference', 'closed_at',
    ];

    protected function casts(): array
    {
        return ['closed_at' => 'immutable_datetime'];
    }

    public function mediationCase(): BelongsTo
    {
        return $this->belongsTo(MediationCase::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
