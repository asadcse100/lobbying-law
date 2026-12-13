<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStaff
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        abort_unless(
            $user
                && $user->is_active
                && $user->is_staff
                && in_array($user->role, $user::STAFF_ROLES, true),
            403,
            'Staff access is required.',
        );

        return $next($request);
    }
}
