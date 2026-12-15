<?php

namespace Tests\Feature;

use App\Models\AdrRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dashboard_requires_authentication(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
    }

    public function test_admin_dashboard_requires_confirmed_two_factor_authentication(): void
    {
        $user = User::query()->create([
            'name' => 'Test Intake Officer',
            'email' => 'intake@example.test',
            'password' => 'a-long-test-password',
            'role' => 'intake_officer',
            'is_active' => true,
        ]);

        $this->actingAs($user)->getJson('/api/v1/admin/dashboard')->assertForbidden();
    }

    public function test_confirmed_admin_can_update_initial_adr_intake_status_and_it_is_audited(): void
    {
        $user = User::query()->forceCreate([
            'name' => 'Test Intake Officer',
            'email' => 'intake@example.test',
            'password' => 'a-long-test-password',
            'role' => 'intake_officer',
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);

        $request = AdrRequest::query()->create([
            'reference' => 'ADR-2026-TEST1234',
            'applicant_type' => 'bank',
            'organisation' => 'Example Bank PLC',
            'applicant_name' => 'Test Officer',
            'email' => 'officer@example.test',
            'dispute_category' => 'defaulted_loan',
            'summary' => 'A sufficient initial summary for an ADR request.',
            'consent_to_contact_at' => now(),
            'status' => 'received',
        ]);

        $this->actingAs($user)
            ->patchJson('/api/v1/admin/intake/adr-requests/'.$request->id.'/status', [
                'status' => 'screening',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'screening');

        $this->assertDatabaseHas('adr_requests', [
            'id' => $request->id,
            'status' => 'screening',
        ]);

        $this->assertDatabaseHas('admin_audit_logs', [
            'user_id' => $user->id,
            'action' => 'adr_request.status_updated',
            'subject_type' => AdrRequest::class,
            'subject_id' => $request->id,
        ]);
    }
}
