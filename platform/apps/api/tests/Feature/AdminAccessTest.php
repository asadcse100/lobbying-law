<?php

namespace Tests\Feature;

use App\Models\AdrRequest;
use App\Models\AdminAuditLog;
use App\Models\Enquiry;
use App\Models\FeeQuoteRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    private function confirmedStaff(string $email = 'intake@example.test', string $role = 'intake_officer'): User
    {
        return User::query()->forceCreate([
            'name' => 'Test Intake Officer',
            'email' => $email,
            'password' => 'a-long-test-password',
            'role' => $role,
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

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

    public function test_inactive_staff_cannot_login(): void
    {
        User::query()->create([
            'name' => 'Disabled Staff',
            'email' => 'disabled@example.test',
            'password' => 'a-long-test-password',
            'role' => 'admin',
            'is_active' => false,
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'disabled@example.test',
            'password' => 'a-long-test-password',
        ])->assertUnprocessable();

        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_inactive_staff_session_cannot_access_admin_data(): void
    {
        $user = User::query()->forceCreate([
            'name' => 'Disabled Staff',
            'email' => 'disabled@example.test',
            'password' => 'a-long-test-password',
            'role' => 'admin',
            'is_active' => false,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);

        $this->actingAs($user)->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
    }

    public function test_confirmed_admin_can_update_initial_adr_intake_status_and_it_is_audited(): void
    {
        $user = $this->confirmedStaff();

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

    public function test_terminal_adr_intake_status_cannot_be_reopened(): void
    {
        $user = $this->confirmedStaff();

        $request = AdrRequest::query()->create([
            'reference' => 'ADR-2026-TERM1234',
            'applicant_type' => 'bank',
            'organisation' => 'Example Bank PLC',
            'applicant_name' => 'Test Officer',
            'email' => 'officer@example.test',
            'dispute_category' => 'defaulted_loan',
            'summary' => 'A sufficient initial summary for a terminal request.',
            'consent_to_contact_at' => now(),
            'status' => 'declined',
        ]);

        $this->actingAs($user)
            ->patchJson('/api/v1/admin/intake/adr-requests/'.$request->id.'/status', [
                'status' => 'screening',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status']);

        $this->assertDatabaseHas('adr_requests', [
            'id' => $request->id,
            'status' => 'declined',
        ]);
    }

    public function test_admin_can_review_enquiry_and_fee_quote_queues_with_audited_status_changes(): void
    {
        $user = $this->confirmedStaff();

        $enquiry = Enquiry::query()->create([
            'reference' => 'ENQ-2026-TEST001',
            'name' => 'Example Contact',
            'email' => 'contact@example.test',
            'subject' => 'ADR information',
            'message' => 'Please contact our organisation about the ADR process.',
            'status' => 'new',
        ]);

        $quote = FeeQuoteRequest::query()->create([
            'reference' => 'FEE-2026-TEST001',
            'name' => 'Example Contact',
            'email' => 'contact@example.test',
            'dispute_type' => 'bank_recovery',
            'status' => 'new',
        ]);

        $this->actingAs($user)
            ->getJson('/api/v1/admin/intake/enquiries?search=Example')
            ->assertOk()
            ->assertJsonPath('data.data.0.reference', 'ENQ-2026-TEST001');

        $this->getJson('/api/v1/admin/intake/fee-quotes?status=new')
            ->assertOk()
            ->assertJsonPath('data.data.0.reference', 'FEE-2026-TEST001');

        $this->patchJson('/api/v1/admin/intake/enquiries/'.$enquiry->id.'/status', ['status' => 'in_progress'])
            ->assertOk()
            ->assertJsonPath('data.status', 'in_progress');

        $this->patchJson('/api/v1/admin/intake/fee-quotes/'.$quote->id.'/status', ['status' => 'reviewing'])
            ->assertOk()
            ->assertJsonPath('data.status', 'reviewing');

        $this->assertSame(2, AdminAuditLog::query()->where('user_id', $user->id)->count());
    }

    public function test_formal_case_routes_are_scoped_to_case_manager_roles(): void
    {
        $router = app('router');

        $caseRoute = $router->getRoutes()->match(
            Illuminate\Http\Request::create('/api/v1/admin/cases', 'GET'),
        );
        $intakeRoute = $router->getRoutes()->match(
            Illuminate\Http\Request::create('/api/v1/admin/intake/adr-requests', 'GET'),
        );

        $this->assertContains(
            'role:super_admin,admin,case_manager',
            $caseRoute->gatherMiddleware(),
        );
        $this->assertContains(
            'role:super_admin,admin,intake_officer,case_manager,compliance_officer',
            $intakeRoute->gatherMiddleware(),
        );
    }

}
