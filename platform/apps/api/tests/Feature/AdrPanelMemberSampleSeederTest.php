<?php

namespace Tests\\Feature;

use App\\Models\\ContentEntry;
use Database\\Seeders\\DatabaseSeeder;
use Illuminate\\Foundation\\Testing\\RefreshDatabase;
use Tests\\TestCase;

class AdrPanelMemberSampleSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_seeder_adds_bilingual_draft_adr_panel_profiles_without_publishing_sample_identities(): void
    {
        app(DatabaseSeeder::class)->run();

        $members = ContentEntry::query()
            ->where('content_type', 'panel_member')
            ->get();

        $this->assertCount(12, $members);
        $this->assertSame(
            [1, 2],
            $members->pluck('metadata.panel_number')->unique()->sort()->values()->all(),
        );

        foreach (['en', 'bn'] as $locale) {
            $localeMembers = $members->where('locale', $locale);
            $this->assertCount(6, $localeMembers);
            $this->assertSame(
                [1 => 3, 2 => 3],
                $localeMembers
                    ->groupBy(fn (ContentEntry $entry): int => (int) ($entry->metadata['panel_number'] ?? 0))
                    ->map->count()
                    ->sortKeys()
                    ->all(),
            );
        }

        $this->assertSame(['draft'], $members->pluck('status')->unique()->values()->all());
        $this->assertTrue($members->every(fn (ContentEntry $entry): bool => $entry->published_at === null));
        $this->assertTrue($members->every(fn (ContentEntry $entry): bool => empty($entry->metadata['photo_url'])));
        $this->assertTrue($members->every(fn (ContentEntry $entry): bool => empty($entry->metadata['linkedin_url'])));

        $this->getJson('/api/v1/public/content?type=panel_member&locale=en')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $sample = $members->firstWhere('slug', 'sample-adr-panel-member-01');
        $sample->update(['title' => 'CMS-approved member title']);

        // Running the complete seeder again must not duplicate or overwrite CMS edits.
        app(DatabaseSeeder::class)->run();

        $this->assertDatabaseCount('content_entries', 28);
        $this->assertSame('CMS-approved member title', $sample->fresh()->title);
    }
}
