<?php

namespace Tests\Feature;

use App\Models\Enquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminEnquiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_only_admin_api_login_is_not_exposed(): void
    {
        $this->postJson('/api/v1/admin/session', [
            'email' => 'staff@example.com',
            'password' => 'password',
        ])->assertMethodNotAllowed();
    }

    public function test_staff_can_list_enquiries(): void
    {
        $staff = User::factory()->staff()->create();
        Enquiry::query()->create($this->enquiryData());

        Sanctum::actingAs($staff, ['enquiries:read']);

        $this->getJson('/api/v1/admin/enquiries')
            ->assertOk()
            ->assertJsonPath('total', 1);
    }

    public function test_content_editor_staff_cannot_view_client_enquiries(): void
    {
        $contentEditor = User::factory()->staff('content_editor')->create();

        Sanctum::actingAs($contentEditor, ['enquiries:read']);

        $this->getJson('/api/v1/admin/enquiries')->assertForbidden();
    }

    public function test_non_staff_cannot_access_the_crm(): void
    {
        $client = User::factory()->create();

        Sanctum::actingAs($client);

        $this->getJson('/api/v1/admin/enquiries')->assertForbidden();
    }

    public function test_authorized_staff_can_change_status_and_history_is_recorded(): void
    {
        $manager = User::factory()->staff('client_manager')->create();
        $enquiry = Enquiry::query()->create($this->enquiryData());

        Sanctum::actingAs($manager, ['enquiries:read', 'enquiries:manage']);

        $this->patchJson('/api/v1/admin/enquiries/'.$enquiry->id.'/status', [
            'status' => 'in_review',
            'reason' => 'Assigned for initial review.',
        ])->assertOk()->assertJsonPath('data.status', 'in_review');

        $this->assertDatabaseHas('enquiry_status_histories', [
            'enquiry_id' => $enquiry->id,
            'from_status' => 'new',
            'to_status' => 'in_review',
            'changed_by' => $manager->id,
        ]);

        $this->assertDatabaseHas('audit_events', [
            'action' => 'crm.enquiry.status_changed',
            'actor_user_id' => $manager->id,
        ]);
    }

    public function test_legal_reviewer_cannot_change_enquiry_status(): void
    {
        $reviewer = User::factory()->staff('legal_reviewer')->create();
        $enquiry = Enquiry::query()->create($this->enquiryData());

        Sanctum::actingAs($reviewer, ['enquiries:read']);

        $this->patchJson('/api/v1/admin/enquiries/'.$enquiry->id.'/status', [
            'status' => 'qualified',
        ])->assertForbidden();
    }

    private function enquiryData(): array
    {
        return [
            'reference' => 'LL-261213-TEST01',
            'name' => 'Alex Morgan',
            'email' => 'alex@example.com',
            'service_category' => 'legal_advisory',
            'message' => 'Please contact me to discuss a legal advisory matter.',
            'preferred_language' => 'en',
            'privacy_consent_at' => now(),
            'privacy_policy_version' => 'test',
            'status' => 'new',
            'priority' => 'normal',
            'email_hash' => hash('sha256', 'alex@example.com'),
            'message_hash' => hash('sha256', 'test-message'),
        ];
    }
}
