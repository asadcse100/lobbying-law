<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdrRequest;
use App\Models\CaseDocument;
use App\Models\CaseMember;
use App\Models\CaseParty;
use App\Models\CaseHearing;
use App\Models\MediationCase;
use App\Models\OnlineMediationApplication;
use App\Models\MediatorAppointment;
use App\Models\MediatorConflictDeclaration;
use App\Models\Organization;
use App\Models\PortalInvitation;
use App\Models\User;
use App\Services\CaseAuditRecorder;
use App\Services\ClamAvDocumentScanner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminCaseController extends Controller
{
    public function eligibleIntakeRequests(Request $request): JsonResponse
    {
        // This endpoint unions legacy ADR requests with online applications. The
        // online-application link is introduced by the 2026-12-23 migration.
        // Return an actionable deployment error instead of leaking a SQL 500
        // when code is deployed before its database migrations.
        if (
            ! Schema::hasTable('online_mediation_applications')
            || ! Schema::hasColumn('mediation_cases', 'online_mediation_application_id')
        ) {
            return response()->json([
                'message' => 'The Case Management database schema is not up to date. Run php artisan migrate --force from platform/apps/api, then reload this page.',
                'code' => 'CASE_INTAKE_SCHEMA_NOT_MIGRATED',
            ], 503);
        }

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
        ]);

        $adrIntakes = DB::table('adr_requests as intake')
            ->selectRaw("'adr_request' as source_type, intake.id, intake.reference, intake.applicant_type, intake.organisation, intake.applicant_name, intake.dispute_category, intake.claim_amount_band, intake.summary, intake.status, intake.counterparty_name, 2 as party_count, intake.created_at")
            ->where('intake.status', 'awaiting_mutual_consent')
            ->whereNotExists(function ($query): void {
                $query->selectRaw('1')
                    ->from('mediation_cases')
                    ->whereColumn('mediation_cases.adr_request_id', 'intake.id');
            });

        $onlineIntakes = DB::table('online_mediation_applications as intake')
            ->selectRaw("'online_mediation_application' as source_type, intake.id, intake.reference, intake.applicant_type, intake.organisation, intake.applicant_name, intake.dispute_category, intake.claim_amount_band, intake.summary, intake.status, intake.counterparty_name, intake.party_count, intake.created_at")
            ->where('intake.status', 'awaiting_mutual_consent')
            ->whereNotExists(function ($query): void {
                $query->selectRaw('1')
                    ->from('mediation_cases')
                    ->whereColumn('mediation_cases.online_mediation_application_id', 'intake.id');
            });

        $union = $adrIntakes->unionAll($onlineIntakes);
        $items = DB::query()
            ->fromSub($union, 'eligible_intakes')
            ->when($filters['search'] ?? null, function ($query, string $search): void {
                $term = '%'.trim($search).'%';
                $query->where(function ($nested) use ($term): void {
                    $nested->where('reference', 'like', $term)
                        ->orWhere('applicant_name', 'like', $term)
                        ->orWhere('organisation', 'like', $term)
                        ->orWhere('counterparty_name', 'like', $term);
                });
            })
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(25)
            ->withQueryString();

        return response()->json(['data' => $items]);
    }

    public function organizations(Request $request): JsonResponse
    {
        $items = Organization::query()
            ->when($request->filled('search'), fn ($query) => $query->where('name', 'like', '%'.trim((string) $request->query('search')).'%'))
            ->orderBy('name')
            ->paginate(25);

        return response()->json(['data' => $items]);
    }

    public function createOrganization(Request $request, CaseAuditRecorder $audit): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:190'],
            'type' => ['required', Rule::in(['bank', 'finance_company', 'borrower', 'representative', 'partner', 'other'])],
            'registration_number' => ['nullable', 'string', 'max:100', 'unique:organizations,registration_number'],
        ]);

        $organization = Organization::query()->create($data);
        $audit->record($request, $organization, 'organization.created', [], [
            'name' => $organization->name,
            'type' => $organization->type,
        ]);

        return response()->json(['data' => $organization], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['nullable', Rule::in([
                'consent_pending', 'registered', 'mediator_selection',
                'mediator_appointed', 'scheduled', 'under_mediation',
                'settled', 'closed', 'withdrawn',
            ])],
            'search' => ['nullable', 'string', 'max:120'],
        ]);

        $query = MediationCase::query()
            ->withCount(['parties', 'members', 'hearings'])
            ->when($filters['status'] ?? null, fn ($builder, $status) => $builder->where('status', $status))
            ->when($filters['search'] ?? null, function ($builder, $term): void {
                $builder->where(function ($nested) use ($term): void {
                    $nested->where('reference', 'like', '%'.$term.'%')
                        ->orWhere('title', 'like', '%'.$term.'%');
                });
            })
            ->latest();

        return response()->json(['data' => $query->paginate(25)->withQueryString()]);
    }

    public function store(Request $request, CaseAuditRecorder $audit): JsonResponse
    {
        if ($request->filled('adr_request_id') && $request->filled('online_mediation_application_id')) {
            throw ValidationException::withMessages([
                'intake_source' => ['Select exactly one intake source for this Case.'],
            ]);
        }

        $data = $request->validate([
            'adr_request_id' => ['nullable', 'required_without:online_mediation_application_id', 'integer', 'exists:adr_requests,id'],
            'online_mediation_application_id' => ['nullable', 'required_without:adr_request_id', 'integer', 'exists:online_mediation_applications,id'],
            'title' => ['required', 'string', 'min:5', 'max:190'],
            'summary' => ['nullable', 'string', 'max:5000'],
            'applicant_organization_id' => ['nullable', 'integer', 'exists:organizations,id'],
            'counterparty_name' => ['required_without:online_mediation_application_id', 'nullable', 'string', 'min:2', 'max:190'],
            'counterparty_email' => ['required_without:online_mediation_application_id', 'nullable', 'email:rfc', 'max:190'],
            'counterparty_phone' => ['nullable', 'string', 'max:40'],
            'counterparty_type' => ['required_without:online_mediation_application_id', 'nullable', Rule::in(['bank', 'finance_company', 'borrower', 'authorised_representative', 'other'])],
            'counterparty_organization_id' => ['nullable', 'integer', 'exists:organizations,id'],
        ]);

        $adrId = $data['adr_request_id'] ?? null;
        $onlineApplicationId = $data['online_mediation_application_id'] ?? null;

        $case = DB::transaction(function () use ($request, $data, $adrId, $onlineApplicationId, $audit): MediationCase {
            $adr = $adrId ? AdrRequest::query()->lockForUpdate()->findOrFail($adrId) : null;
            $onlineApplication = $onlineApplicationId
                ? OnlineMediationApplication::query()->lockForUpdate()->findOrFail($onlineApplicationId)
                : null;

            if ($adr && MediationCase::query()->where('adr_request_id', $adr->id)->exists()) {
                abort(409, 'A formal case has already been created from this ADR request.');
            }
            if ($onlineApplication && MediationCase::query()->where('online_mediation_application_id', $onlineApplication->id)->exists()) {
                abort(409, 'A formal case has already been created from this online mediation application.');
            }

            $source = $onlineApplication ?? $adr;
            if (! $source || $source->status !== 'awaiting_mutual_consent') {
                throw ValidationException::withMessages([
                    'intake_source' => ['Only a screened intake request awaiting mutual consent can be converted into a case.'],
                ]);
            }

            $case = MediationCase::query()->create([
                'reference' => 'LLCA-'.now()->format('Y').'-'.Str::upper(Str::random(8)),
                'adr_request_id' => $adr?->id,
                'online_mediation_application_id' => $onlineApplication?->id,
                'title' => $data['title'],
                'summary' => $data['summary'] ?? $source->summary,
                'dispute_category' => $source->dispute_category,
                'claim_amount_band' => $source->claim_amount_band,
                'status' => 'consent_pending',
                'confidentiality_level' => 'confidential',
                'created_by' => $request->user()->id,
            ]);

            $partyIds = [];
            if ($adr) {
                $applicant = CaseParty::query()->create([
                    'mediation_case_id' => $case->id,
                    'organization_id' => $data['applicant_organization_id'] ?? null,
                    'party_type' => $adr->applicant_type,
                    'is_institution' => in_array($adr->applicant_type, ['bank', 'finance_company', 'government'], true) || filled($adr->organisation) || ! empty($data['applicant_organization_id']),
                    'name' => $adr->applicant_name,
                    'email' => $adr->email,
                    'phone' => $adr->phone,
                    'consent_required' => true,
                ]);

                $counterparty = CaseParty::query()->create([
                    'mediation_case_id' => $case->id,
                    'organization_id' => $data['counterparty_organization_id'] ?? null,
                    'party_type' => $data['counterparty_type'],
                    'is_institution' => in_array($data['counterparty_type'], ['bank', 'finance_company'], true) || ! empty($data['counterparty_organization_id']),
                    'name' => $data['counterparty_name'],
                    'email' => mb_strtolower($data['counterparty_email']),
                    'phone' => $data['counterparty_phone'] ?? null,
                    'consent_required' => true,
                ]);
                $partyIds = [$applicant->id, $counterparty->id];
            } else {
                $answers = data_get($onlineApplication->application_data, 'answers', []);
                $partyCount = (int) $onlineApplication->party_count;
                if (! is_array($answers) || $partyCount < 2 || $partyCount > 6) {
                    throw ValidationException::withMessages([
                        'online_mediation_application_id' => ['The online application does not contain a valid two-to-six-party record.'],
                    ]);
                }

                for ($index = 0; $index < $partyCount; $index++) {
                    $type = (string) ($answers['p'.$index.'_type'] ?? '');
                    $name = trim((string) ($answers['p'.$index.'_name'] ?? ''));
                    if ($name === '' || ! in_array($type, ['person', 'business', 'bank', 'government', 'other'], true)) {
                        throw ValidationException::withMessages([
                            'online_mediation_application_id' => ['A party record is incomplete. Review the original application before converting it.'],
                        ]);
                    }

                    $partyType = match ($type) {
                        'bank' => 'bank',
                        'person', 'business' => 'borrower',
                        default => 'other',
                    };
                    $emailValue = $answers['p'.$index.'_email'] ?? null;
                    $phoneValue = $answers['p'.$index.'_phone'] ?? null;
                    $email = filled($emailValue) ? mb_strtolower(trim((string) $emailValue)) : null;
                    $phone = filled($phoneValue) ? trim((string) $phoneValue) : null;
                    $organisationName = $answers['p'.$index.'_firm'] ?? null;
                    if (! filled($organisationName) && in_array($type, ['bank', 'business'], true)) {
                        $organisationName = $name;
                    }

                    $organisationId = filled($organisationName)
                        ? Organization::query()
                            ->whereRaw('LOWER(name) = ?', [mb_strtolower(trim((string) $organisationName))])
                            ->where('status', 'active')
                            ->value('id')
                        : null;

                    $party = CaseParty::query()->create([
                        'mediation_case_id' => $case->id,
                        'organization_id' => $organisationId,
                        'party_type' => $partyType,
                        'is_institution' => in_array($type, ['business', 'bank', 'government'], true) || filled($organisationName) || $organisationId !== null,
                        'name' => $name,
                        'email' => $email,
                        'phone' => $phone,
                        'consent_required' => true,
                    ]);
                    $partyIds[] = $party->id;
                }

                $onlineApplication->forceFill(['status' => 'case_created'])->save();
            }

            if ($adr) {
                $adr->forceFill(['status' => 'case_created'])->save();
            }

            $audit->record($request, $case, 'mediation_case.created', [], [
                'reference' => $case->reference,
                'status' => $case->status,
                'source_type' => $onlineApplication ? 'online_mediation_application' : 'adr_request',
                'source_reference' => $source->reference,
                'party_ids' => $partyIds,
            ]);

            return $case;
        });

        return response()->json([
            'message' => 'A draft mediation case has been created. The original intake application is retained and mediation has not commenced.',
            'data' => $case->load('parties'),
        ], 201);
    }

    public function show(MediationCase $case): JsonResponse
    {
        $case->load([
            'parties.organization:id,name,type',
            'parties.consents' => fn ($query) => $query->latest('signed_at'),
            'members.user:id,name,email,role',
            'members.invitations' => fn ($query) => $query->latest('created_at'),
            'appointments.mediator:id,name,email',
            'conflictDeclarations.mediator:id,name,email',
            'hearings' => fn ($query) => $query->latest('starts_at'),
            'documents.uploader:id,name',
            'outcome.recorder:id,name',
            'adrRequest:id,reference',
            'onlineMediationApplication:id,reference',
        ]);

        return response()->json([
            'data' => [
                'id' => $case->id,
                'reference' => $case->reference,
                'title' => $case->title,
                'summary' => $case->summary,
                'dispute_category' => $case->dispute_category,
                'claim_amount_band' => $case->claim_amount_band,
                'status' => $case->status,
                'registered_at' => $case->registered_at,
                'mediation_started_at' => $case->mediation_started_at,
                'institution_consent_at' => $case->institution_consent_at,
                'institution_consent_reference' => $case->institution_consent_reference,
                'requires_institutional_consent' => $case->requiresInstitutionalConsent(),
                'source_intake_type' => $case->online_mediation_application_id ? 'online_mediation_application' : ($case->adr_request_id ? 'adr_request' : null),
                'source_intake_reference' => $case->onlineMediationApplication?->reference ?? $case->adrRequest?->reference,
                'outcome' => $case->outcome ? [
                    'outcome_type' => $case->outcome->outcome_type,
                    'outcome_summary' => $case->outcome->outcome_summary,
                    'agreement_reference' => $case->outcome->agreement_reference,
                    'recorded_by' => $case->outcome->recorder?->name,
                    'closed_at' => $case->outcome->closed_at,
                ] : null,
                'parties' => $case->parties->map(fn (CaseParty $party): array => [
                    'id' => $party->id,
                    'name' => $party->name,
                    'email' => $party->email,
                    'phone' => $party->phone,
                    'contact_locked' => $party->user_id !== null || $case->members()->where('case_party_id', $party->id)->whereNull('revoked_at')->exists(),
                    'party_type' => $party->party_type,
                    'is_institution' => $party->is_institution,
                    'consent_required' => $party->consent_required,
                    'organization' => $party->organization?->name,
                    'latest_consent' => $party->consents->first()
                        ? [
                            'decision' => $party->consents->first()->decision,
                            'terms_version' => $party->consents->first()->terms_version,
                            'terms_sha256' => $party->consents->first()->terms_sha256,
                            'terms_snapshot' => $party->consents->first()->terms_snapshot,
                            'signed_at' => $party->consents->first()->signed_at,
                        ]
                        : null,
                ])->values(),
                'members' => $case->members->map(fn (CaseMember $member): array => [
                    'id' => $member->id,
                    'user_id' => $member->user_id,
                    'name' => $member->user?->name,
                    'email' => $member->user?->email,
                    'role' => $member->membership_role,
                    'accepted_at' => $member->accepted_at,
                    'revoked_at' => $member->revoked_at,
                    'access_level' => $member->access_level,
                    'invitation_expires_at' => $member->invitations->first()?->expires_at,
                    'invitation_status' => $member->invitations->first()
                        ? ($member->invitations->first()->accepted_at ? 'accepted' : ($member->invitations->first()->revoked_at ? 'revoked' : ($member->invitations->first()->expires_at?->isPast() ? 'expired' : 'pending')))
                        : null,
                ])->values(),
                'conflict_declarations' => $case->conflictDeclarations->map(fn ($item): array => [
                    'mediator_user_id' => $item->mediator_user_id,
                    'mediator_name' => $item->mediator?->name,
                    'declaration' => $item->declaration,
                    'statement' => $item->statement,
                    'declared_at' => $item->declared_at,
                ])->values(),
                'appointments' => $case->appointments->map(fn (MediatorAppointment $item): array => [
                    'id' => $item->id,
                    'mediator_user_id' => $item->mediator_user_id,
                    'mediator_name' => $item->mediator?->name,
                    'status' => $item->status,
                    'accepted_at' => $item->accepted_at,
                    'appointed_at' => $item->appointed_at,
                ])->values(),
                'hearings' => $case->hearings->map(fn (CaseHearing $hearing): array => [
                    'id' => $hearing->id,
                    'title' => $hearing->title,
                    'starts_at' => $hearing->starts_at,
                    'duration_minutes' => $hearing->duration_minutes,
                    'channel' => $hearing->channel,
                    'venue_or_join_instructions' => $hearing->venue_or_join_instructions,
                    'status' => $hearing->status,
                    'internal_notes' => $hearing->internal_notes,
                ])->values(),
                'documents' => $case->documents->map(fn (CaseDocument $document): array => [
                    'id' => $document->id,
                    'filename' => $document->original_filename,
                    'document_type' => $document->document_type,
                    'visibility' => $document->visibility,
                    'scan_status' => $document->scan_status,
                    'size_bytes' => $document->size_bytes,
                    'uploaded_by' => $document->uploader?->name,
                    'created_at' => $document->created_at,
                ])->values(),
            ],
        ]);
    }

    public function updatePartyContact(Request $request, MediationCase $case, CaseParty $party, CaseAuditRecorder $audit): JsonResponse
    {
        abort_unless($party->mediation_case_id === $case->id, 404);

        $data = $request->validate([
            'email' => ['nullable', 'email:rfc', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40'],
        ]);

        if (blank($data['email'] ?? null) && blank($data['phone'] ?? null)) {
            throw ValidationException::withMessages([
                'contact' => ['Provide at least an email address or a phone number for this party.'],
            ]);
        }

        $normalizedEmail = filled($data['email'] ?? null) ? mb_strtolower(trim((string) $data['email'])) : null;
        if ($normalizedEmail !== null && $case->parties()
            ->where('id', '<>', $party->id)
            ->whereRaw('LOWER(email) = ?', [$normalizedEmail])
            ->exists()) {
            throw ValidationException::withMessages([
                'email' => ['This email address is already assigned to another party in this case. Each party who must consent needs their own email address.'],
            ]);
        }

        $lockedParty = $case->parties()->lockForUpdate()->findOrFail($party->id);
        $hasActiveMembership = $case->members()
            ->where('case_party_id', $lockedParty->id)
            ->whereNull('revoked_at')
            ->exists();

        if ($lockedParty->user_id !== null || $hasActiveMembership) {
            abort(409, 'Party contact details cannot be changed after a portal invitation has been issued. Revoke the invitation and contact the platform administrator if a correction is required.');
        }

        $before = ['email' => $lockedParty->email, 'phone' => $lockedParty->phone];
        $lockedParty->forceFill([
            'email' => $normalizedEmail,
            'phone' => filled($data['phone'] ?? null) ? trim((string) $data['phone']) : null,
        ])->save();

        $audit->record($request, $case, 'case_party.contact_updated', $before, [
            'party_id' => $lockedParty->id,
            'email' => $lockedParty->email,
            'phone' => $lockedParty->phone,
        ]);

        return response()->json([
            'message' => 'Case party contact details updated.',
            'data' => ['id' => $lockedParty->id, 'email' => $lockedParty->email, 'phone' => $lockedParty->phone],
        ]);
    }

    public function inviteMediator(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $request->merge(['membership_role' => 'mediator']);

        return $this->invite($request, $case, $audit);
    }

    public function invite(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        if (in_array($case->status, ['settled', 'closed', 'withdrawn'], true)) {
            abort(409, 'Invitations cannot be created for a closed case.');
        }

        $data = $request->validate([
            'membership_role' => ['required', Rule::in([
                'bank_representative', 'finance_company_representative',
                'borrower', 'authorised_representative', 'mediator',
            ])],
            'case_party_id' => ['nullable', 'integer', 'exists:case_parties,id'],
            'name' => ['required_if:membership_role,mediator', 'nullable', 'string', 'min:2', 'max:160'],
            'email' => ['required_if:membership_role,mediator', 'nullable', 'email:rfc', 'max:190'],
        ]);

        $party = null;
        if ($data['membership_role'] === 'mediator') {
            if (! $case->registered_at) {
                abort(409, 'A mediator can only be invited after formal case registration.');
            }

            if ($case->appointments()->whereIn('status', ['proposed', 'accepted'])->exists()) {
                abort(409, 'An active mediator appointment already exists for this case.');
            }
            if (! empty($data['case_party_id'])) {
                throw ValidationException::withMessages(['case_party_id' => ['A mediator is not a case party.']]);
            }
            $name = $data['name'];
            $email = mb_strtolower($data['email']);
            $organizationId = null;
        } else {
            if (empty($data['case_party_id'])) {
                throw ValidationException::withMessages(['case_party_id' => ['Select the party this invitation belongs to.']]);
            }
            $party = $case->parties()->findOrFail($data['case_party_id']);
            if (blank($party->email)) {
                throw ValidationException::withMessages([
                    'case_party_id' => ['Add an email address to this party before sending a portal invitation.'],
                ]);
            }
            $expectedRole = match ($party->party_type) {
                'bank' => 'bank_representative',
                'finance_company' => 'finance_company_representative',
                'borrower' => 'borrower',
                default => 'authorised_representative',
            };
            if ($data['membership_role'] !== $expectedRole) {
                throw ValidationException::withMessages(['membership_role' => ['The role must match the selected case party type.']]);
            }
            $name = $party->name;
            $email = mb_strtolower($party->email);
            if ($case->parties()
                ->where('id', '<>', $party->id)
                ->whereRaw('LOWER(email) = ?', [$email])
                ->exists()) {
                throw ValidationException::withMessages([
                    'case_party_id' => ['This email is shared by another party in this case. Update one party with a unique email before sending invitations or collecting separate consent.'],
                ]);
            }
            $organizationId = $party->organization_id;
        }

        $token = Str::random(64);
        $result = DB::transaction(function () use ($request, $case, $party, $data, $name, $email, $organizationId, $token, $audit): array {
            $user = User::query()->where('email', $email)->lockForUpdate()->first();

            if ($user && ! $user->is_active && ! $user->portal_activation_pending) {
                throw ValidationException::withMessages([
                    'email' => ['This account has been disabled by an administrator. Contact the platform administrator instead of reactivating it through an invitation.'],
                ]);
            }

            if ($user && ! $user->is_active && $user->role !== $data['membership_role']) {
                throw ValidationException::withMessages(['email' => ['An inactive account exists with a different account role. Contact the platform administrator.']]);
            }

            if (! $user) {
                $user = User::query()->create([
                    'name' => $name,
                    'email' => $email,
                    'password' => Str::random(72),
                    'role' => $data['membership_role'],
                    'is_active' => false,
                    'portal_activation_pending' => true,
                ]);
            } elseif ($user->role !== $data['membership_role']) {
                throw ValidationException::withMessages(['email' => ['This email is already registered with a different portal role.']]);
            }

            $existing = CaseMember::query()
                ->where('mediation_case_id', $case->id)
                ->where('user_id', $user->id)
                ->first();

            if ($existing && $existing->revoked_at === null) {
                throw ValidationException::withMessages(['email' => ['This user already has an active or pending case invitation.']]);
            }

            if ($existing) {
                PortalInvitation::query()
                    ->where('case_member_id', $existing->id)
                    ->whereNull('accepted_at')
                    ->whereNull('revoked_at')
                    ->update(['revoked_at' => now()]);
            }

            $member = CaseMember::query()->updateOrCreate(
                ['mediation_case_id' => $case->id, 'user_id' => $user->id],
                [
                    'case_party_id' => $party?->id,
                    'organization_id' => $organizationId,
                    'membership_role' => $data['membership_role'],
                    'access_level' => $data['membership_role'] === 'mediator' ? 'conflict_screening' : 'standard',
                    'invited_at' => now(),
                    'accepted_at' => null,
                    'revoked_at' => null,
                ],
            );

            if ($party) {
                $party->forceFill(['user_id' => $user->id])->save();
            }

            $invitation = PortalInvitation::query()->create([
                'mediation_case_id' => $case->id,
                'case_member_id' => $member->id,
                'created_by' => $request->user()->id,
                'token_sha256' => hash('sha256', $token),
                'expires_at' => now()->addHours(72),
            ]);

            $audit->record($request, $case, 'portal_invitation.created', [], [
                'member_id' => $member->id,
                'membership_role' => $member->membership_role,
                'invitation_id' => $invitation->id,
                'expires_at' => $invitation->expires_at?->toIso8601String(),
            ]);

            return ['user' => $user, 'invitation' => $invitation];
        });

        $url = rtrim((string) config('adr.web_app_url', 'http://localhost:3000'), '/').'/en/portal/accept#token='.urlencode($token);

        try {
            Mail::raw(
                "You have been invited to the LLCA secure case portal for case {$case->reference}.\n\nAccept this invitation within 72 hours:\n{$url}\n\nThis link is single-use. Do not forward it. After acceptance, sign in and complete authenticator MFA before viewing case information.",
                function ($message) use ($email, $case): void {
                    $message->to($email)->subject('LLCA secure case portal invitation — '.$case->reference);
                },
            );
        } catch (\Throwable $exception) {
            DB::transaction(function () use ($request, $result, $audit): void {
                $invitation = PortalInvitation::query()->lockForUpdate()->find($result['invitation']->id);
                $member = CaseMember::query()->lockForUpdate()->find($result['invitation']->case_member_id);

                if ($invitation && ! $invitation->accepted_at) {
                    $invitation->forceFill(['revoked_at' => now()])->save();
                }

                if ($member && ! $member->accepted_at) {
                    $member->forceFill(['revoked_at' => now()])->save();
                }

                $audit->record($request, MediationCase::query()->findOrFail($result['invitation']->mediation_case_id), 'portal_invitation.delivery_failed', [], [
                    'invitation_id' => $result['invitation']->id,
                    'case_member_id' => $result['invitation']->case_member_id,
                ]);
            });

            report($exception);

            return response()->json([
                'message' => 'Invitation email delivery failed. The invitation has been revoked; please retry after checking mail configuration.',
            ], 503);
        }

        return response()->json([
            'message' => 'Invitation sent. The recipient must accept it and complete MFA before accessing case information.',
            'data' => [
                'email' => $result['user']->email,
                'expires_at' => $result['invitation']->expires_at,
            ],
        ], 201);
    }

    public function resendInvitation(Request $request, MediationCase $case, CaseMember $member, CaseAuditRecorder $audit): JsonResponse
    {
        abort_unless($member->mediation_case_id === $case->id, 404);

        if (in_array($case->status, ['settled', 'closed', 'withdrawn'], true)) {
            abort(409, 'Invitations cannot be resent for a closed case.');
        }

        $result = DB::transaction(function () use ($request, $case, $member, $audit): array {
            $lockedMember = CaseMember::query()
                ->with('user')
                ->where('mediation_case_id', $case->id)
                ->lockForUpdate()
                ->findOrFail($member->id);

            if ($lockedMember->revoked_at || $lockedMember->accepted_at) {
                abort(409, 'Only a pending, active case invitation can be resent.');
            }

            $email = mb_strtolower((string) $lockedMember->user?->email);
            if ($email === '') {
                throw ValidationException::withMessages(['email' => ['The invited account has no valid email address.']]);
            }

            $token = Str::random(64);
            PortalInvitation::query()
                ->where('case_member_id', $lockedMember->id)
                ->whereNull('accepted_at')
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);

            $invitation = PortalInvitation::query()->create([
                'mediation_case_id' => $case->id,
                'case_member_id' => $lockedMember->id,
                'created_by' => $request->user()->id,
                'token_sha256' => hash('sha256', $token),
                'expires_at' => now()->addHours(72),
            ]);

            $audit->record($request, $case, 'portal_invitation.resent', [], [
                'member_id' => $lockedMember->id,
                'invitation_id' => $invitation->id,
                'expires_at' => $invitation->expires_at?->toIso8601String(),
            ]);

            return ['invitation' => $invitation, 'token' => $token, 'email' => $email];
        });

        $url = rtrim((string) config('adr.web_app_url', 'http://localhost:3000'), '/').'/en/portal/accept#token='.urlencode($result['token']);

        try {
            Mail::raw(
                "Your LLCA secure case portal invitation for case {$case->reference} has been renewed.\n\nAccept this single-use link within 72 hours:\n{$url}\n\nAfter acceptance, sign in and complete authenticator MFA before viewing case information.",
                function ($message) use ($result, $case): void {
                    $message->to($result['email'])->subject('Renewed LLCA portal invitation — '.$case->reference);
                },
            );
        } catch (\Throwable $exception) {
            $result['invitation']->forceFill(['revoked_at' => now()])->save();
            report($exception);

            $audit->record($request, $case, 'portal_invitation.delivery_failed', [], [
                'invitation_id' => $result['invitation']->id,
                'reason' => 'resend_delivery_failed',
            ]);

            return response()->json([
                'message' => 'Invitation email delivery failed. The renewed invitation has been revoked; check mail configuration and retry.',
            ], 503);
        }

        return response()->json([
            'message' => 'A fresh single-use invitation has been sent. The previous unused invitation is no longer valid.',
            'data' => ['email' => $result['email'], 'expires_at' => $result['invitation']->expires_at],
        ]);
    }

    public function recordInstitutionConsent(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $data = $request->validate([
            'confirmation_reference' => ['required', 'string', 'min:3', 'max:120'],
        ]);

        DB::transaction(function () use ($request, $case, $audit, $data): void {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);

            if (! $lockedCase->requiresInstitutionalConsent()) {
                abort(409, 'Institutional consent is not required because this case has no institutional party.');
            }

            if ($lockedCase->registered_at || $lockedCase->status !== 'consent_pending') {
                abort(409, 'Institutional consent cannot be changed after case registration.');
            }

            $before = ['institution_consent_at' => $lockedCase->institution_consent_at?->toIso8601String()];
            $lockedCase->forceFill([
                'institution_consent_at' => now(),
                'institution_consent_by' => $request->user()->id,
                'institution_consent_reference' => $data['confirmation_reference'],
            ])->save();

            $audit->record($request, $lockedCase, 'mediation_case.institution_consent_recorded', $before, [
                'institution_consent_at' => $lockedCase->institution_consent_at?->toIso8601String(),
                'confirmation_reference' => $lockedCase->institution_consent_reference,
            ]);
        });

        return response()->json(['message' => 'Institutional consent record saved.']);
    }

    public function registerCase(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $result = DB::transaction(function () use ($request, $case, $audit): array {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);

            if ($lockedCase->registered_at || $lockedCase->status !== 'consent_pending') {
                return [
                    'http_status' => 409,
                    'message' => 'This case is not awaiting initial registration.',
                ];
            }

            if ($lockedCase->requiresInstitutionalConsent()) {
                if (! $lockedCase->institution_consent_at || ! $lockedCase->institution_consent_by) {
                    return [
                        'errors' => [
                            'institution_consent' => ['Record the institution’s written consent before registration.'],
                        ],
                    ];
                }

                $institutionEvidence = $lockedCase->documents()
                    ->where('document_type', 'institution_consent')
                    ->where('visibility', 'staff_only')
                    ->where('scan_status', 'clean')
                    ->exists();

                if (! $institutionEvidence) {
                    return [
                        'errors' => [
                            'institution_consent_evidence' => ['Upload a clean-scanned staff-only institutional consent record before registration.'],
                        ],
                    ];
                }
            }

            $parties = $lockedCase->parties()
                ->where('consent_required', true)
                ->get();

            if ($parties->count() < 2) {
                return [
                    'errors' => [
                        'parties' => ['At least two disputing parties are required.'],
                    ],
                ];
            }

            $missing = [];
            foreach ($parties as $party) {
                $latest = $party->consents()
                    ->where('consent_type', 'mediation')
                    ->latest('signed_at')
                    ->latest('id')
                    ->first();

                if (! $latest || $latest->decision !== 'granted') {
                    $missing[] = $party->name;
                }
            }

            if ($missing !== []) {
                return [
                    'errors' => [
                        'mutual_consent' => ['Required authenticated consent is not recorded for: '.implode(', ', $missing)],
                    ],
                ];
            }

            $before = ['status' => $lockedCase->status];
            $lockedCase->forceFill([
                'status' => 'registered',
                'registered_at' => now(),
            ])->save();

            $audit->record($request, $lockedCase, 'mediation_case.registered', $before, [
                'status' => $lockedCase->status,
                'registered_at' => $lockedCase->registered_at?->toIso8601String(),
            ]);

            return [
                'reference' => $lockedCase->reference,
                'status' => $lockedCase->status,
            ];
        });

        if (isset($result['http_status'])) {
            return response()->json(['message' => $result['message']], $result['http_status']);
        }

        if (isset($result['errors'])) {
            throw ValidationException::withMessages($result['errors']);
        }

        return response()->json([
            'message' => 'Case registered after all applicable institutional and required party consents were recorded. Mediation has not yet commenced.',
            'data' => $result,
        ]);
    }

    public function appointMediator(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $data = $request->validate([
            'mediator_user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $appointment = DB::transaction(function () use ($request, $case, $audit, $data): MediatorAppointment {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);

            if (
                ! $lockedCase->registered_at
                || ! in_array($lockedCase->status, ['registered', 'mediator_selection'], true)
            ) {
                abort(409, 'A mediator can only be proposed after case registration.');
            }

            $member = CaseMember::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->where('user_id', $data['mediator_user_id'])
                ->where('membership_role', 'mediator')
                ->whereNotNull('accepted_at')
                ->whereNull('revoked_at')
                ->lockForUpdate()
                ->firstOrFail();

            $declaration = MediatorConflictDeclaration::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->where('mediator_user_id', $member->user_id)
                ->lockForUpdate()
                ->first();

            if (! $declaration || $declaration->declaration !== 'no_conflict') {
                throw ValidationException::withMessages([
                    'mediator_user_id' => ['A recorded no-conflict declaration is required before proposing this mediator.'],
                ]);
            }

            $activeAppointment = $lockedCase->appointments()
                ->whereIn('status', ['proposed', 'accepted'])
                ->lockForUpdate()
                ->exists();

            if ($activeAppointment) {
                abort(409, 'An active mediator appointment already exists for this case.');
            }

            $appointment = MediatorAppointment::query()->create([
                'mediation_case_id' => $lockedCase->id,
                'mediator_user_id' => $member->user_id,
                'proposed_by_user_id' => $request->user()->id,
                'status' => 'proposed',
                'conflict_cleared_at' => $declaration->declared_at,
            ]);

            $before = ['status' => $lockedCase->status];
            $lockedCase->forceFill(['status' => 'mediator_selection'])->save();

            $audit->record($request, $lockedCase, 'mediator.appointment_proposed', $before, [
                'mediator_user_id' => $member->user_id,
                'appointment_id' => $appointment->id,
            ]);

            return $appointment;
        });

        return response()->json([
            'message' => 'Mediator appointment proposed. The mediator must accept before appointment is confirmed.',
            'data' => $appointment,
        ], 201);
    }

    public function createHearing(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:190'],
            'starts_at' => ['required', 'date', 'after:now'],
            'duration_minutes' => ['required', 'integer', 'min:15', 'max:480'],
            'channel' => ['required', Rule::in(['in_person', 'video', 'hybrid'])],
            'venue_or_join_instructions' => ['nullable', 'string', 'max:3000'],
            'internal_notes' => ['nullable', 'string', 'max:5000'],
        ]);

        $hearing = DB::transaction(function () use ($request, $case, $audit, $data): CaseHearing {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);

            if (
                ! $lockedCase->registered_at
                || in_array($lockedCase->status, ['closed', 'withdrawn', 'settled'], true)
            ) {
                abort(409, 'Hearings can only be scheduled for an open registered case.');
            }

            $appointment = $lockedCase->appointments()
                ->where('status', 'accepted')
                ->lockForUpdate()
                ->latest()
                ->first();

            if (! $appointment) {
                throw ValidationException::withMessages([
                    'mediator' => ['An accepted mediator appointment is required before scheduling a hearing.'],
                ]);
            }

            $hearing = CaseHearing::query()->create([
                ...$data,
                'mediation_case_id' => $lockedCase->id,
                'created_by' => $request->user()->id,
            ]);

            $before = ['status' => $lockedCase->status];
            $lockedCase->forceFill(['status' => 'scheduled'])->save();

            $audit->record($request, $lockedCase, 'case_hearing.scheduled', $before, [
                'hearing_id' => $hearing->id,
                'starts_at' => $hearing->starts_at?->toIso8601String(),
            ]);

            return $hearing;
        });

        return response()->json(['data' => $hearing], 201);
    }

    public function rescheduleHearing(Request $request, MediationCase $case, CaseHearing $hearing, CaseAuditRecorder $audit): JsonResponse
    {
        abort_unless($hearing->mediation_case_id === $case->id, 404);

        $data = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:190'],
            'starts_at' => ['required', 'date', 'after:now'],
            'duration_minutes' => ['required', 'integer', 'min:15', 'max:480'],
            'channel' => ['required', Rule::in(['in_person', 'video', 'hybrid'])],
            'venue_or_join_instructions' => ['nullable', 'string', 'max:3000'],
            'internal_notes' => ['nullable', 'string', 'max:5000'],
        ]);

        $updated = DB::transaction(function () use ($request, $case, $hearing, $audit, $data): CaseHearing {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);
            $lockedHearing = CaseHearing::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->lockForUpdate()
                ->findOrFail($hearing->id);

            if ($lockedHearing->status !== 'scheduled' || in_array($lockedCase->status, ['settled', 'closed', 'withdrawn'], true)) {
                abort(409, 'Only a scheduled hearing in an open case can be rescheduled.');
            }

            $before = [
                'title' => $lockedHearing->title,
                'starts_at' => $lockedHearing->starts_at?->toIso8601String(),
                'duration_minutes' => $lockedHearing->duration_minutes,
                'channel' => $lockedHearing->channel,
            ];

            $lockedHearing->forceFill($data)->save();

            $audit->record($request, $lockedCase, 'case_hearing.rescheduled', $before, [
                'hearing_id' => $lockedHearing->id,
                'title' => $lockedHearing->title,
                'starts_at' => $lockedHearing->starts_at?->toIso8601String(),
                'duration_minutes' => $lockedHearing->duration_minutes,
                'channel' => $lockedHearing->channel,
            ]);

            return $lockedHearing;
        });

        return response()->json(['message' => 'Hearing rescheduled.', 'data' => $updated]);
    }

    public function updateHearingStatus(Request $request, MediationCase $case, CaseHearing $hearing, CaseAuditRecorder $audit): JsonResponse
    {
        abort_unless($hearing->mediation_case_id === $case->id, 404);

        $data = $request->validate([
            'status' => ['required', Rule::in(['completed', 'cancelled'])],
            'internal_notes' => ['nullable', 'string', 'max:5000'],
        ]);

        $updated = DB::transaction(function () use ($request, $case, $hearing, $audit, $data): CaseHearing {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);
            $lockedHearing = CaseHearing::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->lockForUpdate()
                ->findOrFail($hearing->id);

            if ($lockedHearing->status !== 'scheduled') {
                abort(409, 'Only a scheduled hearing can be completed or cancelled.');
            }

            $before = ['status' => $lockedHearing->status];
            $lockedHearing->forceFill([
                'status' => $data['status'],
                'internal_notes' => $data['internal_notes'] ?? $lockedHearing->internal_notes,
                'completed_at' => $data['status'] === 'completed' ? now() : null,
            ])->save();

            $audit->record($request, $lockedCase, 'case_hearing.status_updated', $before, [
                'hearing_id' => $lockedHearing->id,
                'status' => $lockedHearing->status,
            ]);

            $hasScheduledHearings = $lockedCase->hearings()
                ->where('status', 'scheduled')
                ->exists();

            if (! $hasScheduledHearings && $lockedCase->status === 'scheduled') {
                $caseBefore = ['status' => $lockedCase->status];
                $nextStatus = $lockedCase->mediation_started_at ? 'under_mediation' : 'mediator_appointed';
                $lockedCase->forceFill(['status' => $nextStatus])->save();

                $audit->record($request, $lockedCase, 'mediation_case.hearing_cycle_updated', $caseBefore, [
                    'status' => $lockedCase->status,
                    'last_hearing_id' => $lockedHearing->id,
                ]);
            }

            return $lockedHearing;
        });

        return response()->json(['data' => $updated]);
    }

    public function uploadDocument(Request $request, MediationCase $case, ClamAvDocumentScanner $scanner, CaseAuditRecorder $audit): JsonResponse
    {
        $data = $request->validate([
            'document' => ['required', 'file', 'max:20480', 'mimes:pdf,docx,xlsx,jpg,jpeg,png'],
            'document_type' => ['nullable', Rule::in(['supporting', 'submission', 'correspondence', 'order', 'institution_consent', 'settlement_agreement', 'other'])],
            'visibility' => ['nullable', Rule::in(['case_members', 'staff_only', 'partner_shared'])],
        ]);

        if (in_array($case->status, ['settled', 'closed', 'withdrawn'], true)) {
            abort(409, 'Documents cannot be uploaded to a closed case.');
        }

        $file = $data['document'];
        $scan = $scanner->scan($file->getRealPath());

        if ($scan !== 'clean') {
            $audit->record($request, $case, 'case_document.upload_rejected', [], [
                'scan_result' => $scan,
                'document_size' => $file->getSize(),
            ]);

            abort($scan === 'infected' ? 422 : 503, $scan === 'infected'
                ? 'The uploaded file failed malware scanning and was not stored.'
                : 'Malware scanning is unavailable. The file was not stored.');
        }

        $sha256 = hash_file('sha256', $file->getRealPath());
        if ($sha256 === false) {
            abort(503, 'Unable to calculate a secure document checksum.');
        }

        $extension = strtolower((string) ($file->guessExtension() ?: 'bin'));
        $diskName = (string) config('adr.document_disk', 'local');
        $storagePath = $file->storeAs(
            'case-documents/'.$case->id,
            Str::uuid()->toString().'.'.$extension,
            $diskName,
        );

        if (! $storagePath) {
            abort(503, 'The private document store is unavailable.');
        }

        $name = basename((string) $file->getClientOriginalName());
        $name = preg_replace('/[^\pL\pN._ -]/u', '_', $name) ?: 'case-document';

        try {
            $document = DB::transaction(function () use ($request, $case, $audit, $name, $storagePath, $file, $sha256, $data): CaseDocument {
                $document = CaseDocument::query()->create([
                    'mediation_case_id' => $case->id,
                    'uploaded_by' => $request->user()->id,
                    'original_filename' => mb_substr($name, 0, 190),
                    'storage_path' => $storagePath,
                    'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
                    'size_bytes' => $file->getSize(),
                    'sha256' => $sha256,
                    'document_type' => $data['document_type'] ?? 'supporting',
                    'visibility' => match ($data['document_type'] ?? '') {
                        'institution_consent' => 'staff_only',
                        'settlement_agreement' => 'case_members',
                        default => $data['visibility'] ?? 'case_members',
                    },
                    'scan_status' => 'clean',
                    'scanned_at' => now(),
                ]);

                $audit->record($request, $case, 'case_document.uploaded', [], [
                    'document_id' => $document->id,
                    'sha256' => $document->sha256,
                    'size_bytes' => $document->size_bytes,
                    'visibility' => $document->visibility,
                    'scan_status' => $document->scan_status,
                ]);

                return $document;
            });
        } catch (\Throwable $exception) {
            Storage::disk($diskName)->delete($storagePath);
            report($exception);
            throw $exception;
        }

        return response()->json([
            'message' => 'Document uploaded to private storage and passed malware scanning.',
            'data' => [
                'id' => $document->id,
                'filename' => $document->original_filename,
                'visibility' => $document->visibility,
                'scan_status' => $document->scan_status,
            ],
        ], 201);
    }

    public function downloadDocument(
        Request $request,
        MediationCase $case,
        CaseDocument $document,
        CaseAuditRecorder $audit,
    ): \Symfony\Component\HttpFoundation\StreamedResponse {
        abort_unless($document->mediation_case_id === $case->id, 404);

        $disk = Storage::disk(config('adr.document_disk', 'local'));

        if ($document->scan_status !== 'clean' || ! $disk->exists($document->storage_path)) {
            abort(404, 'This document is unavailable.');
        }

        $audit->record($request, $case, 'case_document.downloaded_by_staff', [], [
            'document_id' => $document->id,
            'sha256' => $document->sha256,
        ]);

        return $disk->download($document->storage_path, $document->original_filename, [
            'Content-Type' => 'application/octet-stream',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }

    public function auditTrail(MediationCase $case): JsonResponse
    {
        $events = \App\Models\AdminAuditLog::query()
            ->with('user:id,name,email')
            ->where('subject_type', class_basename(MediationCase::class))
            ->where('subject_id', $case->id)
            ->latest('created_at')
            ->limit(100)
            ->get(['id', 'user_id', 'action', 'before_payload', 'after_payload', 'ip_address', 'created_at']);

        return response()->json([
            'data' => $events->map(fn ($event): array => [
                'id' => $event->id,
                'actor' => $event->user?->name,
                'action' => $event->action,
                'before' => $event->before_payload,
                'after' => $event->after_payload,
                'ip_address' => $event->ip_address,
                'created_at' => $event->created_at,
            ])->values(),
        ]);
    }


    public function closeCase(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        if (! $case->registered_at || $case->outcome()->exists() || in_array($case->status, ['settled', 'closed', 'withdrawn'], true)) {
            abort(409, 'Only an open registered case without a recorded outcome can be closed.');
        }

        $data = $request->validate([
            'outcome_type' => ['required', Rule::in(['settled', 'partially_settled', 'not_settled', 'withdrawn', 'other'])],
            'outcome_summary' => ['required', 'string', 'min:30', 'max:5000'],
            'agreement_reference' => ['nullable', 'string', 'max:120'],
        ]);

        if (in_array($data['outcome_type'], ['settled', 'partially_settled'], true)) {
            $agreementExists = $case->documents()
                ->where('document_type', 'settlement_agreement')
                ->where('visibility', 'case_members')
                ->where('scan_status', 'clean')
                ->exists();

            if (! $agreementExists || blank($data['agreement_reference'] ?? null)) {
                throw ValidationException::withMessages([
                    'agreement_reference' => ['A clean-scanned settlement agreement and its reference are required for a settled outcome.'],
                ]);
            }
        }

        $result = DB::transaction(function () use ($request, $case, $data, $audit): array {
            $locked = MediationCase::query()->lockForUpdate()->findOrFail($case->id);

            if ($locked->outcome()->exists() || ! $locked->registered_at) {
                abort(409, 'This case already has an outcome or has not been registered.');
            }

            $outcome = $locked->outcome()->create([
                'recorded_by' => $request->user()->id,
                'outcome_type' => $data['outcome_type'],
                'outcome_summary' => $data['outcome_summary'],
                'agreement_reference' => $data['agreement_reference'] ?? null,
                'closed_at' => now(),
            ]);

            $nextStatus = match ($data['outcome_type']) {
                'settled', 'partially_settled' => 'settled',
                'withdrawn' => 'withdrawn',
                default => 'closed',
            };

            $before = ['status' => $locked->status];
            $locked->forceFill(['status' => $nextStatus, 'closed_at' => now()])->save();

            $audit->record($request, $locked, 'mediation_case.outcome_recorded', $before, [
                'outcome_id' => $outcome->id,
                'outcome_type' => $outcome->outcome_type,
                'agreement_reference' => $outcome->agreement_reference,
                'status' => $locked->status,
            ]);

            return [
                'reference' => $locked->reference,
                'status' => $locked->status,
                'outcome_type' => $outcome->outcome_type,
                'closed_at' => $outcome->closed_at,
            ];
        });

        return response()->json([
            'message' => 'Case outcome recorded and the case has been closed.',
            'data' => $result,
        ]);
    }


    public function commenceMediation(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        if (! $case->registered_at) {
            throw ValidationException::withMessages([
                'registration' => ['The case must be formally registered before mediation can commence.'],
            ]);
        }

        if (! $case->appointments()->where('status', 'accepted')->exists()) {
            throw ValidationException::withMessages([
                'mediator' => ['An accepted mediator appointment is required before mediation can commence.'],
            ]);
        }

        if (! in_array($case->status, ['mediator_appointed', 'scheduled'], true)) {
            abort(409, 'This case is not ready to commence mediation.');
        }

        $result = DB::transaction(function () use ($request, $case, $audit): array {
            $locked = MediationCase::query()->lockForUpdate()->findOrFail($case->id);

            if (! $locked->registered_at || ! $locked->appointments()->where('status', 'accepted')->exists()) {
                throw ValidationException::withMessages([
                    'mediator' => ['Registration and accepted mediator appointment are required.'],
                ]);
            }

            if (! in_array($locked->status, ['mediator_appointed', 'scheduled'], true)) {
                abort(409, 'This case is no longer ready to commence mediation.');
            }

            $before = ['status' => $locked->status];
            $locked->forceFill([
                'status' => 'under_mediation',
                'mediation_started_at' => now(),
            ])->save();

            $audit->record($request, $locked, 'mediation_case.commenced', $before, [
                'status' => $locked->status,
                'mediation_started_at' => $locked->mediation_started_at?->toIso8601String(),
            ]);

            return [
                'reference' => $locked->reference,
                'status' => $locked->status,
                'mediation_started_at' => $locked->mediation_started_at,
            ];
        });

        return response()->json([
            'message' => 'Mediation commencement has been recorded.',
            'data' => $result,
        ]);
    }


    public function revokeMediatorMember(
        Request $request,
        MediationCase $case,
        CaseMember $member,
        CaseAuditRecorder $audit,
    ): JsonResponse {
        abort_unless($member->mediation_case_id === $case->id && $member->membership_role === 'mediator', 404);

        return $this->revokeMember($request, $case, $member, $audit);
    }

    public function revokeMember(
        Request $request,
        MediationCase $case,
        CaseMember $member,
        CaseAuditRecorder $audit,
    ): JsonResponse {
        abort_unless($member->mediation_case_id === $case->id, 404);

        if ($member->revoked_at) {
            abort(409, 'This case membership has already been revoked.');
        }

        DB::transaction(function () use ($request, $case, $member, $audit): void {
            $lockedMember = CaseMember::query()->lockForUpdate()->findOrFail($member->id);

            if ($lockedMember->revoked_at) {
                abort(409, 'This case membership has already been revoked.');
            }

            if ($lockedMember->membership_role === 'mediator') {
                $appointment = MediatorAppointment::query()
                    ->where('mediation_case_id', $case->id)
                    ->where('mediator_user_id', $lockedMember->user_id)
                    ->whereIn('status', ['proposed', 'accepted'])
                    ->lockForUpdate()
                    ->latest()
                    ->first();

                if ($appointment) {
                    $appointment->forceFill([
                        'status' => 'ended',
                        'ended_at' => now(),
                    ])->save();

                    if (in_array($case->status, ['mediator_appointed', 'scheduled', 'under_mediation'], true)) {
                        $before = ['status' => $case->status];
                        $case->forceFill(['status' => 'mediator_selection'])->save();
                        $audit->record($request, $case, 'mediator.appointment_ended', $before, [
                            'appointment_id' => $appointment->id,
                            'mediator_user_id' => $lockedMember->user_id,
                            'reason' => 'case_membership_revoked',
                        ]);
                    }
                }
            }

            PortalInvitation::query()
                ->where('case_member_id', $lockedMember->id)
                ->whereNull('accepted_at')
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);

            $lockedMember->forceFill(['revoked_at' => now()])->save();

            $audit->record($request, $case, 'case_member.revoked', [
                'membership_role' => $lockedMember->membership_role,
                'accepted_at' => $lockedMember->accepted_at?->toIso8601String(),
                'revoked_at' => null,
            ], [
                'membership_role' => $lockedMember->membership_role,
                'user_id' => $lockedMember->user_id,
                'revoked_at' => $lockedMember->revoked_at?->toIso8601String(),
            ]);
        });

        return response()->json(['message' => 'Case access has been revoked.']);
    }

}
