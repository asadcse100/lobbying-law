<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MediatorAppointment extends Model
{
    protected $fillable = [
        'mediation_case_id', 'mediator_user_id', 'proposed_by_user_id',
        'status', 'conflict_cleared_at', 'accepted_at', 'appointed_at', 'ended_at',
    ];

    protected function casts(): array
    {
        return [
            'conflict_cleared_at' => 'immutable_datetime',
            'accepted_at' => 'immutable_datetime',
            'appointed_at' => 'immutable_datetime',
            'ended_at' => 'immutable_datetime',
        ];
    }

    public function mediator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mediator_user_id');
    }
}
