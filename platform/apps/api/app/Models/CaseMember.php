<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CaseMember extends Model
{
    protected $fillable = [
        'mediation_case_id', 'user_id', 'case_party_id', 'organization_id',
        'membership_role', 'access_level', 'invited_at', 'accepted_at', 'revoked_at',
    ];

    protected function casts(): array
    {
        return [
            'invited_at' => 'immutable_datetime',
            'accepted_at' => 'immutable_datetime',
            'revoked_at' => 'immutable_datetime',
        ];
    }

    public function mediationCase(): BelongsTo
    {
        return $this->belongsTo(MediationCase::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function party(): BelongsTo
    {
        return $this->belongsTo(CaseParty::class, 'case_party_id');
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(PortalInvitation::class, 'case_member_id');
    }
}
