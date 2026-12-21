<?php

namespace Tests\Feature;

use App\Models\ContentEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PublicMediationAssistantTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_assistant_uses_only_published_public_cms_entries(): void
    {
        config([
            'services.ai.url' => 'http://127.0.0.1:8100',
            'services.ai.internal_token' => 'test-internal-token',
        ]);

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
                && count($knowledge) === 1
                && $knowledge[0]['title'] === 'Mediation process'
                && ! str_contains(json_encode($knowledge), 'Unpublished internal draft');
        });
    }

    public function test_public_assistant_blocks_personal_or_case_specific_details_before_ai_processing(): void
    {
        config([
            'services.ai.url' => 'http://127.0.0.1:8100',
            'services.ai.internal_token' => 'test-internal-token',
        ]);

        Http::fake();

        $response = $this->postJson('/api/v1/public/ai/mediation-assistant', [
            'message' => 'My loan account number is 123456789012',
            'locale' => 'en',
        ]);

        $response->assertStatus(422);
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
