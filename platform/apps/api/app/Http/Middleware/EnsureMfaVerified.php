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

        if (! $user || ! $user->mfa_enabled || ! $user->mfa_verified_at) {
            return response()->json([
                'message' => 'Multi-factor authentication must be enrolled and verified before accessing the administration or case portal.',
                'code' => 'MFA_ENROLLMENT_REQUIRED',
            ], 403);
        }

        return $next($request);
    }
}
