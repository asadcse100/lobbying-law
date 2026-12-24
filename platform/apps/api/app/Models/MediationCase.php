<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MediationCase extends Model
{
    protected $fillable = [
        'reference', 'adr_request_id', 'online_mediation_application_id', 'title', 'summary', 'dispute_category',
        'claim_amount_band', 'status', 'confidentiality_level',
        'institution_consent_at', 'institution_consent_by',
        'institution_consent_reference', 'created_by', 'registered_at', 'mediation_started_at', 'closed_at',
    ];

    protected function casts(): array
    {
        return [
            'institution_consent_at' => 'immutable_datetime',
            'registered_at' => 'immutable_datetime',
            'mediation_started_at' => 'immutable_datetime',
            'closed_at' => 'immutable_datetime',
        ];
    }

    public function adrRequest(): BelongsTo
    {
        return $this->belongsTo(AdrRequest::class);
    }

    public function onlineMediationApplication(): BelongsTo
    {
        return $this->belongsTo(OnlineMediationApplication::class);
    }

    public function parties(): HasMany
    {
        return $this->hasMany(CaseParty::class);
    }

    public function members(): HasMany
    {
        return $this->hasMany(CaseMember::class);
    }

    public function consents(): HasMany
    {
        return $this->hasMany(CaseConsent::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(MediatorAppointment::class);
    }

    public function conflictDeclarations(): HasMany
    {
        return $this->hasMany(MediatorConflictDeclaration::class);
    }

    public function outcome(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(CaseOutcome::class);
    }

    public function hearings(): HasMany
    {
        return $this->hasMany(CaseHearing::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(CaseDocument::class);
    }

    public function requiresInstitutionalConsent(): bool
    {
        return $this->parties()->where('is_institution', true)->exists();
    }
}
