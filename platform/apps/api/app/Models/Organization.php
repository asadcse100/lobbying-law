<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Organization extends Model
{
    protected $fillable = ['name', 'type', 'registration_number', 'status'];

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withPivot(['membership_role', 'accepted_at', 'revoked_at'])->withTimestamps();
    }

    public function parties(): HasMany
    {
        return $this->hasMany(CaseParty::class);
    }
}
