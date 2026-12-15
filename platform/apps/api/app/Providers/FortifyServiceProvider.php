<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Fortify::authenticateUsing(function (Request $request): ?User {
            $email = mb_strtolower(trim((string) $request->input('email')));
            $user = User::query()->where('email', $email)->first();

            if (! $user || ! $user->is_active || ! Hash::check((string) $request->input('password'), $user->password)) {
                return null;
            }

            return $user;
        });

        RateLimiter::for('login', function (Request $request): Limit {
            $username = Str::lower(trim((string) $request->input(Fortify::username())));

            return Limit::perMinute(5)->by(Str::transliterate($username.'|'.$request->ip()));
        });

        RateLimiter::for('two-factor', function (Request $request): Limit {
            $challengeId = (string) $request->session()->get('login.id', '');

            return Limit::perMinute(5)->by(($challengeId !== '' ? $challengeId : $request->ip()).'|'.$request->ip());
        });
    }
}
