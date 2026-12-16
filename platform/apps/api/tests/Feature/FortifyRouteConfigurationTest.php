<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class FortifyRouteConfigurationTest extends TestCase
{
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
}
