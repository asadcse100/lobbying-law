<?php

namespace Tests\Feature;

use App\Models\CaseConsent;
use App\Models\CaseDocument;
use App\Models\CaseMember;
use App\Models\CaseParty;
use App\Models\MediationCase;
use App\Models\OnlineMediationApplication;
use App\Models\PortalInvitation;
use App\Models\User;
use App\Services\ClamAvDocumentScanner;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class SecureCasePortalTest extends TestCase
{
    use RefreshDatabase;

    private function staff(): User
    {
        return User::query()->forceCreate([
            'name' => 'Case Manager',
            'email' => 'case.manager@example.test',
            'password' => 'a-long-test-password',
            'role' => 'case_manager',
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    private function portalUser(string $email = 'borrower@example.test', string $role = 'borrower', bool $mfa = true): User
    {
        return User::query()->forceCreate([
            'name' => 'Portal User',
            'email' => $email,
            'password' => 'a-long-test-password',
            'role' => $role,
            'is_active' => true,
            'two_factor_secret' => $mfa ? 'test-secret' : null,
            'two_factor_confirmed_at' => $mfa ? now() : null,
        ]);
    }

    private function caseRecord(User $staff): MediationCase
    {
        return MediationCase::query()->create([
            'reference' => 'LLCA-2026-'.strtoupper(substr(sha1((string) random_int(1, 999999)), 0, 8)),
            'title' => 'Example bank recovery dispute',
            'summary' => 'Confidential initial summary of a bank recovery matter.',
            'dispute_category' => 'defaulted_loan',
            'status' => 'consent_pending',
            'confidentiality_level' => 'confidential',
            'created_by' => $staff->id,
        ]);
    }

    private function party(MediationCase $case, string $name, string $email, string $type, ?User $user = null): CaseParty
    {
        return CaseParty::query()->create([
            'mediation_case_id' => $case->id,
            'user_id' => $user?->id,
            'party_type' => $type,
            'is_institution' => in_array($type, ['bank', 'finance_company', 'government'], true),
            'name' => $name,
            'email' => $email,
            'consent_required' => true,
        ]);
    }


    private function addInstitutionConsentEvidence(User $staff, MediationCase $case): void
    {
        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/institution-consent', [
                'confirmation_reference' => 'LLCA-BOARD-CONSENT-001',
            ])
            ->assertOk();

        CaseDocument::query()->create([
            'mediation_case_id' => $case->id,
            'uploaded_by' => $staff->id,
            'original_filename' => 'institution-consent.pdf',
            'storage_path' => 'case-documents/'.$case->id.'/institution-consent.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => 1024,
            'sha256' => hash('sha256', 'institution consent'),
            'document_type' => 'institution_consent',
            'visibility' => 'staff_only',
            'scan_status' => 'clean',
            'scanned_at' => now(),
        ]);
    }

    private function addPartyConsent(MediationCase $case, CaseParty $party, User $signer): void
    {
        CaseConsent::query()->create([
            'mediation_case_id' => $case->id,
            'case_party_id' => $party->id,
            'signed_by_user_id' => $signer->id,
            'consent_type' => 'mediation',
            'decision' => 'granted',
            'terms_version' => 'test-v1',
            'terms_sha256' => hash('sha256', 'test terms'),
            'terms_snapshot' => 'Test bilingual consent text.',
            'signature_method' => 'authenticated_portal',
            'signed_at' => now(),
        ]);
    }

    private function acceptedMember(MediationCase $case, User $user, string $role, ?CaseParty $party = null): CaseMember
    {
        return CaseMember::query()->create([
            'mediation_case_id' => $case->id,
            'user_id' => $user->id,
            'case_party_id' => $party?->id,
            'membership_role' => $role,
            'access_level' => 'standard',
            'invited_at' => now(),
            'accepted_at' => now(),
        ]);
    }

    public function test_portal_case_reads_are_limited_to_accepted_case_membership(): void
    {
        $staff = $this->staff();
        $user = $this->portalUser();
        $assigned = $this->caseRecord($staff);
        $other = $this->caseRecord($staff);

        $this->acceptedMember($assigned, $user, 'borrower');

        $this->actingAs($user)->getJson('/api/v1/portal/cases/'.$assigned->id)
            ->assertOk()
            ->assertJsonPath('data.reference', $assigned->reference);

        $this->getJson('/api/v1/portal/cases/'.$other->id)->assertNotFound();
    }

    public function test_portal_case_reads_require_confirmed_mfa(): void
    {
        $staff = $this->staff();
        $user = $this->portalUser('unverified@example.test', 'borrower', false);
        $case = $this->caseRecord($staff);
        $this->acceptedMember($case, $user, 'borrower');

        $this->actingAs($user)->getJson('/api/v1/portal/cases/'.$case->id)->assertForbidden();
    }

    public function test_portal_party_can_record_only_its_authenticated_consent_and_it_is_audited(): void
    {
        config([
            'adr.consent_terms_approved' => true,
            'adr.consent_terms_version' => 'test-approved-v1',
            'adr.consent_terms_en' => 'Approved English consent text.',
            'adr.consent_terms_bn' => 'অনুমোদিত বাংলা সম্মতির শর্ত।',
        ]);

        $staff = $this->staff();
        $borrower = $this->portalUser();
        $case = $this->caseRecord($staff);
        $party = $this->party($case, 'Example Borrower', $borrower->email, 'borrower', $borrower);
        $this->acceptedMember($case, $borrower, 'borrower', $party);

        $this->actingAs($borrower)
            ->postJson('/api/v1/portal/cases/'.$case->id.'/consent', ['decision' => 'granted'])
            ->assertCreated()
            ->assertJsonPath('data.decision', 'granted');

        $this->assertDatabaseHas('case_consents', [
            'mediation_case_id' => $case->id,
            'case_party_id' => $party->id,
            'signed_by_user_id' => $borrower->id,
            'decision' => 'granted',
            'terms_version' => 'test-approved-v1',
            'terms_snapshot' => "Approved English consent text.\nঅনুমোদিত বাংলা সম্মতির শর্ত।",
            'signature_method' => 'authenticated_portal',
        ]);

        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'case_consent.recorded',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }

    public function test_consent_is_disabled_until_approved_terms_are_configured(): void
    {
        config(['adr.consent_terms_approved' => false]);
        $staff = $this->staff();
        $borrower = $this->portalUser();
        $case = $this->caseRecord($staff);
        $party = $this->party($case, 'Example Borrower', $borrower->email, 'borrower', $borrower);
        $this->acceptedMember($case, $borrower, 'borrower', $party);

        $this->actingAs($borrower)
            ->postJson('/api/v1/portal/cases/'.$case->id.'/consent', ['decision' => 'granted'])
            ->assertStatus(503);

        $this->assertDatabaseCount('case_consents', 0);
    }

    public function test_case_registration_requires_institution_consent_evidence(): void
    {
        $staff = $this->staff();
        $borrower = $this->portalUser('evidence.borrower@example.test', 'borrower');
        $bank = $this->portalUser('evidence.bank@example.test', 'bank_representative');
        $case = $this->caseRecord($staff);
        $borrowerParty = $this->party($case, 'Evidence Borrower', $borrower->email, 'borrower', $borrower);
        $bankParty = $this->party($case, 'Evidence Bank', $bank->email, 'bank', $bank);
        $this->addPartyConsent($case, $borrowerParty, $borrower);
        $this->addPartyConsent($case, $bankParty, $bank);

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/institution-consent', [
                'confirmation_reference' => 'LLCA-BOARD-CONSENT-001',
            ])
            ->assertOk();

        $this->postJson('/api/v1/admin/cases/'.$case->id.'/register')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['institution_consent_evidence']);

        $this->assertSame('consent_pending', $case->fresh()->status);
    }

    public function test_case_registration_requires_every_party_consent(): void
    {
        $staff = $this->staff();
        $borrower = $this->portalUser();
        $bank = $this->portalUser('bank@example.test', 'bank_representative');
        $case = $this->caseRecord($staff);
        $borrowerParty = $this->party($case, 'Example Borrower', $borrower->email, 'borrower', $borrower);
        $bankParty = $this->party($case, 'Example Bank', $bank->email, 'bank', $bank);

        $this->addInstitutionConsentEvidence($staff, $case);
        $this->addPartyConsent($case, $borrowerParty, $borrower);

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/register')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['mutual_consent']);

        $this->assertSame('consent_pending', $case->fresh()->status);
    }

    public function test_case_registers_after_institution_evidence_and_all_party_consents(): void
    {
        $staff = $this->staff();
        $borrower = $this->portalUser();
        $bank = $this->portalUser('bank@example.test', 'bank_representative');
        $case = $this->caseRecord($staff);
        $borrowerParty = $this->party($case, 'Example Borrower', $borrower->email, 'borrower', $borrower);
        $bankParty = $this->party($case, 'Example Bank', $bank->email, 'bank', $bank);

        $this->addInstitutionConsentEvidence($staff, $case);
        $this->addPartyConsent($case, $borrowerParty, $borrower);
        $this->addPartyConsent($case, $bankParty, $bank);

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/register')
            ->assertOk()
            ->assertJsonPath('data.status', 'registered');

        $this->assertNotNull($case->fresh()->registered_at);
        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'mediation_case.registered',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }

    public function test_invitation_acceptance_activates_account_and_is_single_use(): void
    {
        $staff = $this->staff();
        $user = User::query()->forceCreate([
            'name' => 'Invited Borrower',
            'email' => 'invited@example.test',
            'password' => 'a-random-temporary-password',
            'role' => 'borrower',
            'is_active' => false,
            'portal_activation_pending' => true,
        ]);
        $case = $this->caseRecord($staff);
        $member = CaseMember::query()->create([
            'mediation_case_id' => $case->id,
            'user_id' => $user->id,
            'membership_role' => 'borrower',
            'access_level' => 'standard',
            'invited_at' => now(),
        ]);
        $token = str_repeat('a', 64);
        $invitation = PortalInvitation::query()->create([
            'mediation_case_id' => $case->id,
            'case_member_id' => $member->id,
            'created_by' => $staff->id,
            'token_sha256' => hash('sha256', $token),
            'expires_at' => now()->addHours(72),
        ]);

        $preview = $this->postJson('/api/v1/portal/invitations/preview', ['token' => $token])
            ->assertOk()
            ->assertJsonPath('data.password_required', true);

        $preview->assertHeader('Cache-Control', 'max-age=0, no-store, private')
            ->assertHeader('Referrer-Policy', 'no-referrer');

        $this->postJson('/api/v1/portal/invitations/accept', [
            'token' => $token,
            'password' => 'a-strong-new-password',
            'password_confirmation' => 'a-strong-new-password',
        ])->assertOk();

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'is_active' => true,
            'portal_activation_pending' => false,
        ]);
        $this->assertDatabaseHas('case_members', ['id' => $member->id, 'accepted_at' => $member->fresh()->accepted_at]);

        $this->postJson('/api/v1/portal/invitations/accept', ['token' => $token])->assertNotFound();
        $this->assertNotNull($invitation->fresh()->accepted_at);
        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'portal_invitation.accepted',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }

    public function test_mediator_cannot_see_case_summary_or_documents_before_appointment_acceptance(): void
    {
        $staff = $this->staff();
        $mediator = $this->portalUser('mediator@example.test', 'mediator');
        $case = $this->caseRecord($staff);
        $case->forceFill(['status' => 'registered', 'registered_at' => now()])->save();
        $this->acceptedMember($case, $mediator, 'mediator');
        CaseDocument::query()->create([
            'mediation_case_id' => $case->id,
            'uploaded_by' => $staff->id,
            'original_filename' => 'confidential.pdf',
            'storage_path' => 'case-documents/'.$case->id.'/confidential.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => 100,
            'sha256' => hash('sha256', 'confidential'),
            'document_type' => 'supporting',
            'visibility' => 'case_members',
            'scan_status' => 'clean',
            'scanned_at' => now(),
        ]);

        $this->actingAs($mediator)->getJson('/api/v1/portal/cases/'.$case->id)
            ->assertOk()
            ->assertJsonPath('data.summary', null)
            ->assertJsonPath('data.documents', []);

        $this->postJson('/api/v1/portal/cases/'.$case->id.'/conflict-declaration', [
            'declaration' => 'no_conflict',
        ])->assertCreated();
    }

    public function test_document_upload_fails_closed_when_malware_scanner_is_unavailable(): void
    {
        Storage::fake('local');
        $staff = $this->staff();
        $borrower = $this->portalUser();
        $case = $this->caseRecord($staff);
        $case->forceFill(['status' => 'registered', 'registered_at' => now()])->save();
        $this->acceptedMember($case, $borrower, 'borrower');

        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('unavailable');
        });

        $file = UploadedFile::fake()->createWithContent(
            'evidence.pdf',
            "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF",
        );

        $this->actingAs($borrower)
            ->post('/api/v1/portal/cases/'.$case->id.'/documents', [
                'document' => $file,
                'document_type' => 'supporting',
            ], ['Accept' => 'application/json'])
            ->assertStatus(503);

        $this->assertDatabaseCount('case_documents', 0);
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_clean_scanned_document_is_stored_privately_and_downloaded_through_authorised_route(): void
    {
        Storage::fake('local');
        $staff = $this->staff();
        $borrower = $this->portalUser();
        $case = $this->caseRecord($staff);
        $case->forceFill(['status' => 'registered', 'registered_at' => now()])->save();
        $this->acceptedMember($case, $borrower, 'borrower');

        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('clean');
        });

        $file = UploadedFile::fake()->createWithContent(
            'evidence.pdf',
            "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF",
        );

        $response = $this->actingAs($borrower)
            ->post('/api/v1/portal/cases/'.$case->id.'/documents', [
                'document' => $file,
                'document_type' => 'supporting',
            ], ['Accept' => 'application/json']);

        $response->assertCreated()->assertJsonPath('data.scan_status', 'clean');
        $documentId = $response->json('data.id');
        $document = CaseDocument::query()->findOrFail($documentId);

        $this->assertTrue(Storage::disk('local')->exists($document->storage_path));
        $this->assertDatabaseHas('case_documents', [
            'id' => $documentId,
            'visibility' => 'case_members',
            'scan_status' => 'clean',
        ]);

        $this->get('/api/v1/portal/cases/'.$case->id.'/documents/'.$documentId.'/download')
            ->assertOk()
            ->assertDownload('evidence.pdf');

        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'case_document.downloaded',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }

    public function test_settled_outcome_requires_clean_agreement_document_and_closes_case(): void
    {
        $staff = $this->staff();
        $case = $this->caseRecord($staff);
        $case->forceFill(['status' => 'registered', 'registered_at' => now()])->save();

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/outcome', [
                'outcome_type' => 'settled',
                'outcome_summary' => 'The parties recorded a full settlement on mutually accepted terms.',
                'agreement_reference' => 'SETTLEMENT-2026-001',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['agreement_reference']);

        CaseDocument::query()->create([
            'mediation_case_id' => $case->id,
            'uploaded_by' => $staff->id,
            'original_filename' => 'settlement-agreement.pdf',
            'storage_path' => 'case-documents/'.$case->id.'/settlement-agreement.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => 2048,
            'sha256' => hash('sha256', 'signed settlement agreement'),
            'document_type' => 'settlement_agreement',
            'visibility' => 'case_members',
            'scan_status' => 'clean',
            'scanned_at' => now(),
        ]);

        $this->postJson('/api/v1/admin/cases/'.$case->id.'/outcome', [
            'outcome_type' => 'settled',
            'outcome_summary' => 'The parties recorded a full settlement on mutually accepted terms.',
            'agreement_reference' => 'SETTLEMENT-2026-001',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'settled');

        $this->assertDatabaseHas('mediation_cases', ['id' => $case->id, 'status' => 'settled']);
        $this->assertDatabaseHas('case_outcomes', [
            'mediation_case_id' => $case->id,
            'outcome_type' => 'settled',
            'agreement_reference' => 'SETTLEMENT-2026-001',
        ]);

        $this->postJson('/api/v1/admin/cases/'.$case->id.'/outcome', [
            'outcome_type' => 'settled',
            'outcome_summary' => 'The parties recorded a full settlement on mutually accepted terms.',
            'agreement_reference' => 'SETTLEMENT-2026-001',
        ])->assertStatus(409);
    }


    public function test_party_documents_are_not_visible_or_downloadable_before_case_registration(): void
    {
        $staff = $this->staff();
        $borrower = $this->portalUser();
        $case = $this->caseRecord($staff);
        $this->acceptedMember($case, $borrower, 'borrower');

        $document = CaseDocument::query()->create([
            'mediation_case_id' => $case->id,
            'uploaded_by' => $staff->id,
            'original_filename' => 'pre-registration.pdf',
            'storage_path' => 'case-documents/'.$case->id.'/pre-registration.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => 100,
            'sha256' => hash('sha256', 'pre registration'),
            'document_type' => 'supporting',
            'visibility' => 'case_members',
            'scan_status' => 'clean',
            'scanned_at' => now(),
        ]);

        $this->actingAs($borrower)
            ->getJson('/api/v1/portal/cases/'.$case->id)
            ->assertOk()
            ->assertJsonPath('data.documents', []);

        $this->getJson('/api/v1/portal/cases/'.$case->id.'/documents/'.$document->id.'/download')
            ->assertNotFound();
    }


    public function test_mediation_cannot_commence_until_mediator_accepts_appointment(): void
    {
        $staff = $this->staff();
        $case = $this->caseRecord($staff);
        $case->forceFill(['status' => 'registered', 'registered_at' => now()])->save();

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/commence')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['mediator']);

        $mediator = $this->portalUser('appointed.mediator@example.test', 'mediator');
        $this->acceptedMember($case, $mediator, 'mediator');

        \App\Models\MediatorConflictDeclaration::query()->create([
            'mediation_case_id' => $case->id,
            'mediator_user_id' => $mediator->id,
            'declaration' => 'no_conflict',
            'declared_at' => now(),
        ]);

        \App\Models\MediatorAppointment::query()->create([
            'mediation_case_id' => $case->id,
            'mediator_user_id' => $mediator->id,
            'proposed_by_user_id' => $staff->id,
            'status' => 'proposed',
            'conflict_cleared_at' => now(),
        ]);

        $case->forceFill(['status' => 'mediator_selection'])->save();

        $this->actingAs($mediator)
            ->postJson('/api/v1/portal/cases/'.$case->id.'/appointment/accept')
            ->assertOk()
            ->assertJsonPath('data.status', 'accepted');

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/commence')
            ->assertOk()
            ->assertJsonPath('data.status', 'under_mediation');

        $this->assertNotNull($case->fresh()->mediation_started_at);
        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'mediation_case.commenced',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }


    public function test_reinviting_a_revoked_case_member_revokes_old_unused_token(): void
    {
        Mail::fake();
        $staff = $this->staff();
        $existingUser = $this->portalUser('reinvite.borrower@example.test', 'borrower');
        $case = $this->caseRecord($staff);
        $party = $this->party($case, 'Reinvite Borrower', $existingUser->email, 'borrower', $existingUser);

        $member = CaseMember::query()->create([
            'mediation_case_id' => $case->id,
            'user_id' => $existingUser->id,
            'case_party_id' => $party->id,
            'membership_role' => 'borrower',
            'access_level' => 'standard',
            'invited_at' => now()->subDay(),
            'revoked_at' => now()->subHour(),
        ]);

        $oldToken = str_repeat('c', 64);
        $oldInvitation = PortalInvitation::query()->create([
            'mediation_case_id' => $case->id,
            'case_member_id' => $member->id,
            'created_by' => $staff->id,
            'token_sha256' => hash('sha256', $oldToken),
            'expires_at' => now()->addHours(24),
        ]);

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/invitations', [
                'membership_role' => 'borrower',
                'case_party_id' => $party->id,
            ])
            ->assertCreated();

        $this->assertNotNull($oldInvitation->fresh()->revoked_at);
        $this->postJson('/api/v1/portal/invitations/preview', ['token' => $oldToken])->assertNotFound();
        $this->assertDatabaseHas('case_members', [
            'id' => $member->id,
            'revoked_at' => null,
            'accepted_at' => null,
        ]);
    }


    public function test_revoked_member_loses_case_access_immediately(): void
    {
        $staff = $this->staff();
        $borrower = $this->portalUser();
        $case = $this->caseRecord($staff);
        $this->acceptedMember($case, $borrower, 'borrower');

        $this->actingAs($staff)
            ->deleteJson('/api/v1/admin/cases/'.$case->id.'/members/'.$case->members()->firstOrFail()->id)
            ->assertOk();

        $this->assertNotNull($case->members()->firstOrFail()->revoked_at);
        $this->actingAs($borrower)
            ->getJson('/api/v1/portal/cases/'.$case->id)
            ->assertNotFound();

        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'case_member.revoked',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }

    public function test_revoking_appointed_mediator_ends_appointment_and_returns_case_to_mediator_selection(): void
    {
        $staff = $this->staff();
        $mediator = $this->portalUser('revoke.mediator@example.test', 'mediator');
        $case = $this->caseRecord($staff);
        $case->forceFill([
            'status' => 'under_mediation',
            'registered_at' => now(),
            'mediation_started_at' => now(),
        ])->save();

        $member = $this->acceptedMember($case, $mediator, 'mediator');
        $appointment = \App\Models\MediatorAppointment::query()->create([
            'mediation_case_id' => $case->id,
            'mediator_user_id' => $mediator->id,
            'proposed_by_user_id' => $staff->id,
            'status' => 'accepted',
            'conflict_cleared_at' => now(),
            'accepted_at' => now(),
            'appointed_at' => now(),
        ]);

        $this->actingAs($staff)
            ->deleteJson('/api/v1/admin/cases/'.$case->id.'/members/'.$member->id)
            ->assertOk();

        $this->assertDatabaseHas('mediator_appointments', [
            'id' => $appointment->id,
            'status' => 'ended',
        ]);
        $this->assertDatabaseHas('mediation_cases', [
            'id' => $case->id,
            'status' => 'mediator_selection',
        ]);
        $this->actingAs($mediator)
            ->getJson('/api/v1/portal/cases/'.$case->id)
            ->assertNotFound();
    }

    public function test_email_delivery_failure_revokes_the_new_invitation_and_case_membership(): void
    {
        $staff = $this->staff();
        $case = $this->caseRecord($staff);
        $party = $this->party($case, 'New Borrower', 'new.borrower@example.test', 'borrower');

        Mail::shouldReceive('raw')
            ->once()
            ->andThrow(new \RuntimeException('SMTP unavailable'));

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/invitations', [
                'membership_role' => 'borrower',
                'case_party_id' => $party->id,
            ])
            ->assertStatus(503);

        $member = CaseMember::query()
            ->where('mediation_case_id', $case->id)
            ->where('case_party_id', $party->id)
            ->firstOrFail();

        $this->assertNotNull($member->revoked_at);
        $this->assertDatabaseHas('portal_invitations', [
            'case_member_id' => $member->id,
        ]);
        $this->assertNotNull(PortalInvitation::query()->where('case_member_id', $member->id)->firstOrFail()->revoked_at);
        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'portal_invitation.delivery_failed',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }

    public function test_invitation_preview_no_longer_accepts_token_in_get_query_string(): void
    {
        $this->getJson('/api/v1/portal/invitations/preview?token='.str_repeat('a', 64))
            ->assertStatus(405);
    }


    public function test_last_hearing_completion_reconciles_case_state_without_falsely_commencing_mediation(): void
    {
        $staff = $this->staff();
        $case = $this->caseRecord($staff);
        $case->forceFill([
            'status' => 'scheduled',
            'registered_at' => now(),
        ])->save();

        $hearing = \App\Models\CaseHearing::query()->create([
            'mediation_case_id' => $case->id,
            'created_by' => $staff->id,
            'title' => 'Pre-commencement procedural session',
            'starts_at' => now()->addDay(),
            'duration_minutes' => 60,
            'channel' => 'in_person',
            'status' => 'scheduled',
        ]);

        $this->actingAs($staff)
            ->patchJson('/api/v1/admin/cases/'.$case->id.'/hearings/'.$hearing->id.'/status', [
                'status' => 'completed',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'completed');

        $this->assertDatabaseHas('mediation_cases', [
            'id' => $case->id,
            'status' => 'mediator_appointed',
        ]);
        $this->assertNull($case->fresh()->mediation_started_at);

        $activeCase = $this->caseRecord($staff);
        $activeCase->forceFill([
            'status' => 'scheduled',
            'registered_at' => now(),
            'mediation_started_at' => now()->subHour(),
        ])->save();

        $cancelledHearing = \App\Models\CaseHearing::query()->create([
            'mediation_case_id' => $activeCase->id,
            'created_by' => $staff->id,
            'title' => 'Mediation session',
            'starts_at' => now()->addDay(),
            'duration_minutes' => 60,
            'channel' => 'video',
            'status' => 'scheduled',
        ]);

        $this->patchJson('/api/v1/admin/cases/'.$activeCase->id.'/hearings/'.$cancelledHearing->id.'/status', [
            'status' => 'cancelled',
        ])->assertOk()->assertJsonPath('data.status', 'cancelled');

        $this->assertDatabaseHas('mediation_cases', [
            'id' => $activeCase->id,
            'status' => 'under_mediation',
        ]);
    }


    public function test_mediator_can_decline_proposed_appointment_and_access_is_revoked(): void
    {
        $staff = $this->staff();
        $mediator = $this->portalUser('decline.mediator@example.test', 'mediator');
        $case = $this->caseRecord($staff);
        $case->forceFill(['status' => 'mediator_selection', 'registered_at' => now()])->save();
        $member = $this->acceptedMember($case, $mediator, 'mediator');

        $appointment = \App\Models\MediatorAppointment::query()->create([
            'mediation_case_id' => $case->id,
            'mediator_user_id' => $mediator->id,
            'proposed_by_user_id' => $staff->id,
            'status' => 'proposed',
            'conflict_cleared_at' => now(),
        ]);

        $this->actingAs($mediator)
            ->postJson('/api/v1/portal/cases/'.$case->id.'/appointment/decline')
            ->assertOk()
            ->assertJsonPath('data.appointment_status', 'declined')
            ->assertJsonPath('data.case_status', 'mediator_selection');

        $this->assertDatabaseHas('mediator_appointments', [
            'id' => $appointment->id,
            'status' => 'declined',
        ]);
        $this->assertNotNull($member->fresh()->revoked_at);

        $this->getJson('/api/v1/portal/cases/'.$case->id)->assertNotFound();

        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'mediator.appointment_declined',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }


    public function test_administrator_disabled_user_cannot_be_reactivated_by_case_invitation(): void
    {
        Mail::fake();
        $staff = $this->staff();
        $disabled = User::query()->forceCreate([
            'name' => 'Disabled Borrower',
            'email' => 'disabled.borrower@example.test',
            'password' => 'a-long-test-password',
            'role' => 'borrower',
            'is_active' => false,
            'portal_activation_pending' => false,
        ]);
        $case = $this->caseRecord($staff);
        $party = $this->party($case, $disabled->name, $disabled->email, 'borrower');

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/invitations', [
                'membership_role' => 'borrower',
                'case_party_id' => $party->id,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);

        $this->assertDatabaseHas('users', [
            'id' => $disabled->id,
            'is_active' => false,
            'portal_activation_pending' => false,
        ]);
        $this->assertDatabaseCount('portal_invitations', 0);
        $this->assertDatabaseCount('case_members', 0);
    }

    public function test_legacy_invitation_cannot_reactivate_an_account_disabled_by_staff(): void
    {
        $staff = $this->staff();
        $disabled = User::query()->forceCreate([
            'name' => 'Disabled Existing Borrower',
            'email' => 'disabled.existing@example.test',
            'password' => 'a-long-test-password',
            'role' => 'borrower',
            'is_active' => false,
            'portal_activation_pending' => false,
        ]);
        $case = $this->caseRecord($staff);
        $member = CaseMember::query()->create([
            'mediation_case_id' => $case->id,
            'user_id' => $disabled->id,
            'membership_role' => 'borrower',
            'access_level' => 'standard',
            'invited_at' => now(),
        ]);
        $token = str_repeat('d', 64);
        $invitation = PortalInvitation::query()->create([
            'mediation_case_id' => $case->id,
            'case_member_id' => $member->id,
            'created_by' => $staff->id,
            'token_sha256' => hash('sha256', $token),
            'expires_at' => now()->addHours(72),
        ]);

        $this->postJson('/api/v1/portal/invitations/accept', [
            'token' => $token,
            'password' => 'a-strong-new-password',
            'password_confirmation' => 'a-strong-new-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['token']);

        $this->assertDatabaseHas('users', [
            'id' => $disabled->id,
            'is_active' => false,
            'portal_activation_pending' => false,
        ]);
        $this->assertNull($member->fresh()->accepted_at);
        $this->assertNull($invitation->fresh()->accepted_at);
    }


    public function test_online_mediation_application_converts_into_a_case_with_all_parties_and_source_reference(): void
    {
        $staff = $this->staff();
        $application = OnlineMediationApplication::query()->create([
            'reference' => 'MED-2026-TEST0001',
            'applicant_type' => 'bank',
            'applicant_name' => 'Example Bank PLC',
            'organisation' => 'Example Bank PLC',
            'email' => 'bank@example.test',
            'phone' => '+8801700000001',
            'counterparty_name' => 'Borrower Industries Ltd.',
            'dispute_category' => 'bizbank',
            'claim_amount_band' => 'BDT 1 crore to 5 crore',
            'summary' => 'A multi-party commercial loan dispute.',
            'party_count' => 3,
            'language' => 'en',
            'application_data' => [
                'answers' => [
                    'p0_type' => 'bank',
                    'p0_name' => 'Example Bank PLC',
                    'p0_email' => 'bank@example.test',
                    'p0_phone' => '+8801700000001',
                    'p1_type' => 'business',
                    'p1_name' => 'Borrower Industries Ltd.',
                    'p1_email' => 'borrower@example.test',
                    'p1_phone' => '+8801700000002',
                    'p2_type' => 'person',
                    'p2_name' => 'Guarantor Person',
                    'p2_phone' => '+8801700000003',
                ],
            ],
            'status' => 'awaiting_mutual_consent',
        ]);

        $this->actingAs($staff)
            ->getJson('/api/v1/admin/cases/eligible-intake-requests')
            ->assertOk()
            ->assertJsonPath('data.data.0.source_type', 'online_mediation_application')
            ->assertJsonPath('data.data.0.reference', 'MED-2026-TEST0001')
            ->assertJsonPath('data.data.0.party_count', 3);

        $response = $this->postJson('/api/v1/admin/cases', [
            'online_mediation_application_id' => $application->id,
            'title' => 'Example Bank vs Borrower Industries',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.online_mediation_application_id', $application->id)
            ->assertJsonPath('data.parties.0.name', 'Example Bank PLC')
            ->assertJsonPath('data.parties.1.name', 'Borrower Industries Ltd.')
            ->assertJsonPath('data.parties.2.name', 'Guarantor Person')
            ->assertJsonPath('data.parties.2.email', null);

        $this->assertDatabaseHas('online_mediation_applications', [
            'id' => $application->id,
            'reference' => 'MED-2026-TEST0001',
            'status' => 'case_created',
        ]);
        $this->assertDatabaseCount('case_parties', 3);

        $case = MediationCase::query()->where('online_mediation_application_id', $application->id)->firstOrFail();
        $this->assertSame('consent_pending', $case->status);
        $this->assertNull($case->registered_at);

        $this->postJson('/api/v1/admin/cases', [
            'online_mediation_application_id' => $application->id,
            'title' => 'Duplicate conversion attempt',
        ])->assertConflict();
    }

    public function test_case_manager_can_add_contact_email_to_an_online_application_party_before_invitation(): void
    {
        $staff = $this->staff();
        $application = OnlineMediationApplication::query()->create([
            'reference' => 'MED-2026-TEST0002',
            'applicant_type' => 'borrower',
            'applicant_name' => 'Applicant Person',
            'email' => 'applicant@example.test',
            'phone' => '+8801700000004',
            'counterparty_name' => 'Counterparty Person',
            'dispute_category' => 'p2p',
            'claim_amount_band' => null,
            'summary' => 'A personal dispute with two parties.',
            'party_count' => 2,
            'language' => 'en',
            'application_data' => [
                'answers' => [
                    'p0_type' => 'person',
                    'p0_name' => 'Applicant Person',
                    'p0_email' => 'applicant@example.test',
                    'p0_phone' => '+8801700000004',
                    'p1_type' => 'person',
                    'p1_name' => 'Counterparty Person',
                    'p1_phone' => '+8801700000005',
                ],
            ],
            'status' => 'awaiting_mutual_consent',
        ]);

        $this->actingAs($staff)->postJson('/api/v1/admin/cases', [
            'online_mediation_application_id' => $application->id,
            'title' => 'Personal dispute',
        ])->assertCreated();

        $case = MediationCase::query()->where('online_mediation_application_id', $application->id)->firstOrFail();
        $party = $case->parties()->where('name', 'Counterparty Person')->firstOrFail();

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/invitations', [
                'membership_role' => 'borrower',
                'case_party_id' => $party->id,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['case_party_id']);

        $this->actingAs($staff)
            ->patchJson('/api/v1/admin/cases/'.$case->id.'/parties/'.$party->id.'/contact', [
                'email' => 'counterparty@example.test',
                'phone' => '+8801700000005',
            ])
            ->assertOk()
            ->assertJsonPath('data.email', 'counterparty@example.test');

        $this->assertDatabaseHas('case_parties', [
            'id' => $party->id,
            'email' => 'counterparty@example.test',
        ]);
    }

    public function test_person_to_person_case_registers_without_institutional_consent_or_document(): void
    {
        $staff = $this->staff();
        $personA = $this->portalUser('person.a@example.test', 'borrower');
        $personB = $this->portalUser('person.b@example.test', 'borrower');
        $case = $this->caseRecord($staff);
        $partyA = $this->party($case, 'Person A', $personA->email, 'borrower', $personA);
        $partyB = $this->party($case, 'Person B', $personB->email, 'borrower', $personB);

        $this->assertFalse($case->requiresInstitutionalConsent());

        $this->addPartyConsent($case, $partyA, $personA);
        $this->addPartyConsent($case, $partyB, $personB);

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/register')
            ->assertOk()
            ->assertJsonPath('data.status', 'registered');

        $this->assertNotNull($case->fresh()->registered_at);
        $this->assertDatabaseCount('case_documents', 0);
    }

    public function test_intake_officer_can_view_and_file_a_case_without_case_management_invitation_permission(): void
    {
        $intakeOfficer = User::query()->forceCreate([
            'name' => 'Intake Officer',
            'email' => 'intake.officer@example.test',
            'password' => 'a-long-test-password',
            'role' => 'intake_officer',
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);

        $application = OnlineMediationApplication::query()->create([
            'reference' => 'MED-2026-INTAKE001',
            'applicant_type' => 'borrower',
            'applicant_name' => 'Person Applicant',
            'email' => 'person.applicant@example.test',
            'phone' => '+8801700000101',
            'counterparty_name' => 'Person Counterparty',
            'dispute_category' => 'p2p',
            'summary' => 'A personal dispute filed by the intake team.',
            'party_count' => 2,
            'language' => 'en',
            'application_data' => [
                'answers' => [
                    'p0_type' => 'person',
                    'p0_name' => 'Person Applicant',
                    'p0_email' => 'person.applicant@example.test',
                    'p0_phone' => '+8801700000101',
                    'p1_type' => 'person',
                    'p1_name' => 'Person Counterparty',
                    'p1_email' => 'person.counterparty@example.test',
                    'p1_phone' => '+8801700000102',
                ],
            ],
            'status' => 'awaiting_mutual_consent',
        ]);

        $this->actingAs($intakeOfficer)
            ->getJson('/api/v1/admin/cases')
            ->assertOk();

        $response = $this->postJson('/api/v1/admin/cases', [
            'online_mediation_application_id' => $application->id,
            'title' => 'Person Applicant vs Person Counterparty',
        ])->assertCreated();

        $caseId = $response->json('data.id');
        $partyId = $response->json('data.parties.0.id');

        $this->postJson('/api/v1/admin/cases/'.$caseId.'/invitations', [
            'membership_role' => 'borrower',
            'case_party_id' => $partyId,
        ])->assertForbidden();

        $this->assertDatabaseHas('mediation_cases', [
            'id' => $caseId,
            'online_mediation_application_id' => $application->id,
            'status' => 'consent_pending',
        ]);
    }

    public function test_duplicate_party_email_is_rejected_before_invitation(): void
    {
        Mail::fake();
        $staff = $this->staff();
        $sharedEmail = 'shared.party@example.test';
        $case = $this->caseRecord($staff);
        $first = $this->party($case, 'Borrower One', $sharedEmail, 'borrower');
        $this->party($case, 'Borrower Two', $sharedEmail, 'borrower');

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/invitations', [
                'membership_role' => 'borrower',
                'case_party_id' => $first->id,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['case_party_id']);

        $this->assertDatabaseCount('portal_invitations', 0);
        $this->assertDatabaseCount('case_members', 0);
    }

    public function test_pending_invitation_can_be_resent_without_revoking_case_membership(): void
    {
        Mail::fake();
        $staff = $this->staff();
        $user = $this->portalUser('pending.renew@example.test', 'borrower');
        $case = $this->caseRecord($staff);
        $party = $this->party($case, 'Pending Borrower', $user->email, 'borrower', $user);
        $member = CaseMember::query()->create([
            'mediation_case_id' => $case->id,
            'user_id' => $user->id,
            'case_party_id' => $party->id,
            'membership_role' => 'borrower',
            'access_level' => 'standard',
            'invited_at' => now()->subDay(),
        ]);
        $oldInvitation = PortalInvitation::query()->create([
            'mediation_case_id' => $case->id,
            'case_member_id' => $member->id,
            'created_by' => $staff->id,
            'token_sha256' => hash('sha256', str_repeat('x', 64)),
            'expires_at' => now()->subHour(),
        ]);

        $this->actingAs($staff)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/members/'.$member->id.'/resend-invitation')
            ->assertOk()
            ->assertJsonPath('data.email', $user->email);

        $this->assertNotNull($oldInvitation->fresh()->revoked_at);
        $this->assertNull($member->fresh()->revoked_at);
        $this->assertNull($member->fresh()->accepted_at);
        $this->assertDatabaseHas('portal_invitations', [
            'case_member_id' => $member->id,
            'accepted_at' => null,
            'revoked_at' => null,
        ]);
    }

    public function test_scheduled_hearing_can_be_rescheduled_and_audited(): void
    {
        $staff = $this->staff();
        $case = $this->caseRecord($staff);
        $case->forceFill(['status' => 'scheduled', 'registered_at' => now()])->save();
        $hearing = \App\Models\CaseHearing::query()->create([
            'mediation_case_id' => $case->id,
            'created_by' => $staff->id,
            'title' => 'Original hearing date',
            'starts_at' => now()->addDay(),
            'duration_minutes' => 60,
            'channel' => 'in_person',
            'status' => 'scheduled',
        ]);

        $this->actingAs($staff)
            ->patchJson('/api/v1/admin/cases/'.$case->id.'/hearings/'.$hearing->id, [
                'title' => 'Rescheduled hearing date',
                'starts_at' => now()->addDays(4)->toIso8601String(),
                'duration_minutes' => 90,
                'channel' => 'video',
                'venue_or_join_instructions' => 'Updated secure meeting link will follow.',
                'internal_notes' => 'Rescheduled by case staff.',
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Rescheduled hearing date')
            ->assertJsonPath('data.duration_minutes', 90)
            ->assertJsonPath('data.channel', 'video');

        $this->assertDatabaseHas('admin_audit_logs', [
            'action' => 'case_hearing.rescheduled',
            'subject_type' => 'MediationCase',
            'subject_id' => $case->id,
        ]);
    }

    public function test_mediator_coordinator_can_invite_and_revoke_a_mediator_but_not_a_party(): void
    {
        Mail::fake();

        $coordinator = User::query()->forceCreate([
            'name' => 'Mediator Coordinator',
            'email' => 'mediator.coordinator@example.test',
            'password' => 'a-long-test-password',
            'role' => 'mediator_coordinator',
            'is_active' => true,
            'two_factor_secret' => 'test-secret',
            'two_factor_confirmed_at' => now(),
        ]);

        $case = $this->caseRecord($this->staff());
        $case->forceFill(['status' => 'registered', 'registered_at' => now()])->save();

        $this->actingAs($coordinator)
            ->postJson('/api/v1/admin/cases/'.$case->id.'/mediator-invitations', [
                'name' => 'Panel Mediator',
                'email' => 'panel.mediator@example.test',
            ])
            ->assertCreated();

        $member = CaseMember::query()
            ->where('mediation_case_id', $case->id)
            ->where('membership_role', 'mediator')
            ->firstOrFail();

        $this->postJson('/api/v1/admin/cases/'.$case->id.'/invitations', [
            'membership_role' => 'borrower',
            'case_party_id' => 1,
        ])->assertForbidden();

        $this->deleteJson('/api/v1/admin/cases/'.$case->id.'/mediators/'.$member->id)
            ->assertOk();

        $this->assertNotNull($member->fresh()->revoked_at);
    }

}
