<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Enquiry extends Model
{
    use HasFactory;

    public const STATUSES = [
        'new' => 'New',
        'in_review' => 'In Review',
        'qualified' => 'Qualified',
        'converted' => 'Converted',
        'closed' => 'Closed',
        'spam' => 'Spam',
    ];

    public const PRIORITIES = [
        'normal' => 'Normal',
        'high' => 'High',
        'urgent' => 'Urgent',
    ];

    protected $fillable = [
        'reference',
        'name',
        'email',
        'phone',
        'organization',
        'country',
        'service_category',
        'message',
        'preferred_language',
        'privacy_consent_at',
        'privacy_policy_version',
        'source_path',
        'status',
        'priority',
        'assigned_to',
        'internal_notes',
        'email_hash',
        'message_hash',
        'ip_hash',
    ];

    protected function casts(): array
    {
        return [
            'privacy_consent_at' => 'immutable_datetime',
        ];
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(EnquiryStatusHistory::class);
    }

    public function getReferenceLabelAttribute(): string
    {
        return $this->reference;
    }
}
