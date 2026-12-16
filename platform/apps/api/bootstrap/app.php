<?php

use App\Http\Middleware\EnsureMfaVerified;
use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\EnsurePermission;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withCommands([
        __DIR__.'/../app/Console/Commands',
    ])
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();

        // Keep authenticated SPA login requests inside the CORS-enabled JSON API.
        // Laravel's default guest redirect falls back to "/" in this API-only app.
        $middleware->redirectUsersTo('/api/v1/auth/me');

        $middleware->alias([
            'role' => EnsureRole::class,
            'mfa.verified' => EnsureMfaVerified::class,
            'permission' => EnsurePermission::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })
    ->create();
