<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\AdminAuditLog;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            return response()->json(['message' => 'This account is inactive.'], 403);
        }

        return response()->json([
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'permissions' => $user->role === 'super_admin' ? Permission::query()->pluck('code') : ($user->roleDefinition?->permissions()->pluck('permissions.code') ?? collect()),
                    'organizations' => $user->organizations()->wherePivotNotNull('accepted_at')->wherePivotNull('revoked_at')->get(['organizations.id', 'organizations.name', 'organizations.type']),
                    'mfa_enabled' => $user->hasEnabledTwoFactorAuthentication()
                        && $user->two_factor_confirmed_at !== null,
                ],
            ],
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            return response()->json(['message' => 'This account is inactive.'], 403);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'email' => ['required', 'email:rfc', 'max:190', Rule::unique('users', 'email')->ignore($user->id)],
            'current_password' => ['required', 'string', 'max:255'],
            'new_password' => ['nullable', 'string', 'min:14', 'confirmed'],
        ]);

        if (! Hash::check($data['current_password'], $user->password)) {
            return response()->json([
                'message' => 'The current password is incorrect.',
                'errors' => ['current_password' => ['The current password is incorrect.']],
            ], 422);
        }

        $before = ['name' => $user->name, 'email' => $user->email];
        $user->name = trim($data['name']);
        $emailChanged = mb_strtolower(trim($data['email'])) !== mb_strtolower($user->email);
        $user->email = mb_strtolower(trim($data['email']));
        if ($emailChanged) {
            $user->email_verified_at = null;
        }
        if (filled($data['new_password'] ?? null)) {
            $user->password = $data['new_password'];
        }
        $user->save();

        AdminAuditLog::query()->create([
            'user_id' => $user->id,
            'action' => 'account.profile_updated',
            'subject_type' => 'User',
            'subject_id' => $user->id,
            'before_payload' => $before,
            'after_payload' => ['name' => $user->name, 'email' => $user->email, 'password_changed' => filled($data['new_password'] ?? null)],
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => 'Profile updated successfully.',
            'data' => ['user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email]],
        ]);
    }

}
