<?php

namespace Tests\Feature;

use App\Models\Enquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicEnquiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_enquiry_is_persisted_and_returns_a_reference(): void
    {
        $response = $this->postJson('/api/v1/public/enquiries', [
            'name' => 'Alex Morgan',
            'email' => 'alex@example.com',
            'phone' => '+1 212 555 0100',
            'organization' => 'Example Holdings',
            'country' => 'United States',
            'service_category' => 'government_relations',
            'message' => 'We would like to discuss a cross-border regulatory advisory engagement.',
            'preferred_language' => 'en',
            'privacy_consent' => true,
            'source_path' => '/en/contact',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('message', 'Thank you. Your enquiry has been received.')
            ->assertJsonStructure(['reference']);

        $this->assertDatabaseHas('enquiries', [
            'email' => 'alex@example.com',
            'service_category' => 'government_relations',
            'status' => 'new',
            'preferred_language' => 'en',
        ]);

        $this->assertDatabaseHas('audit_events', [
            'action' => 'public_enquiry.created',
        ]);
    }

    public function test_bangla_language_preference_is_saved(): void
    {
        $this->postJson('/api/v1/public/enquiries', [
            'name' => 'রহিম উদ্দিন',
            'email' => 'rahim@example.com',
            'service_category' => 'legal_advisory',
            'message' => 'আমি একটি কর্পোরেট আইনগত পরামর্শ বিষয়ে যোগাযোগ করতে চাই।',
            'preferred_language' => 'bn',
            'privacy_consent' => true,
        ])->assertCreated();

        $this->assertDatabaseHas('enquiries', [
            'email' => 'rahim@example.com',
            'preferred_language' => 'bn',
        ]);
    }

    public function test_honeypot_submission_is_acknowledged_without_creating_a_record(): void
    {
        $this->postJson('/api/v1/public/enquiries', [
            'website' => 'https://spam.example',
        ])->assertAccepted();

        $this->assertSame(0, Enquiry::query()->count());
    }

    public function test_privacy_consent_is_required(): void
    {
        $this->postJson('/api/v1/public/enquiries', [
            'name' => 'Alex Morgan',
            'email' => 'alex@example.com',
            'service_category' => 'legal_advisory',
            'message' => 'Please contact me to discuss a legal advisory matter.',
            'preferred_language' => 'en',
        ])->assertUnprocessable()->assertJsonValidationErrors(['privacy_consent']);
    }
}
