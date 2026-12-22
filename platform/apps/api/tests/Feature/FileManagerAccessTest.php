<?php

namespace Tests\Feature;

use App\Models\CaseDocument;
use App\Models\ClientDocument;
use App\Models\MediationApplicationSubmission;
use App\Models\MediationCase;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FileManagerAccessTest extends TestCase
{
    use RefreshDatabase;

    private function staff(string $role, string $email): User
    {
        return User::query()->forceCreate([
            'name' => 'File Manager '.$role,
            'email' => $email,
            'password' => 'a-long-test-password',
            'role' => $role,
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function test_case_manager_can_list_and_download_permitted_case_documents(): void
    {
        Storage::fake('local');

        $manager = $this->staff('case_manager', 'file-case-manager@example.test');
        $case = MediationCase::query()->create([
            'reference' => 'LLCA-2026-FILE0001',
            'title' => 'File manager case',
            'summary' => 'A confidential case created for file manager access tests.',
            'dispute_category' => 'commercial_dispute',
            'status' => 'under_mediation',
            'confidentiality_level' => 'confidential',
            'created_by' => $manager->id,
        ]);
        $path = 'case-documents/'.$case->id.'/evidence.pdf';
        Storage::disk('local')->put($path, '%PDF-1.4 test file');

        $document = CaseDocument::query()->create([
            'mediation_case_id' => $case->id,
            'uploaded_by' => $manager->id,
            'original_filename' => 'evidence.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => 18,
            'sha256' => hash('sha256', '%PDF-1.4 test file'),
            'document_type' => 'supporting',
            'visibility' => 'staff_only',
            'scan_status' => 'clean',
            'scanned_at' => now(),
        ]);

        $this->actingAs($manager)
            ->getJson('/api/v1/admin/files?kind=case_document')
            ->assertOk()
            ->assertJsonPath('data.data.0.filename', 'evidence.pdf')
            ->assertJsonPath('data.data.0.source_reference', $case->reference);

        $this->get('/api/v1/admin/files/case_document/'.$document->id.'/download')
            ->assertOk()
            ->assertHeader('x-content-type-options', 'nosniff');

        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'file_manager.downloaded',
            'subject_type' => 'CaseDocument',
            'subject_id' => $document->id,
            'user_id' => $manager->id,
        ]);
    }

    public function test_only_privileged_staff_can_view_client_vault_documents(): void
    {
        Storage::fake('local');

        $client = $this->staff('client', 'file-vault-owner@example.test');
        $administrator = $this->staff('admin', 'file-vault-admin@example.test');
        $path = 'client-documents/'.$client->id.'/identity.pdf';
        Storage::disk('local')->put($path, '%PDF-1.4 private client file');

        $document = ClientDocument::query()->create([
            'owner_user_id' => $client->id,
            'uploaded_by' => $client->id,
            'category' => 'identity',
            'title' => 'Identity document',
            'original_filename' => 'identity.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => 28,
            'sha256' => hash('sha256', '%PDF-1.4 private client file'),
            'access_scope' => 'owner',
            'scan_status' => 'clean',
            'scanned_at' => now(),
        ]);

        $this->actingAs($client)->getJson('/api/v1/admin/files')->assertForbidden();

        $this->actingAs($administrator)
            ->getJson('/api/v1/admin/files?kind=client_document')
            ->assertOk()
            ->assertJsonPath('data.data.0.filename', 'identity.pdf');

        $this->get('/api/v1/admin/files/client_document/'.$document->id.'/download')
            ->assertOk();
    }

    public function test_intake_officer_can_list_and_download_clean_submitted_applications(): void
    {
        Storage::fake('local');

        $officer = $this->staff('intake_officer', 'file-intake-officer@example.test');
        $path = 'mediation-application-submissions/LLCA-APP-FILE0001.pdf';
        Storage::disk('local')->put($path, '%PDF-1.4 submitted application');

        $submission = MediationApplicationSubmission::query()->create([
            'reference' => 'LLCA-APP-FILE0001',
            'application_type' => 'one_party',
            'original_filename' => 'signed-application.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => 32,
            'sha256' => hash('sha256', '%PDF-1.4 submitted application'),
            'scan_status' => 'clean',
            'scanned_at' => now(),
            'status' => 'received',
        ]);

        $this->actingAs($officer)
            ->getJson('/api/v1/admin/files?kind=mediation_application_submission')
            ->assertOk()
            ->assertJsonPath('data.data.0.source_reference', $submission->reference);

        $this->get('/api/v1/admin/files/mediation_application_submission/'.$submission->id.'/download')
            ->assertOk();
    }

    public function test_download_is_blocked_for_files_that_have_not_passed_malware_scanning(): void
    {
        Storage::fake('local');

        $manager = $this->staff('case_manager', 'file-pending-scan@example.test');
        $case = MediationCase::query()->create([
            'reference' => 'LLCA-2026-FILE0002',
            'title' => 'Pending scan case',
            'summary' => 'A confidential case created for pending scan tests.',
            'dispute_category' => 'commercial_dispute',
            'status' => 'under_mediation',
            'confidentiality_level' => 'confidential',
            'created_by' => $manager->id,
        ]);
        $path = 'case-documents/'.$case->id.'/pending.pdf';
        Storage::disk('local')->put($path, 'pending malware scan');

        $document = CaseDocument::query()->create([
            'mediation_case_id' => $case->id,
            'uploaded_by' => $manager->id,
            'original_filename' => 'pending.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => 20,
            'sha256' => hash('sha256', 'pending malware scan'),
            'document_type' => 'supporting',
            'visibility' => 'staff_only',
            'scan_status' => 'pending',
        ]);

        $this->actingAs($manager)
            ->get('/api/v1/admin/files/case_document/'.$document->id.'/download')
            ->assertNotFound();
    }
}
