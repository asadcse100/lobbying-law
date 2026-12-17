<?php

namespace Tests\Feature;

use App\Models\PaymentGatewayConfig;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AdminPaymentGatewaySettingsTest extends TestCase
{
    use RefreshDatabase;

    private function staff(string $role, string $email): User
    {
        return User::query()->forceCreate([
            'name' => 'Gateway '.$role,
            'email' => $email,
            'password' => 'a-long-test-password',
            'role' => $role,
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function test_admin_can_save_encrypted_aamarpay_credentials_without_exposing_them_again(): void
    {
        $admin = $this->staff('admin', 'gateway-admin@example.test');

        $this->actingAs($admin)->putJson('/api/v1/admin/settings/payment-gateways/aamarpay', [
            'mode' => 'sandbox',
            'enabled' => true,
            'credentials' => [
                'store_id' => 'merchant-store-123',
                'signature_key' => 'private-signature-secret-456',
            ],
        ])->assertOk()
            ->assertJsonPath('data.enabled', true)
            ->assertJsonMissing(['private-signature-secret-456']);

        $raw = DB::table('payment_gateway_configs')->where('provider', 'aamarpay')->value('credentials');
        $this->assertIsString($raw);
        $this->assertStringNotContainsString('private-signature-secret-456', $raw);

        $record = PaymentGatewayConfig::query()->where('provider', 'aamarpay')->firstOrFail();
        $this->assertSame('private-signature-secret-456', $record->credentials['signature_key']);

        $this->getJson('/api/v1/admin/settings/payment-gateways')
            ->assertOk()
            ->assertJsonPath('data.gateways.aamarpay.enabled', true)
            ->assertJsonPath('data.gateways.aamarpay.mode', 'sandbox')
            ->assertJsonPath('data.gateways.aamarpay.configured_credentials.0', 'store_id')
            ->assertJsonMissing(['private-signature-secret-456']);
    }

    public function test_gateway_cannot_be_enabled_until_all_required_credentials_are_configured(): void
    {
        $admin = $this->staff('admin', 'gateway-incomplete@example.test');

        $this->actingAs($admin)->putJson('/api/v1/admin/settings/payment-gateways/bkash', [
            'mode' => 'sandbox',
            'enabled' => true,
            'credentials' => ['username' => 'merchant-user'],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['credentials']);

        $this->assertDatabaseMissing('payment_gateway_configs', ['provider' => 'bkash']);
    }

    public function test_gateway_secrets_can_be_rotated_and_cleared_without_returning_secret_values(): void
    {
        $admin = $this->staff('admin', 'gateway-rotate@example.test');

        $this->actingAs($admin)->putJson('/api/v1/admin/settings/payment-gateways/aamarpay', [
            'mode' => 'sandbox',
            'enabled' => true,
            'credentials' => [
                'store_id' => 'old-store',
                'signature_key' => 'old-secret',
            ],
        ])->assertOk();

        $this->putJson('/api/v1/admin/settings/payment-gateways/aamarpay', [
            'mode' => 'live',
            'enabled' => false,
            'credentials' => ['signature_key' => 'new-secret'],
        ])->assertOk()->assertJsonMissing(['new-secret']);

        $record = PaymentGatewayConfig::query()->where('provider', 'aamarpay')->firstOrFail();
        $this->assertSame('new-secret', $record->credentials['signature_key']);
        $this->assertSame('old-store', $record->credentials['store_id']);
        $this->assertSame('live', $record->mode);

        $this->putJson('/api/v1/admin/settings/payment-gateways/aamarpay', [
            'mode' => 'live',
            'enabled' => false,
            'clear_credentials' => ['signature_key'],
        ])->assertOk();

        $record->refresh();
        $this->assertArrayNotHasKey('signature_key', $record->credentials);
    }

    public function test_finance_manager_cannot_read_or_change_gateway_credentials(): void
    {
        $finance = $this->staff('finance_manager', 'gateway-finance@example.test');

        $this->actingAs($finance)->getJson('/api/v1/admin/settings/payment-gateways')->assertForbidden();
        $this->putJson('/api/v1/admin/settings/payment-gateways/aamarpay', [
            'mode' => 'sandbox',
            'enabled' => false,
            'credentials' => ['store_id' => 'not-authorised'],
        ])->assertForbidden();

        $this->assertDatabaseCount('payment_gateway_configs', 0);
    }

    public function test_live_and_sandbox_base_urls_are_selected_from_saved_mode(): void
    {
        $record = PaymentGatewayConfig::query()->create([
            'provider' => 'sslcommerz',
            'mode' => 'live',
            'is_enabled' => false,
            'credentials' => [],
        ]);

        $this->assertSame('https://securepay.sslcommerz.com', $record->baseUrl());

        $record->mode = 'sandbox';
        $record->save();

        $this->assertSame('https://sandbox.sslcommerz.com', $record->baseUrl());
    }
}
