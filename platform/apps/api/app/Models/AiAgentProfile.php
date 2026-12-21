<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiAgentProfile extends Model
{
    protected $fillable = [
        'slug', 'name', 'agent_type', 'description',
        'provider_profile_id', 'is_enabled', 'config', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'is_enabled' => 'boolean',
            'config' => 'array',
        ];
    }

    public function providerProfile(): BelongsTo
    {
        return $this->belongsTo(AiProviderProfile::class, 'provider_profile_id');
    }
}
