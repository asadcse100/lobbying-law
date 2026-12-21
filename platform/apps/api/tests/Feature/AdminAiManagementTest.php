<?php

namespace Tests\Feature;

use App\Models\AiAgentProfile;
use App\Models\AiProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AdminAiManagementTest extends TestCase
{
    use RefreshDatabase;

    private function staff(string $role, string $email): User
    {
        return User::query()->forceCreate([
            'name' => 'AI '.$role,
            'email' => $email,
            'password' => 'a-long-test-password',
            'role' => $role,
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function test_admin_can_create_encrypted_provider_without_exposing_api_key(): void
    {
        $admin = $this->staff('admin', 'ai-admin@example.test');

        $this->actingAs($admin)->postJson('/api/v1/admin/ai/providers', [
            'label' => 'Test Cloud',
            'base_url' => 'https://api.openai.com/v1',
            'model' => 'test-model',
            'api_key' => 'top-secret-provider-key',
            'is_enabled' => true,
            'is_default' => true,
        ])->assertCreated()
            ->assertJsonPath('data.api_key_configured', true)
            ->assertJsonPath('data.api_key_masked', '••••••••')
            ->assertJsonMissing(['top-secret-provider-key']);

        $raw = DB::table('ai_provider_profiles')->where('label', 'Test Cloud')->value('api_key');
        $this->assertIsString($raw);
        $this->assertStringNotContainsString('top-secret-provider-key', $raw);

        $provider = AiProviderProfile::query()->where('label', 'Test Cloud')->firstOrFail();
        $this->assertSame('top-secret-provider-key', $provider->api_key);
    }

    public function test_provider_hosts_must_be_allowlisted(): void
    {
        $admin = $this->staff('admin', 'ai-host-check@example.test');

        $this->actingAs($admin)->postJson('/api/v1/admin/ai/providers', [
            'label' => 'Unapproved endpoint',
            'base_url' => 'https://example.com/v1',
            'model' => 'test-model',
            'api_key' => 'test-secret',
            'is_enabled' => true,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['base_url']);

        $this->assertDatabaseCount('ai_provider_profiles', 0);
    }

    public function test_admin_can_enable_the_public_agent_after_provider_configuration(): void
    {
        $admin = $this->staff('admin', 'ai-agent-admin@example.test');
        $provider = AiProviderProfile::query()->create([
            'label' => 'Test Provider',
            'driver' => 'openai_compatible',
            'base_url' => 'https://api.openai.com/v1',
            'model' => 'test-model',
            'api_key' => 'test-secret',
            'is_enabled' => true,
            'is_default' => true,
        ]);
        $agent = AiAgentProfile::query()->where('slug', 'public_mediation_assistant')->firstOrFail();

        $this->actingAs($admin)->patchJson('/api/v1/admin/ai/agents/'.$agent->id, [
            'provider_profile_id' => $provider->id,
            'is_enabled' => true,
        ])->assertOk()->assertJsonPath('data.is_enabled', true);

        $agent->refresh();
        $this->assertTrue($agent->is_enabled);
        $this->assertSame($provider->id, $agent->provider_profile_id);
    }

    public function test_finance_manager_cannot_access_ai_management(): void
    {
        $finance = $this->staff('finance_manager', 'ai-finance@example.test');

        $this->actingAs($finance)->getJson('/api/v1/admin/ai/overview')->assertForbidden();
        $this->assertDatabaseCount('ai_provider_profiles', 0);
    }
}
