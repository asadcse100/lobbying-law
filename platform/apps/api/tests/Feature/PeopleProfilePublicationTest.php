<?php

namespace Tests\Feature;

use App\Models\ContentEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PeopleProfilePublicationTest extends TestCase
{
    use RefreshDatabase;

    private function contentManager(): User
    {
        return User::query()->forceCreate([
            'name' => 'People Content Manager',
            'email' => 'people-content@example.test',
            'password' => 'a-long-test-password',
            'role' => 'content_manager',
            'is_active' => true,
            'two_factor_secret' => 'people-test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function test_board_profile_publishes_with_photo_linkedin_role_and_biography(): void
    {
        $editor = $this->contentManager();

        $response = $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'board_member',
            'locale' => 'en',
            'slug' => 'jane-director',
            'title' => 'Jane Director',
            'excerpt' => 'A short approved biography for the board profile.',
            'body' => '<p>Full approved <strong>board biography</strong>.</p>',
            'status' => 'published',
            'metadata' => [
                'position' => 'Director',
                'photo_url' => '/images/team/md-fariduzzaman.jpg',
                'linkedin_url' => 'https://www.linkedin.com/in/jane-director',
                'display_order' => 1,
            ],
        ])->assertCreated();

        $entry = ContentEntry::query()->findOrFail($response->json('data.id'));
        $this->assertSame('Director', $entry->metadata['position']);
        $this->assertSame('/images/team/md-fariduzzaman.jpg', $entry->metadata['photo_url']);
        $this->assertSame('https://www.linkedin.com/in/jane-director', $entry->metadata['linkedin_url']);

        $this->getJson('/api/v1/public/content?type=board_member&locale=en')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'Jane Director')
            ->assertJsonPath('data.0.metadata.position', 'Director')
            ->assertJsonPath('data.0.metadata.linkedin_url', 'https://www.linkedin.com/in/jane-director')
            ->assertJsonPath('data.0.excerpt', 'A short approved biography for the board profile.');
    }

    public function test_people_profile_rejects_non_linkedin_social_links_and_insecure_remote_photos(): void
    {
        $editor = $this->contentManager();

        $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'team_member',
            'locale' => 'en',
            'slug' => 'unsafe-profile',
            'title' => 'Unsafe Profile',
            'status' => 'draft',
            'metadata' => [
                'position' => 'Adviser',
                'photo_url' => 'http://images.example.test/person.jpg',
                'linkedin_url' => 'https://example.test/person',
            ],
        ])->assertUnprocessable()->assertJsonValidationErrors([
            'metadata.photo_url',
            'metadata.linkedin_url',
        ]);

        $this->assertDatabaseCount('content_entries', 0);
    }

    public function test_unpublished_board_profiles_are_not_returned_to_the_public_page(): void
    {
        $editor = $this->contentManager();

        $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'board_member',
            'locale' => 'en',
            'slug' => 'draft-director',
            'title' => 'Draft Director',
            'status' => 'draft',
            'metadata' => ['position' => 'Director'],
        ])->assertCreated();

        $this->getJson('/api/v1/public/content?type=board_member&locale=en')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }
}
