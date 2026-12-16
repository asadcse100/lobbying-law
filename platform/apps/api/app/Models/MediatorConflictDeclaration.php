<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MediatorConflictDeclaration extends Model
{
    protected $fillable = [
        'mediation_case_id', 'mediator_user_id', 'declaration', 'statement', 'declared_at',
    ];

    protected function casts(): array
    {
        return ['declared_at' => 'immutable_datetime'];
    }

    public function mediator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mediator_user_id');
    }
}
