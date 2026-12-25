<?php

namespace Tests\Feature;

use App\Models\AdrRequest;
use App\Models\CasePartnerAssignment;
use App\Models\MediationCase;
use App\Models\Organization;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PlatformManagementAccessTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role, string $email): User
    {
        return User::query()->forceCreate([
            'name' => 'Test '.$role,
            'email' => $email,
            'password' => 'a-long-test-password',
            'role' => $role,
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    private function caseFor(User $creator, string $status = 'under_mediation'): MediationCase
    {
        return MediationCase::query()->create([
            'reference' => 'LLCA-'.strtoupper(substr(sha1(uniqid('', true)), 0, 10)),
            'title' => 'Partner access verification matter',
            'summary' => 'A confidential case summary for access-control tests.',
            'dispute_category' => 'commercial_dispute',
            'status' => $status,
            'confidentiality_level' => 'confidential',
            'created_by' => $creator->id,
        ]);
    }

    public function test_partner_case_access_stops_when_organisation_membership_is_revoked(): void
    {
        $creator = $this->user('case_manager', 'case-manager-platform@example.test');
        $partner = $this->user('partner_user', 'partner-platform@example.test');
        $organisation = Organization::query()->create(['name' => 'Secure Partner Ltd', 'type' => 'partner', 'status' => 'active']);
        $organisation->users()->attach($partner->id, [
            'membership_role' => 'partner_user', 'accepted_at' => now(), 'revoked_at' => null,
        ]);
        $case = $this->caseFor($creator);
        $assignment = CasePartnerAssignment::query()->create([
            'mediation_case_id' => $case->id, 'organization_id' => $organisation->id,
            'partner_user_id' => $partner->id, 'assigned_by' => $creator->id,
            'access_level' => 'shared_documents', 'status' => 'accepted', 'accepted_at' => now(),
        ]);

        $this->actingAs($partner)->getJson('/api/v1/partner/assignments')
            ->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/partner/cases/'.$case->id)->assertOk();

        DB::table('organization_user')->where('organization_id', $organisation->id)->where('user_id', $partner->id)
            ->update(['revoked_at' => now()]);

        $this->getJson('/api/v1/partner/assignments')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/partner/cases/'.$case->id)->assertNotFound();
        $this->getJson('/api/v1/partner/cases/'.$case->id.'/documents/1/download')->assertNotFound();
    }

    public function test_case_manager_can_read_only_eligible_intake_for_case_creation(): void
    {
        $manager = $this->user('case_manager', 'case-manager-intake@example.test');
        $request = AdrRequest::query()->create([
            'reference' => 'ADR-2026-ELIGIBLE001',
            'applicant_type' => 'bank',
            'organisation' => 'Example Bank PLC',
            'applicant_name' => 'Case Applicant',
            'email' => 'case-applicant@example.test',
            'dispute_category' => 'defaulted_loan',
            'summary' => 'A sufficient initial summary for the case creation workflow.',
            'consent_to_contact_at' => now(),
            'status' => 'awaiting_mutual_consent',
        ]);

        $this->actingAs($manager)->getJson('/api/v1/admin/cases/eligible-intake-requests')
            ->assertOk()
            ->assertJsonPath('data.data.0.reference', $request->reference);

        $this->getJson('/api/v1/admin/intake/adr-requests')->assertForbidden();
        $this->patchJson('/api/v1/admin/intake/adr-requests/'.$request->id.'/status', [
            'status' => 'screening',
        ])->assertForbidden();
    }

    public function test_partner_manager_cannot_assign_access_to_a_closed_case(): void
    {
        $manager = $this->user('partner_manager', 'partner-manager-platform@example.test');
        $creator = $this->user('case_manager', 'case-manager-closed@example.test');
        $partner = $this->user('partner_user', 'partner-closed@example.test');
        $organisation = Organization::query()->create(['name' => 'Closed Case Partner Ltd', 'type' => 'partner', 'status' => 'active']);
        $organisation->users()->attach($partner->id, [
            'membership_role' => 'partner_user', 'accepted_at' => now(), 'revoked_at' => null,
        ]);
        $case = $this->caseFor($creator, 'closed');

        $this->actingAs($manager)->postJson('/api/v1/admin/cases/'.$case->id.'/partner-assignments', [
            'organization_id' => $organisation->id,
            'partner_user_id' => $partner->id,
            'access_level' => 'shared_documents',
        ])->assertStatus(409);

        $this->assertDatabaseCount('case_partner_assignments', 0);
    }

    public function test_content_manager_permissions_are_scoped_to_content_type(): void
    {
        $role = Role::query()->where('code', 'content_manager')->firstOrFail();
        $contentPermission = Permission::query()->where('code', 'cms.content.manage')->firstOrFail();
        DB::table('permission_role')->where('role_id', $role->id)->where('permission_id', $contentPermission->id)->delete();
        $editor = $this->user('content_manager', 'page-editor-platform@example.test');

        $this->actingAs($editor)->getJson('/api/v1/admin/cms/entries?type=page')->assertOk();
        $this->getJson('/api/v1/admin/cms/entries?type=insight')->assertForbidden();
        $this->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'page', 'locale' => 'en', 'slug' => 'staff-page',
            'title' => 'Staff page', 'body' => 'Page body', 'status' => 'draft',
        ])->assertCreated();
        $this->postJson('/api/v1/admin/cms/entries', [
            'content_type' => 'insight', 'locale' => 'en', 'slug' => 'staff-insight',
            'title' => 'Staff insight', 'body' => 'Insight body', 'status' => 'draft',
        ])->assertForbidden();
    }

    public function test_content_manager_can_upload_cms_editor_images(): void
    {
        Storage::fake('public');
        $editor = $this->user('content_manager', 'cms-media-image@example.test');

        $response = $this->actingAs($editor)->post('/api/v1/admin/cms/media', [
            'kind' => 'image',
            'file' => UploadedFile::fake()->image('brief.png'),
        ], ['Accept' => 'application/json']);

        $response->assertCreated()->assertJsonPath('data.kind', 'image');
        $path = ltrim(str_replace('/storage/', '', (string) $response->json('data.url')), '/');
        $this->assertStringStartsWith('cms/editor/images/', $path);
        Storage::disk('public')->assertExists($path);
        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'cms.editor_image.uploaded',
            'subject_type' => null,
            'subject_id' => null,
        ]);
    }

    public function test_content_manager_can_upload_cms_editor_videos(): void
    {
        Storage::fake('public');
        $editor = $this->user('content_manager', 'cms-media-video@example.test');

        $response = $this->actingAs($editor)->post('/api/v1/admin/cms/media', [
            'kind' => 'video',
            'file' => UploadedFile::fake()->create('brief.mp4', 1024, 'video/mp4'),
        ], ['Accept' => 'application/json']);

        $response->assertCreated()->assertJsonPath('data.kind', 'video');
        $path = ltrim(str_replace('/storage/', '', (string) $response->json('data.url')), '/');
        $this->assertStringStartsWith('cms/editor/videos/', $path);
        Storage::disk('public')->assertExists($path);
        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'cms.editor_video.uploaded',
            'subject_type' => null,
            'subject_id' => null,
        ]);
    }

    public function test_cms_rejects_duplicate_slugs_for_the_same_type_and_locale(): void
    {
        $editor = $this->user('content_manager', 'cms-editor-platform@example.test');
        $payload = [
            'content_type' => 'insight', 'locale' => 'en', 'slug' => 'duplicate-insight',
            'title' => 'Duplicate insight', 'body' => 'A published or draft entry.', 'status' => 'draft',
        ];

        $this->actingAs($editor)->postJson('/api/v1/admin/cms/entries', $payload)->assertCreated();
        $this->postJson('/api/v1/admin/cms/entries', $payload)->assertUnprocessable()->assertJsonValidationErrors(['slug']);
        $this->assertDatabaseCount('content_entries', 1);
    }

    public function test_user_manager_cannot_assign_staff_roles_through_the_api(): void
    {
        $manager = $this->user('user_manager', 'user-manager-role-assign@example.test');

        $this->actingAs($manager)->postJson('/api/v1/admin/users', [
            'name' => 'Unauthorised Case Manager',
            'email' => 'unauthorised-case-manager@example.test',
            'role' => 'case_manager',
            'password' => 'a-strong-password-longer-than-14',
            'password_confirmation' => 'a-strong-password-longer-than-14',
        ])->assertForbidden();

        $this->assertDatabaseMissing('users', ['email' => 'unauthorised-case-manager@example.test']);
    }

    public function test_user_manager_cannot_disable_privileged_administrator_accounts(): void
    {
        $manager = $this->user('user_manager', 'user-manager-disable-admin@example.test');
        $administrator = $this->user('admin', 'protected-admin@example.test');

        $this->actingAs($manager)->patchJson('/api/v1/admin/users/'.$administrator->id, [
            'is_active' => false,
        ])->assertForbidden();

        $this->assertDatabaseHas('users', ['id' => $administrator->id, 'is_active' => true]);
    }

    public function test_user_manager_cannot_read_or_update_settings_outside_its_permissions(): void
    {
        $manager = $this->user('user_manager', 'user-manager-settings@example.test');

        $this->actingAs($manager)->getJson('/api/v1/admin/settings')
            ->assertOk()->assertJsonPath('meta.groups', []);
        $this->patchJson('/api/v1/admin/settings', [
            'settings' => ['company.address' => 'Unauthorised address change'],
        ])->assertForbidden();

        $this->assertDatabaseMissing('site_settings', [
            'setting_key' => 'company.address',
            'value' => json_encode('Unauthorised address change'),
        ]);
    }
}
