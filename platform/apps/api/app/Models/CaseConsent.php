<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CaseConsent extends Model
{
    protected $fillable = [
        'mediation_case_id', 'case_party_id', 'signed_by_user_id', 'consent_type',
        'decision', 'terms_version', 'terms_sha256', 'terms_snapshot', 'signature_method',
        'ip_address', 'user_agent', 'signed_at',
    ];

    protected function casts(): array
    {
        return ['signed_at' => 'immutable_datetime'];
    }

    public function mediationCase(): BelongsTo
    {
        return $this->belongsTo(MediationCase::class);
    }

    public function party(): BelongsTo
    {
        return $this->belongsTo(CaseParty::class, 'case_party_id');
    }

    public function signer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'signed_by_user_id');
    }
}
