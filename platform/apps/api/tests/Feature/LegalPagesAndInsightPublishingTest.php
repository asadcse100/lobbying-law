<?php

namespace Tests\Feature;

use App\Models\ContentEntry;
use App\Models\User;
use Database\Seeders\ProfessionalLegalPagesSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LegalPagesAndInsightPublishingTest extends TestCase
{
    use RefreshDatabase;

    private function contentManager(): User
    {
        return User::query()->forceCreate([
            'name' => 'Legal Content Manager',
            'email' => 'legal-content-manager@example.test',
            'password' => 'a-long-test-password',
            'role' => 'content_manager',
            'is_active' => true,
            'two_factor_secret' => 'legal-test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function test_legal_document_types_are_managed_and_published_publicly_by_slug(): void
    {
        $editor = $this->contentManager();
        $documents = [
            ['privacy_policy', 'Privacy Policy', 'privacy-policy'],
            ['terms_of_use', 'Terms of Use', 'terms-of-use'],
            ['disclaimer', 'Disclaimer', 'disclaimer'],
            ['cookie_notice', 'Cookie Notice', 'cookie-notice'],
        ];

        foreach ($documents as [$type, $title, $slug]) {
            $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
                'content_type' => $type,
                'locale' => 'en',
                'slug' => $slug,
                'title' => $title,
                'excerpt' => 'Approved legal document summary.',
                'body' => '<h2>Approved terms</h2><p>This document is published through the CMS.</p>',
                'status' => 'published',
                'metadata' => ['effective_date' => '2026-12-18', 'version' => '1.0', 'review_status' => 'approved'],
            ])->assertCreated()->assertJsonPath('data.content_type', $type);
        }

        $this->actingAs($editor)->getJson('/api/v1/admin/cms/entries?type=privacy_policy')
            ->assertOk()->assertJsonPath('data.data.0.content_type', 'privacy_policy');

        $this->getJson('/api/v1/public/content?type=privacy_policy&locale=en&slug=privacy-policy')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.title', 'Privacy Policy')
            ->assertJsonPath('data.0.metadata.version', '1.0');

        $this->getJson('/api/v1/public/content?type=cookie_notice&locale=en&slug=cookie-notice')
            ->assertOk()->assertJsonPath('data.0.title', 'Cookie Notice');
    }

    public function test_legal_document_cannot_be_published_until_review_status_is_approved(): void
    {
        $editor = $this->contentManager();

        $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'privacy_policy',
            'locale' => 'en',
            'slug' => 'privacy-policy-draft',
            'title' => 'Privacy Policy Draft',
            'body' => '<p>Needs legal approval.</p>',
            'status' => 'published',
            'metadata' => ['review_status' => 'draft'],
        ])->assertUnprocessable()->assertJsonValidationErrors(['metadata.review_status']);

        $this->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'privacy_policy',
            'locale' => 'en',
            'slug' => 'privacy-policy-draft',
            'title' => 'Privacy Policy Draft',
            'body' => '<p>Needs legal approval.</p>',
            'status' => 'draft',
            'metadata' => ['review_status' => 'draft'],
        ])->assertCreated();

        $this->getJson('/api/v1/public/content?type=privacy_policy&locale=en&slug=privacy-policy-draft')
            ->assertOk()->assertJsonCount(0, 'data');
    }


    public function test_professional_legal_page_seeder_creates_bilingual_review_drafts_without_publication(): void
    {
        ContentEntry::query()->create([
            'content_type' => 'privacy_policy',
            'locale' => 'en',
            'slug' => 'legacy-privacy-notice',
            'title' => 'Legacy Privacy Notice',
            'excerpt' => 'Previously published copy.',
            'body' => '<p>Old published content.</p>',
            'status' => 'published',
            'metadata' => ['version' => '0.9', 'review_status' => 'approved'],
            'published_at' => now(),
        ]);

        $this->seed(ProfessionalLegalPagesSeeder::class);

        $this->assertDatabaseCount('content_entries', 8);

        $types = ['privacy_policy', 'terms_of_use', 'disclaimer', 'cookie_notice'];

        foreach ($types as $type) {
            foreach (['en', 'bn'] as $locale) {
                $entry = ContentEntry::query()
                    ->where('content_type', $type)
                    ->where('locale', $locale)
                    ->first();

                $this->assertNotNull($entry);
                $this->assertSame('draft', $entry->status);
                $this->assertSame('draft', $entry->metadata['review_status'] ?? null);
                $this->assertNull($entry->published_at);
                $this->assertNotEmpty($entry->title);
                $this->assertNotEmpty($entry->body);
                if ($type === 'privacy_policy' && $locale === 'en') {
                    $this->assertSame('privacy-policy', $entry->slug);
                    $this->assertSame('Privacy Policy', $entry->title);
                }
            }
        }

        $this->getJson('/api/v1/public/content?type=privacy_policy&locale=en')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/v1/public/content?type=terms_of_use&locale=bn')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_insight_article_can_be_fetched_by_slug_with_validated_cover_image_metadata(): void
    {
        $editor = $this->contentManager();

        $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'insight',
            'locale' => 'en',
            'slug' => 'regulatory-intelligence',
            'title' => 'Regulatory Intelligence',
            'excerpt' => 'A blog-style insight excerpt.',
            'body' => '<h2>Introduction</h2><p>Published article content.</p>',
            'status' => 'published',
            'metadata' => [
                'category' => 'Corporate Advisory',
                'author' => 'Editorial Team',
                'read_time' => 7,
                'cover_image' => '/images/insights/regulatory-intelligence.jpg',
                'cover_image_alt' => 'Regulatory documents on a desk',
            ],
        ])->assertCreated();

        $this->getJson('/api/v1/public/content?type=insight&locale=en&slug=regulatory-intelligence')
            ->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.metadata.category', 'Corporate Advisory')
            ->assertJsonPath('data.0.metadata.read_time', 7)
            ->assertJsonPath('data.0.metadata.cover_image', '/images/insights/regulatory-intelligence.jpg');
    }
}
