<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Permission;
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
}
