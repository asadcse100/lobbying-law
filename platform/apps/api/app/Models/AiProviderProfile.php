<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AiProviderProfile extends Model
{
    protected $fillable = [
        'label', 'driver', 'base_url', 'model', 'api_key',
        'is_enabled', 'is_default', 'created_by', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'api_key' => 'encrypted',
            'is_enabled' => 'boolean',
            'is_default' => 'boolean',
        ];
    }

    public function agents(): HasMany
    {
        return $this->hasMany(AiAgentProfile::class, 'provider_profile_id');
    }
}
