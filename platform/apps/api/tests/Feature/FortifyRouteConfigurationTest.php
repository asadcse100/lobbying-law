<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class FortifyRouteConfigurationTest extends TestCase
{
    use RefreshDatabase;

    public function test_mfa_confirmation_route_matches_the_frontend_endpoint(): void
    {
        $route = Route::getRoutes()->getByName('two-factor.confirm');

        $this->assertNotNull($route);
        $this->assertSame(
            'api/v1/auth/user/confirmed-two-factor-authentication',
            $route->uri()
        );
        $this->assertContains('POST', $route->methods());
    }

    public function test_authenticated_login_request_redirects_to_the_json_session_endpoint(): void
    {
        $user = User::query()->create([
            'name' => 'Existing Admin',
            'email' => 'existing-admin@example.test',
            'password' => 'a-long-test-password',
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->followingRedirects()
            ->actingAs($user)
            ->post('/api/v1/auth/login', [
                'email' => $user->email,
                'password' => 'a-long-test-password',
            ])
            ->assertOk()
            ->assertJsonPath('data.user.email', $user->email);
    }
}
