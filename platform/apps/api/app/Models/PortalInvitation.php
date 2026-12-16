<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PortalInvitation extends Model
{
    protected $fillable = [
        'mediation_case_id', 'case_member_id', 'created_by',
        'token_sha256', 'expires_at', 'accepted_at', 'revoked_at',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'immutable_datetime',
            'accepted_at' => 'immutable_datetime',
            'revoked_at' => 'immutable_datetime',
        ];
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(CaseMember::class, 'case_member_id');
    }

    public function mediationCase(): BelongsTo
    {
        return $this->belongsTo(MediationCase::class);
    }
}
