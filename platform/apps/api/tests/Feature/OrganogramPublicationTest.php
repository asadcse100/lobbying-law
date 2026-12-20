<?php

namespace Tests\Feature;

use App\Models\ContentEntry;
use App\Models\User;
use Database\Seeders\OrganogramSampleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrganogramPublicationTest extends TestCase
{
    use RefreshDatabase;

    private function contentManager(): User
    {
        return User::query()->forceCreate([
            'name' => 'Content Manager',
            'email' => 'organogram-editor@example.test',
            'password' => 'a-long-test-password',
            'role' => 'content_manager',
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function test_content_manager_can_publish_organogram_nodes_for_public_rendering(): void
    {
        $editor = $this->contentManager();

        $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'chairman',
            'title' => 'Chairman',
            'excerpt' => 'Company leadership',
            'body' => '<p>Institutional leadership</p>',
            'status' => 'published',
            'metadata' => [
                'position' => 'Chairman',
                'department' => 'Board',
                'parent_slug' => null,
                'display_order' => 1,
            ],
        ])->assertCreated()->assertJsonPath('data.content_type', 'organogram');

        $this->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'managing-director',
            'title' => 'Managing Director',
            'status' => 'published',
            'metadata' => [
                'position' => 'Managing Director',
                'parent_slug' => 'chairman',
                'display_order' => 2,
            ],
        ])->assertCreated();

        $this->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'finance-head-draft',
            'title' => 'Finance Head draft',
            'status' => 'draft',
            'metadata' => ['parent_slug' => 'managing-director'],
        ])->assertCreated();

        $this->getJson('/api/v1/public/content?type=organogram&locale=en')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonFragment(['slug' => 'chairman'])
            ->assertJsonFragment(['slug' => 'managing-director'])
            ->assertJsonMissing(['slug' => 'finance-head-draft']);
    }

    public function test_cms_removes_unsafe_rich_text_markup_before_storage(): void
    {
        $editor = $this->contentManager();

        $response = $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'safe-rich-text',
            'title' => 'Safe rich text',
            'body' => '<h2>Welcome</h2><script>alert(1)</script><p onclick="alert(2)">Approved <strong>content</strong><a href="javascript:alert(3)">link</a></p>',
            'status' => 'published',
        ])->assertCreated();

        $entry = ContentEntry::query()->findOrFail($response->json('data.id'));
        $this->assertStringContainsString('<h2>Welcome</h2>', $entry->body);
        $this->assertStringContainsString('<strong>content</strong>', $entry->body);
        $this->assertStringNotContainsString('<script', $entry->body);
        $this->assertStringNotContainsString('onclick', $entry->body);
        $this->assertStringNotContainsString('javascript:', $entry->body);
    }

    public function test_organogram_rejects_missing_cross_language_and_circular_parent_relationships(): void
    {
        $editor = $this->contentManager();

        $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'root-director',
            'title' => 'Root Director',
            'status' => 'published',
        ])->assertCreated();

        $root = ContentEntry::query()->where('slug', 'root-director')->firstOrFail();

        $this->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'missing-parent-child',
            'title' => 'Missing Parent Child',
            'status' => 'draft',
            'metadata' => ['parent_slug' => 'unknown-parent'],
        ])->assertUnprocessable()->assertJsonValidationErrors(['metadata.parent_slug']);

        $this->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'organogram',
            'locale' => 'bn',
            'slug' => 'bangla-child',
            'title' => 'বাংলা child',
            'status' => 'draft',
            'metadata' => ['parent_slug' => 'root-director'],
        ])->assertUnprocessable()->assertJsonValidationErrors(['metadata.parent_slug']);

        $this->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'child-director',
            'title' => 'Child Director',
            'status' => 'published',
            'metadata' => ['parent_slug' => 'root-director'],
        ])->assertCreated();

        $child = ContentEntry::query()->where('slug', 'child-director')->firstOrFail();

        $this->patchJson('/api/v1/admin/cms/entries/'.$root->id, [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'root-director',
            'title' => 'Root Director',
            'status' => 'published',
            'metadata' => ['parent_slug' => 'child-director'],
        ])->assertUnprocessable()->assertJsonValidationErrors(['metadata.parent_slug']);

        $this->assertDatabaseHas('content_entries', [
            'id' => $root->id,
            'slug' => 'root-director',
        ]);
        $this->assertDatabaseHas('content_entries', [
            'id' => $child->id,
            'slug' => 'child-director',
        ]);
    }

    public function test_sample_organogram_seeder_creates_bilingual_draft_nodes_without_overwriting_existing_entries(): void
    {
        $seeder = app(OrganogramSampleSeeder::class);

        $seeder->run();

        $this->assertDatabaseCount('content_entries', 16);
        $this->assertDatabaseHas('content_entries', [
            'content_type' => 'organogram',
            'locale' => 'en',
            'slug' => 'board-of-directors',
            'status' => 'draft',
            'published_at' => null,
        ]);
        $this->assertDatabaseHas('content_entries', [
            'content_type' => 'organogram',
            'locale' => 'bn',
            'slug' => 'board-of-directors',
            'status' => 'draft',
            'published_at' => null,
        ]);

        $executive = ContentEntry::query()
            ->where('content_type', 'organogram')
            ->where('locale', 'en')
            ->where('slug', 'managing-director-ceo')
            ->firstOrFail();

        $this->assertSame('board-of-directors', $executive->metadata['parent_slug']);

        $boardEntry = ContentEntry::query()
            ->where('content_type', 'organogram')
            ->where('locale', 'en')
            ->where('slug', 'board-of-directors')
            ->firstOrFail();

        $boardEntry->update(['title' => 'Approved Board Title']);

        // Running the seeder again must not duplicate entries or overwrite CMS edits.
        $seeder->run();

        $this->assertDatabaseCount('content_entries', 16);
        $this->assertSame('Approved Board Title', $boardEntry->fresh()->title);
    }

}
