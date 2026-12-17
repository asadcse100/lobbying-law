<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicProfessionalApplicationTest extends TestCase
{
    use RefreshDatabase;

    public function test_partner_application_is_stored_and_returns_a_reference_number(): void
    {
        $response = $this->postJson('/api/v1/public/professional-applications', [
            'application_type' => 'partner',
            'name' => 'Example Partner',
            'organisation' => 'Example Institution',
            'email' => 'partner@example.test',
            'phone' => '+8801700000000',
            'professional_title' => 'Managing Director',
            'years_experience' => 12,
            'expertise' => 'Institutional partnerships and dispute resolution',
            'message' => 'We would like to discuss a professional collaboration with your institution.',
            'consent_to_contact' => true,
            'website' => '',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['message', 'data' => ['reference']])
            ->assertJsonMissingPath('data.email');

        $reference = $response->json('data.reference');
        $this->assertMatchesRegularExpression('/^PAR-\d{4}-[A-Z0-9]{8}$/', $reference);

        $this->assertDatabaseHas('professional_applications', [
            'reference' => $reference,
            'application_type' => 'partner',
            'email' => 'partner@example.test',
            'status' => 'received',
        ]);
    }

    public function test_professional_application_requires_contact_consent(): void
    {
        $response = $this->postJson('/api/v1/public/professional-applications', [
            'application_type' => 'mediator',
            'name' => 'Example Mediator',
            'email' => 'mediator@example.test',
            'message' => 'This is a sufficiently long statement for an initial mediator application.',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['consent_to_contact']);
    }
}
