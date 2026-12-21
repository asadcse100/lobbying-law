<?php

namespace Tests\Feature;

use App\Models\AiAgentProfile;
use App\Models\AiProviderProfile;
use App\Models\ContentEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PublicMediationAssistantTest extends TestCase
{
    use RefreshDatabase;

    private function enablePublicAssistant(): AiProviderProfile
    {
        $provider = AiProviderProfile::query()->create([
            'label' => 'Test Provider',
            'driver' => 'openai_compatible',
            'base_url' => 'https://api.openai.com/v1',
            'model' => 'test-model',
            'api_key' => 'test-provider-key',
            'is_enabled' => true,
            'is_default' => true,
        ]);

        AiAgentProfile::query()->where('slug', 'public_mediation_assistant')->update([
            'provider_profile_id' => $provider->id,
            'is_enabled' => true,
        ]);

        config([
            'services.ai.url' => 'http://127.0.0.1:8100',
            'services.ai.internal_token' => 'test-internal-token',
        ]);

        return $provider;
    }

    public function test_public_assistant_uses_only_published_public_cms_entries_and_logs_metadata(): void
    {
        $this->enablePublicAssistant();

        ContentEntry::query()->create([
            'content_type' => 'faq',
            'locale' => 'en',
            'slug' => 'mediation-process',
            'title' => 'Mediation process',
            'excerpt' => 'A published explanation of the mediation process.',
            'body' => '<p>Mediation is voluntary and requires the necessary written consents.</p>',
            'status' => 'published',
            'published_at' => now(),
        ]);

        ContentEntry::query()->create([
            'content_type' => 'faq',
            'locale' => 'en',
            'slug' => 'draft-secret',
            'title' => 'Unpublished internal draft',
            'excerpt' => 'This must never be sent to the public assistant.',
            'body' => 'Internal draft content.',
            'status' => 'draft',
        ]);

        Http::fake([
            'http://127.0.0.1:8100/internal/v1/public/mediation-assistant' => Http::response([
                'answer' => 'Mediation is voluntary. [S1]',
                'provider_model' => 'test-model',
                'usage' => ['prompt_tokens' => 20, 'completion_tokens' => 10, 'total_tokens' => 30],
                'sources' => [
                    ['id' => 'S1', 'title' => 'Mediation process', 'content_type' => 'faq', 'url' => '/en/faq'],
                ],
                'disclaimer' => 'General information only.',
            ], 200),
        ]);

        $response = $this->postJson('/api/v1/public/ai/mediation-assistant', [
            'message' => 'How does the mediation process work?',
            'locale' => 'en',
            'history' => [],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.answer', 'Mediation is voluntary. [S1]');

        Http::assertSent(function ($request): bool {
            $knowledge = $request['knowledge'] ?? [];

            return $request->url() === 'http://127.0.0.1:8100/internal/v1/public/mediation-assistant'
                && $request->hasHeader('Authorization', 'Bearer test-internal-token')
                && ($request['provider']['api_key'] ?? null) === 'test-provider-key'
                && count($knowledge) === 1
                && $knowledge[0]['title'] === 'Mediation process'
                && ! str_contains(json_encode($knowledge), 'Unpublished internal draft');
        });

        $this->assertDatabaseHas('ai_activity_logs', [
            'agent_slug' => 'public_mediation_assistant',
            'status' => 'completed',
            'total_tokens' => 30,
            'data_scope' => 'public_only',
        ]);
    }

    public function test_public_assistant_blocks_personal_or_case_specific_details_before_ai_processing(): void
    {
        $this->enablePublicAssistant();
        Http::fake();

        $response = $this->postJson('/api/v1/public/ai/mediation-assistant', [
            'message' => 'My loan account number is 123456789012',
            'locale' => 'en',
        ]);

        $response->assertStatus(422);
        Http::assertNothingSent();
        $this->assertDatabaseHas('ai_activity_logs', [
            'status' => 'blocked',
            'error_code' => 'privacy_filter',
        ]);
    }

    public function test_public_assistant_is_disabled_until_an_admin_enables_the_agent(): void
    {
        $this->enablePublicAssistant();
        AiAgentProfile::query()->where('slug', 'public_mediation_assistant')->update(['is_enabled' => false]);
        Http::fake();

        $this->postJson('/api/v1/public/ai/mediation-assistant', [
            'message' => 'What is mediation?',
            'locale' => 'en',
        ])->assertStatus(503);

        Http::assertNothingSent();
    }

    public function test_public_assistant_rejects_invalid_locale_and_excessive_message_length(): void
    {
        Http::fake();

        $this->postJson('/api/v1/public/ai/mediation-assistant', [
            'message' => 'Please explain mediation.',
            'locale' => 'fr',
        ])->assertUnprocessable();

        $this->postJson('/api/v1/public/ai/mediation-assistant', [
            'message' => str_repeat('a', 1201),
            'locale' => 'en',
        ])->assertUnprocessable();

        Http::assertNothingSent();
    }
}
