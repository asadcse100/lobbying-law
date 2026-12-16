<?php

namespace Tests\\Feature;

use Illuminate\\Foundation\\Testing\\RefreshDatabase;
use Tests\\TestCase;

class PublicEnquiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_enquiry_stores_the_bilingual_intake_metadata(): void
    {
        $response = $this->postJson('/api/v1/public/enquiries', [
            'name' => 'Example Applicant',
            'email' => 'applicant@example.test',
            'phone' => '+8801700000000',
            'organisation' => 'Example Holdings',
            'country' => 'Bangladesh',
            'service_category' => 'adr_dispute_resolution',
            'preferred_language' => 'bn',
            'privacy_consent' => true,
            'source_path' => '/bn',
            'website' => '',
            'message' => 'Please contact us about an initial commercial dispute enquiry.',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['message', 'reference', 'data' => ['reference']]);

        $reference = $response->json('data.reference');
        $this->assertNotEmpty($reference);
        $this->assertSame($reference, $response->json('reference'));

        $this->assertDatabaseHas('enquiries', [
            'reference' => $reference,
            'email' => 'applicant@example.test',
            'organisation' => 'Example Holdings',
            'country' => 'Bangladesh',
            'service_category' => 'adr_dispute_resolution',
            'preferred_language' => 'bn',
            'privacy_consent' => 1,
            'source_path' => '/bn',
            'status' => 'new',
        ]);

        $response->assertJsonMissingPath('data.email');
    }

    public function test_public_enquiry_requires_privacy_consent(): void
    {
        $response = $this->postJson('/api/v1/public/enquiries', [
            'name' => 'Example Applicant',
            'email' => 'applicant@example.test',
            'service_category' => 'other',
            'preferred_language' => 'en',
            'message' => 'Please contact us about a business enquiry.',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['privacy_consent']);
    }

    public function test_public_enquiry_rejects_a_filled_honeypot_field(): void
    {
        $response = $this->postJson('/api/v1/public/enquiries', [
            'name' => 'Example Applicant',
            'email' => 'applicant@example.test',
            'service_category' => 'other',
            'preferred_language' => 'en',
            'privacy_consent' => true,
            'website' => 'automated-submission',
            'message' => 'Please contact us about a business enquiry.',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['website']);
    }
}
