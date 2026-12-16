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
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse as TwoFactorLoginResponseContract;
use Laravel\Fortify\Contracts\LogoutResponse as LogoutResponseContract;
use App\Http\Responses\ApiLoginResponse;
use App\Http\Responses\ApiTwoFactorLoginResponse;
use App\Http\Responses\ApiLogoutResponse;

class FortifyServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(LoginResponseContract::class, ApiLoginResponse::class);
        $this->app->singleton(TwoFactorLoginResponseContract::class, ApiTwoFactorLoginResponse::class);
        $this->app->singleton(LogoutResponseContract::class, ApiLogoutResponse::class);
    }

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
