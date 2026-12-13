<?php

namespace App\Models;

use Filament\Auth\MultiFactor\App\Concerns\InteractsWithAppAuthentication;
use Filament\Auth\MultiFactor\App\Concerns\InteractsWithAppAuthenticationRecovery;
use Filament\Auth\MultiFactor\App\Contracts\HasAppAuthentication;
use Filament\Auth\MultiFactor\App\Contracts\HasAppAuthenticationRecovery;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements FilamentUser, HasAppAuthentication, HasAppAuthenticationRecovery
{
    use InteractsWithAppAuthentication;
    use InteractsWithAppAuthenticationRecovery;
    use HasApiTokens;
    use HasFactory;
    use Notifiable;

    public const STAFF_ROLES = [
        'super_admin',
        'director',
        'compliance_officer',
        'legal_reviewer',
        'research_analyst',
        'client_manager',
        'content_editor',
        'operations_manager',
    ];

    public const CRM_VIEW_ROLES = [
        'super_admin',
        'director',
        'compliance_officer',
        'legal_reviewer',
        'client_manager',
        'operations_manager',
    ];

    public const ENQUIRY_MANAGEMENT_ROLES = [
        'super_admin',
        'director',
        'client_manager',
        'operations_manager',
    ];

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'is_staff',
        'is_active',
        'email_verified_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'app_authentication_secret',
        'app_authentication_recovery_codes',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_staff' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return $this->is_active
            && $this->is_staff
            && in_array($this->role, self::STAFF_ROLES, true);
    }

    public function assignedEnquiries(): HasMany
    {
        return $this->hasMany(Enquiry::class, 'assigned_to');
    }

    public function auditEvents(): HasMany
    {
        return $this->hasMany(AuditEvent::class, 'actor_user_id');
    }
}
