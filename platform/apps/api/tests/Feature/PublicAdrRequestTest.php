<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicAdrRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_adr_request_is_stored_and_only_reference_is_returned(): void
    {
        $response = $this->postJson('/api/v1/public/adr-requests', [
            'applicant_type' => 'bank',
            'organisation' => 'Example Bank PLC',
            'applicant_name' => 'Test Officer',
            'email' => 'officer@example.test',
            'phone' => '+8801700000000',
            'counterparty_name' => 'Example Borrower',
            'dispute_category' => 'defaulted_loan',
            'claim_amount_band' => 'BDT 1-5 crore',
            'summary' => 'A test summary describing a defaulted loan dispute for initial intake.',
            'consent_to_contact' => '1',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['message', 'data' => ['reference']])
            ->assertJsonMissingPath('data.email')
            ->assertJsonMissingPath('data.phone');

        $this->assertDatabaseHas('adr_requests', [
            'email' => 'officer@example.test',
            'applicant_type' => 'bank',
            'status' => 'received',
        ]);
    }

    public function test_public_adr_request_requires_contact_consent(): void
    {
        $response = $this->postJson('/api/v1/public/adr-requests', [
            'applicant_type' => 'borrower',
            'applicant_name' => 'Test Borrower',
            'email' => 'borrower@example.test',
            'dispute_category' => 'defaulted_loan',
            'summary' => 'A sufficiently long initial summary for validation.',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['consent_to_contact']);
    }
}
