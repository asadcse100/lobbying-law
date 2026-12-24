<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CaseParty extends Model
{
    protected $fillable = [
        'mediation_case_id', 'organization_id', 'user_id', 'party_type', 'is_institution',
        'name', 'email', 'phone', 'consent_required',
    ];

    protected function casts(): array
    {
        return ['consent_required' => 'boolean', 'is_institution' => 'boolean'];
    }

    public function mediationCase(): BelongsTo
    {
        return $this->belongsTo(MediationCase::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function consents(): HasMany
    {
        return $this->hasMany(CaseConsent::class);
    }
}
