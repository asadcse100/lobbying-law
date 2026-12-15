<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureMfaVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (
            ! $user
            || ! $user->is_active
            || blank($user->two_factor_secret)
            || ! $user->two_factor_confirmed_at
        ) {
            return response()->json([
                'message' => 'An active account with confirmed two-factor authentication is required.',
                'code' => 'MFA_ENROLLMENT_REQUIRED',
            ], 403);
        }

        return $next($request);
    }
}
