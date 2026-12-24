<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;
    use HasFactory;
    use Notifiable;
    use TwoFactorAuthenticatable;

    protected $fillable = ['name', 'email', 'phone', 'password', 'role', 'is_active', 'portal_activation_pending', 'email_updates_consent', 'sms_updates_consent'];

    protected $hidden = [
        'password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'immutable_datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'portal_activation_pending' => 'boolean',
            'email_updates_consent' => 'boolean',
            'sms_updates_consent' => 'boolean',
            'two_factor_confirmed_at' => 'immutable_datetime',
        ];
    }

    public function roleDefinition(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Role::class, 'role', 'code');
    }

    public function hasPermissionTo(string $permission): bool
    {
        if ($this->role === 'super_admin') return true;

        if ($permission === 'cases.file') {
            return $this->roleDefinition()
                ->whereHas('permissions', fn ($query) => $query->whereIn('permissions.code', ['cases.file', 'cases.manage']))
                ->exists();
        }

        return $this->roleDefinition()
            ->whereHas('permissions', fn ($query) => $query->where('permissions.code', $permission))
            ->exists();
    }

    public function caseMemberships(): HasMany
    {
        return $this->hasMany(CaseMember::class);
    }

    public function organizations(): BelongsToMany
    {
        return $this->belongsToMany(Organization::class)
            ->withPivot(['membership_role', 'accepted_at', 'revoked_at'])
            ->withTimestamps();
    }

    public function mediatorConflictDeclarations(): HasMany
    {
        return $this->hasMany(MediatorConflictDeclaration::class, 'mediator_user_id');
    }

    public function mediatorAppointments(): HasMany
    {
        return $this->hasMany(MediatorAppointment::class, 'mediator_user_id');
    }
}
