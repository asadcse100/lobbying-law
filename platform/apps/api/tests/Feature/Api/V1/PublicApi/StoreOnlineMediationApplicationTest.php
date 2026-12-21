<?php

namespace Tests\Feature\Api\V1\PublicApi;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoreOnlineMediationApplicationTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_applicant_can_submit_a_complete_online_mediation_request(): void
    {
        $response = $this->postJson('/api/v1/public/online-mediation-applications', [
            'language' => 'en',
            'answers' => [
                'p0_type' => 'person',
                'p0_name' => 'Applicant Name',
                'p0_phone' => '+8801712345678',
                'p0_email' => 'applicant@example.com',
                'p1_type' => 'bank',
                'p1_name' => 'Example Bank PLC',
                'kind' => 'personbank',
                'nature' => 'The parties disagree about the outstanding loan balance and repayment terms.',
                'proc' => ['none'],
                'agree' => 'self',
                'mediator' => 'appoint',
                'manner' => 'online',
                'language' => 'en',
                'd1' => true,
                'd2' => true,
                'd3' => true,
                'sign' => 'Applicant Name',
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', 'received');

        $reference = $response->json('data.reference');
        $this->assertIsString($reference);
        $this->assertStringStartsWith('MED-'.now()->format('Y').'-', $reference);

        $this->assertDatabaseHas('online_mediation_applications', [
            'reference' => $reference,
            'applicant_name' => 'Applicant Name',
            'email' => 'applicant@example.com',
            'phone' => '+8801712345678',
            'counterparty_name' => 'Example Bank PLC',
            'party_count' => 2,
            'language' => 'en',
            'status' => 'received',
        ]);
    }

    public function test_request_is_rejected_when_llca_contact_consent_is_missing(): void
    {
        $response = $this->postJson('/api/v1/public/online-mediation-applications', [
            'language' => 'en',
            'answers' => [
                'p0_type' => 'person',
                'p0_name' => 'Applicant Name',
                'p0_phone' => '+8801712345678',
                'p1_type' => 'bank',
                'p1_name' => 'Example Bank PLC',
                'kind' => 'personbank',
                'nature' => 'The parties disagree about the outstanding loan balance and repayment terms.',
                'proc' => ['none'],
                'agree' => 'llca',
                'share' => false,
                'mediator' => 'appoint',
                'manner' => 'online',
                'language' => 'en',
                'd1' => true,
                'd2' => true,
                'd3' => true,
                'sign' => 'Applicant Name',
            ],
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['answers.share']);

        $this->assertDatabaseCount('online_mediation_applications', 0);
    }

    public function test_llca_cannot_be_asked_to_contact_a_party_without_contact_details(): void
    {
        $response = $this->postJson('/api/v1/public/online-mediation-applications', [
            'language' => 'bn',
            'answers' => [
                'p0_type' => 'business',
                'p0_name' => 'Applicant Business Limited',
                'p0_phone' => '০১৭১২৩৪৫৬৭৮',
                'p1_type' => 'bank',
                'p1_name' => 'Example Bank PLC',
                'kind' => 'bizbank',
                'nature' => 'The parties disagree about the outstanding business loan and repayment terms.',
                'proc' => ['notice'],
                'agree' => 'llca',
                'share' => true,
                'mediator' => 'appoint',
                'manner' => 'online',
                'language' => 'bn',
                'd1' => true,
                'd2' => true,
                'd3' => true,
                'sign' => 'Applicant Business Limited',
            ],
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['answers.p1_phone']);

        $this->assertDatabaseCount('online_mediation_applications', 0);
    }
}
