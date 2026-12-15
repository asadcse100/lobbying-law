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

        if (! $user || ! $user->hasEnabledTwoFactorAuthentication()) {
            return response()->json([
                'message' => 'Two-factor authentication must be enrolled and confirmed before accessing the administration or case portal.',
                'code' => 'MFA_ENROLLMENT_REQUIRED',
            ], 403);
        }

        return $next($request);
    }
}
