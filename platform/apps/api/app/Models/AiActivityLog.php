<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AiActivityLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'correlation_id', 'agent_slug', 'provider_label', 'model', 'status',
        'data_scope', 'locale', 'duration_ms', 'prompt_tokens',
        'completion_tokens', 'total_tokens', 'estimated_cost', 'error_code',
        'ip_hash', 'created_at',
    ];

    protected function casts(): array
    {
        return [
            'estimated_cost' => 'decimal:8',
            'created_at' => 'immutable_datetime',
        ];
    }
}
