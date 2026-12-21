<?php

namespace Tests\Feature;

use App\Models\CaseMember;
use App\Models\CaseParty;
use App\Models\MediationCase;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PortalRoleSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_portal_routes_require_a_supported_role_and_confirmed_mfa(): void
    {
        $creator = $this->makeUser('case_manager');
        $case = $this->makeCase($creator);

        $borrowerWithoutMfa = $this->makeUser('borrower', false);
        $this->addMember($case, $borrowerWithoutMfa, 'borrower');

        $this->actingAs($borrowerWithoutMfa, 'sanctum')
            ->getJson('/api/v1/portal/cases/'.$case->id)
            ->assertForbidden()
            ->assertJsonPath('code', 'MFA_ENROLLMENT_REQUIRED');

        $partner = $this->makeUser('partner_user');
        $this->actingAs($partner, 'sanctum')
            ->getJson('/api/v1/portal/cases')
            ->assertForbidden();

        $this->actingAs($partner, 'sanctum')
            ->getJson('/api/v1/partner/assignments')
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }

    public function test_portal_case_access_requires_an_accepted_non_revoked_membership_for_that_case(): void
    {
        $creator = $this->makeUser('case_manager');
        $caseA = $this->makeCase($creator, 'CASE-ROLE-001');
        $caseB = $this->makeCase($creator, 'CASE-ROLE-002');

        $borrower = $this->makeUser('borrower');
        $this->addMember($caseA, $borrower, 'borrower');

        $this->actingAs($borrower, 'sanctum')
            ->getJson('/api/v1/portal/cases/'.$caseB->id)
            ->assertNotFound();

        $revoked = $this->makeUser('bank_representative');
        $this->addMember($caseA, $revoked, 'bank_representative', 'revoked');

        $this->actingAs($revoked, 'sanctum')
            ->getJson('/api/v1/portal/cases/'.$caseA->id)
            ->assertNotFound();

        $pending = $this->makeUser('finance_company_representative');
        $this->addMember($caseA, $pending, 'finance_company_representative', 'pending');

        $this->actingAs($pending, 'sanctum')
            ->getJson('/api/v1/portal/cases/'.$caseA->id)
            ->assertNotFound();
    }

    public function test_mediator_conflict_screening_hides_case_summary_and_restricted_workflow_data(): void
    {
        $creator = $this->makeUser('case_manager');
        $case = $this->makeCase($creator, 'CASE-MEDIATOR-001');
        $case->forceFill([
            'status' => 'mediator_selection',
            'registered_at' => now(),
            'summary' => 'Confidential commercial dispute details.',
            'claim_amount_band' => 'confidential-value-band',
        ])->save();

        CaseParty::query()->create([
            'mediation_case_id' => $case->id,
            'party_type' => 'borrower',
            'name' => 'Private Borrower Name',
            'email' => 'borrower-private@example.test',
            'consent_required' => true,
        ]);

        $mediator = $this->makeUser('mediator');
        $this->addMember($case, $mediator, 'mediator');

        $this->actingAs($mediator, 'sanctum')
            ->getJson('/api/v1/portal/cases/'.$case->id)
            ->assertOk()
            ->assertJsonPath('data.membership_role', 'mediator')
            ->assertJsonPath('data.summary', null)
            ->assertJsonPath('data.claim_amount_band', null)
            ->assertJsonPath('data.hearings', [])
            ->assertJsonPath('data.documents', [])
            ->assertJsonPath('data.outcome', null)
            ->assertJsonPath('data.activity', [])
            ->assertJsonPath('data.parties.0.name', 'Private Borrower Name');
    }

    public function test_accepted_party_members_can_only_view_their_own_authorised_case(): void
    {
        $creator = $this->makeUser('case_manager');
        $case = $this->makeCase($creator, 'CASE-PARTY-001');
        $borrower = $this->makeUser('borrower');
        $this->addMember($case, $borrower, 'borrower');

        $this->actingAs($borrower, 'sanctum')
            ->getJson('/api/v1/portal/cases/'.$case->id)
            ->assertOk()
            ->assertJsonPath('data.reference', 'CASE-PARTY-001')
            ->assertJsonPath('data.summary', 'Internal test summary for the authorised party.')
            ->assertJsonPath('data.claim_amount_band', 'test-only-band');
    }

    public function test_bank_finance_and_authorised_representatives_can_access_only_their_invited_role_cases(): void
    {
        $creator = $this->makeUser('case_manager');

        foreach (['bank_representative', 'finance_company_representative', 'authorised_representative'] as $role) {
            $case = $this->makeCase($creator, 'CASE-PORTAL-'.(string) ($role === 'bank_representative' ? 'BANK' : ($role === 'finance_company_representative' ? 'FIN' : 'AUTH')));
            $user = $this->makeUser($role);
            $this->addMember($case, $user, $role);

            $this->actingAs($user, 'sanctum')
                ->getJson('/api/v1/portal/cases')
                ->assertOk()
                ->assertJsonFragment([
                    'reference' => $case->reference,
                    'membership_role' => $role,
                ]);
        }
    }

    public function test_mediators_cannot_access_the_client_document_vault(): void
    {
        $mediator = $this->makeUser('mediator');

        $this->actingAs($mediator, 'sanctum')
            ->getJson('/api/v1/portal/documents')
            ->assertForbidden();

        $this->actingAs($mediator, 'sanctum')
            ->postJson('/api/v1/portal/documents', [])
            ->assertForbidden();
    }

    private function makeUser(string $role, bool $mfa = true): User
    {
        $user = User::query()->create([
            'name' => 'Test '.ucwords(str_replace('_', ' ', $role)),
            'email' => $role.'-'.uniqid().'@example.test',
            'password' => Hash::make('test-password-which-is-long-enough'),
            'role' => $role,
            'is_active' => true,
            'portal_activation_pending' => false,
            'email_verified_at' => now(),
            'email_updates_consent' => false,
            'sms_updates_consent' => false,
        ]);

        if ($mfa) {
            $user->forceFill([
                'two_factor_secret' => 'test-mfa-secret',
                'two_factor_confirmed_at' => now(),
            ])->save();
        }

        return $user;
    }

    private function makeCase(User $creator, ?string $reference = null): MediationCase
    {
        static $sequence = 0;
        $sequence++;

        return MediationCase::query()->create([
            'reference' => $reference ?? 'CASE-ROLE-'.str_pad((string) $sequence, 3, '0', STR_PAD_LEFT),
            'title' => 'Confidential test mediation',
            'summary' => 'Internal test summary for the authorised party.',
            'dispute_category' => 'commercial',
            'claim_amount_band' => 'test-only-band',
            'status' => 'registered',
            'confidentiality_level' => 'restricted',
            'created_by' => $creator->id,
            'registered_at' => now(),
        ]);
    }

    private function addMember(MediationCase $case, User $user, string $role, string $state = 'accepted'): CaseMember
    {
        return CaseMember::query()->create([
            'mediation_case_id' => $case->id,
            'user_id' => $user->id,
            'membership_role' => $role,
            'access_level' => $role === 'mediator' ? 'conflict_screening' : 'standard',
            'invited_at' => now(),
            'accepted_at' => $state === 'accepted' ? now() : null,
            'revoked_at' => $state === 'revoked' ? now() : null,
        ]);
    }
}
