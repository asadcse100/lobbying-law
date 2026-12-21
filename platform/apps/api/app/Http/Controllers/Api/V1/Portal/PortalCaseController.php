<?php

namespace App\Http\Controllers\Api\V1\Portal;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\CaseConsent;
use App\Models\CaseDocument;
use App\Models\CaseHearing;
use App\Models\CaseMember;
use App\Models\MediationCase;
use App\Models\MediatorAppointment;
use App\Models\MediatorConflictDeclaration;
use App\Services\CaseAuditRecorder;
use App\Services\ClamAvDocumentScanner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PortalCaseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $memberships = CaseMember::query()
            ->with('mediationCase:id,reference,title,status,created_at,registered_at')
            ->where('user_id', $request->user()->id)
            ->whereNotNull('accepted_at')
            ->whereNull('revoked_at')
            ->latest('accepted_at')
            ->get();

        return response()->json([
            'data' => $memberships->map(fn (CaseMember $member): array => [
                'id' => $member->mediationCase->id,
                'reference' => $member->mediationCase->reference,
                'title' => $member->mediationCase->title,
                'status' => $member->mediationCase->status,
                'membership_role' => $member->membership_role,
                'registered_at' => $member->mediationCase->registered_at,
            ])->values(),
        ]);
    }

    public function show(Request $request, MediationCase $case): JsonResponse
    {
        $member = $this->memberFor($case, $request);
        $mediatorPending = $this->mediatorNeedsAppointment($case, $member);

        $parties = $case->parties()->with('organization:id,name,type')->get()->map(fn ($party): array => [
            'name' => $party->name,
            'party_type' => $party->party_type,
            'organization' => $party->organization?->name,
        ]);

        // Expose only safe, client-facing case milestones. Internal audit payloads,
        // staff notes, actor identities and IP addresses are never returned to the portal.
        $publicActions = [
            'case_consent.recorded',
            'mediator.conflict_declaration_submitted',
            'mediation_case.institution_consent_recorded',
            'mediation_case.registered',
            'mediation_case.commenced',
            'mediator.appointment_proposed',
            'mediator.appointment_accepted',
            'mediator.appointment_declined',
            'mediator.appointment_ended',
            'case_hearing.scheduled',
            'case_hearing.status_updated',
            'mediation_case.outcome_recorded',
        ];
        $activity = AdminAuditLog::query()
            ->where('subject_type', class_basename(MediationCase::class))
            ->where('subject_id', $case->id)
            ->whereIn('action', $publicActions)
            ->latest('created_at')
            ->limit(30)
            ->get(['id', 'action', 'created_at'])
            ->map(fn (AdminAuditLog $event): array => [
                'id' => $event->id,
                'action' => $event->action,
                'created_at' => $event->created_at,
            ])->values();

        $data = [
            'id' => $case->id,
            'reference' => $case->reference,
            'title' => $case->title,
            'status' => $case->status,
            'registered_at' => $case->registered_at,
            'mediation_started_at' => $case->mediation_started_at,
            'membership_role' => $member->membership_role,
            'summary' => $mediatorPending ? null : $case->summary,
            'dispute_category' => $case->dispute_category,
            'claim_amount_band' => $mediatorPending ? null : $case->claim_amount_band,
            'parties' => $parties,
            'consent' => $member->case_party_id
                ? $case->consents()->where('case_party_id', $member->case_party_id)->latest('signed_at')->first(['decision', 'terms_version', 'terms_sha256', 'terms_snapshot', 'signed_at'])
                : null,
            'hearings' => $mediatorPending ? [] : $this->visibleHearings($case),
            'documents' => ! $case->registered_at || $mediatorPending ? [] : $this->visibleDocuments($case),
            'mediator_conflict_declared' => $member->membership_role === 'mediator'
                ? MediatorConflictDeclaration::query()->where('mediation_case_id', $case->id)->where('mediator_user_id', $request->user()->id)->exists()
                : null,
            'mediator_appointment_status' => $member->membership_role === 'mediator'
                ? $case->appointments()->where('mediator_user_id', $request->user()->id)->latest()->value('status')
                : null,
            'outcome' => $mediatorPending ? null : $case->outcome()->first(['outcome_type', 'outcome_summary', 'agreement_reference', 'closed_at']),
            'activity' => $mediatorPending ? [] : $activity,
            'consent_terms' => $member->case_party_id && config('adr.consent_terms_approved')
                ? [
                    'version' => config('adr.consent_terms_version'),
                    'en' => config('adr.consent_terms_en'),
                    'bn' => config('adr.consent_terms_bn'),
                ]
                : null,
        ];

        return response()->json(['data' => $data]);
    }

    public function submitConsent(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $member = $this->memberFor($case, $request);

        if (! $member->case_party_id) {
            abort(403, 'This account is not linked to a disputing party on this case.');
        }

        if (! config('adr.consent_terms_approved')) {
            abort(503, 'The mediation consent wording has not yet been approved for electronic use.');
        }

        $data = $request->validate([
            'decision' => ['required', Rule::in(['granted', 'declined'])],
        ]);

        $termsVersion = (string) config('adr.consent_terms_version');
        $termsSnapshot = (string) config('adr.consent_terms_en')."\n".(string) config('adr.consent_terms_bn');

        $consent = DB::transaction(function () use ($request, $case, $member, $audit, $data, $termsVersion, $termsSnapshot): CaseConsent {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);

            if ($lockedCase->status !== 'consent_pending' || $lockedCase->registered_at) {
                abort(409, 'Consent cannot be recorded after case registration.');
            }

            $lockedMember = CaseMember::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (
                $lockedMember->revoked_at
                || ! $lockedMember->accepted_at
                || $lockedMember->case_party_id !== $member->case_party_id
            ) {
                abort(403, 'Your active case-party membership is required to record consent.');
            }

            $party = $lockedCase->parties()
                ->whereKey($lockedMember->case_party_id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $party->consent_required || $party->user_id !== $request->user()->id) {
                abort(403, 'You may only record consent for the party account linked to your invitation.');
            }

            $consent = CaseConsent::query()->create([
                'mediation_case_id' => $lockedCase->id,
                'case_party_id' => $party->id,
                'signed_by_user_id' => $request->user()->id,
                'consent_type' => 'mediation',
                'decision' => $data['decision'],
                'terms_version' => $termsVersion,
                'terms_sha256' => hash('sha256', $termsSnapshot),
                'terms_snapshot' => $termsSnapshot,
                'signature_method' => 'authenticated_portal',
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 500),
                'signed_at' => now(),
            ]);

            $audit->record($request, $lockedCase, 'case_consent.recorded', [], [
                'party_id' => $party->id,
                'decision' => $consent->decision,
                'terms_version' => $termsVersion,
                'consent_id' => $consent->id,
            ]);

            return $consent;
        });

        return response()->json([
            'message' => $data['decision'] === 'granted'
                ? 'Your authenticated consent has been recorded. The case is not registered until all required parties and the institution have consented.'
                : 'Your decision not to consent has been recorded. The case cannot be registered on this basis.',
            'data' => ['decision' => $consent->decision, 'signed_at' => $consent->signed_at],
        ], 201);
    }

    public function submitConflictDeclaration(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $member = $this->memberFor($case, $request);
        abort_unless($member->membership_role === 'mediator', 403);

        if (! in_array($case->status, ['registered', 'mediator_selection'], true)) {
            abort(409, 'Conflict declarations are available after case registration.');
        }

        $already = MediatorConflictDeclaration::query()
            ->where('mediation_case_id', $case->id)
            ->where('mediator_user_id', $request->user()->id)
            ->exists();

        if ($already) {
            abort(409, 'A conflict declaration has already been submitted and cannot be overwritten.');
        }

        $data = $request->validate([
            'declaration' => ['required', Rule::in(['no_conflict', 'conflict_identified'])],
            'statement' => ['nullable', 'string', 'max:3000'],
        ]);

        if ($data['declaration'] === 'conflict_identified' && blank($data['statement'] ?? null)) {
            throw ValidationException::withMessages([
                'statement' => ['Provide a brief explanation so the case manager can arrange an alternate mediator.'],
            ]);
        }

        $declaration = MediatorConflictDeclaration::query()->create([
            'mediation_case_id' => $case->id,
            'mediator_user_id' => $request->user()->id,
            'declaration' => $data['declaration'],
            'statement' => $data['statement'] ?? null,
            'declared_at' => now(),
        ]);

        if ($data['declaration'] === 'conflict_identified') {
            $member->forceFill(['revoked_at' => now()])->save();
        } else {
            $member->forceFill(['access_level' => 'conflict_cleared'])->save();
        }

        $audit->record($request, $case, 'mediator.conflict_declaration_submitted', [], [
            'mediator_user_id' => $request->user()->id,
            'declaration' => $declaration->declaration,
        ]);

        return response()->json([
            'message' => $data['declaration'] === 'no_conflict'
                ? 'Your no-conflict declaration has been recorded. A case manager must still confirm the appointment.'
                : 'Your conflict declaration has been recorded and your case access has been stopped.',
            'data' => ['declaration' => $declaration->declaration],
        ], 201);
    }

    public function acceptAppointment(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $member = $this->memberFor($case, $request);
        abort_unless($member->membership_role === 'mediator', 403);

        $result = DB::transaction(function () use ($request, $case, $member, $audit): array {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);

            if ($lockedCase->status !== 'mediator_selection') {
                abort(409, 'The case is no longer awaiting mediator appointment acceptance.');
            }

            $lockedMember = CaseMember::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (
                $lockedMember->membership_role !== 'mediator'
                || ! $lockedMember->accepted_at
                || $lockedMember->revoked_at
                || $lockedMember->id !== $member->id
            ) {
                abort(403, 'An active mediator case membership is required.');
            }

            $declaration = MediatorConflictDeclaration::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->where('mediator_user_id', $request->user()->id)
                ->lockForUpdate()
                ->first();

            if (! $declaration || $declaration->declaration !== 'no_conflict') {
                abort(403, 'A recorded no-conflict declaration is required.');
            }

            $appointment = MediatorAppointment::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->where('mediator_user_id', $request->user()->id)
                ->where('status', 'proposed')
                ->lockForUpdate()
                ->latest()
                ->firstOrFail();

            $appointment->forceFill([
                'status' => 'accepted',
                'accepted_at' => now(),
                'appointed_at' => now(),
            ])->save();

            $lockedMember->forceFill(['access_level' => 'standard'])->save();
            $before = ['status' => $lockedCase->status];
            $lockedCase->forceFill(['status' => 'mediator_appointed'])->save();

            $audit->record($request, $lockedCase, 'mediator.appointment_accepted', $before, [
                'appointment_id' => $appointment->id,
                'mediator_user_id' => $request->user()->id,
            ]);

            return [
                'status' => $appointment->status,
                'appointed_at' => $appointment->appointed_at,
            ];
        });

        return response()->json([
            'message' => 'Mediator appointment accepted and confirmed.',
            'data' => $result,
        ]);
    }


    public function declineAppointment(Request $request, MediationCase $case, CaseAuditRecorder $audit): JsonResponse
    {
        $member = $this->memberFor($case, $request);
        abort_unless($member->membership_role === 'mediator', 403);

        $result = DB::transaction(function () use ($request, $case, $member, $audit): array {
            $lockedCase = MediationCase::query()->lockForUpdate()->findOrFail($case->id);
            $lockedMember = CaseMember::query()->lockForUpdate()->findOrFail($member->id);

            if ($lockedMember->revoked_at || $lockedMember->user_id !== $request->user()->id) {
                abort(404);
            }

            $appointment = MediatorAppointment::query()
                ->where('mediation_case_id', $lockedCase->id)
                ->where('mediator_user_id', $request->user()->id)
                ->where('status', 'proposed')
                ->lockForUpdate()
                ->latest()
                ->firstOrFail();

            $appointment->forceFill([
                'status' => 'declined',
                'ended_at' => now(),
            ])->save();

            $lockedMember->forceFill(['revoked_at' => now()])->save();

            $before = ['status' => $lockedCase->status];
            if (! in_array($lockedCase->status, ['settled', 'closed', 'withdrawn'], true)) {
                $lockedCase->forceFill(['status' => 'mediator_selection'])->save();
            }

            $audit->record($request, $lockedCase, 'mediator.appointment_declined', $before, [
                'appointment_id' => $appointment->id,
                'mediator_user_id' => $request->user()->id,
                'case_member_id' => $lockedMember->id,
                'revoked_at' => $lockedMember->revoked_at?->toIso8601String(),
            ]);

            return [
                'appointment_status' => $appointment->status,
                'case_status' => $lockedCase->status,
            ];
        });

        return response()->json([
            'message' => 'The appointment proposal has been declined and this case invitation access has ended.',
            'data' => $result,
        ]);
    }

    public function uploadDocument(Request $request, MediationCase $case, ClamAvDocumentScanner $scanner, CaseAuditRecorder $audit): JsonResponse
    {
        $member = $this->memberFor($case, $request);
        $this->assertMediatorAppointedForSensitiveAccess($case, $member);

        if (! $case->registered_at) {
            abort(409, 'Case documents become available after formal case registration.');
        }

        if (in_array($case->status, ['settled', 'closed', 'withdrawn'], true)) {
            abort(409, 'Documents cannot be uploaded to a closed case.');
        }

        $data = $request->validate([
            'document' => ['required', 'file', 'max:20480', 'mimes:pdf,docx,xlsx,jpg,jpeg,png'],
            'document_type' => ['nullable', Rule::in(['supporting', 'submission', 'correspondence', 'order', 'other'])],
            'visibility' => ['nullable', Rule::in(['case_members', 'staff_only'])],
        ]);

        $file = $data['document'];
        $scan = $scanner->scan($file->getRealPath());

        if ($scan !== 'clean') {
            $audit->record($request, $case, 'case_document.upload_rejected', [], [
                'scan_result' => $scan,
                'document_size' => $file->getSize(),
            ]);

            if ($scan === 'infected') {
                abort(422, 'The uploaded file failed malware scanning and was not stored.');
            }

            abort(503, 'Malware scanning is unavailable. The file was not stored; contact the system administrator.');
        }

        $sha256 = hash_file('sha256', $file->getRealPath());
        if ($sha256 === false) {
            abort(503, 'Unable to calculate a secure document checksum.');
        }

        $extension = strtolower((string) ($file->guessExtension() ?: 'bin'));
        $path = $file->storeAs(
            'case-documents/'.$case->id,
            Str::uuid()->toString().'.'.$extension,
            config('adr.document_disk', 'local'),
        );

        if (! $path) {
            abort(503, 'The private document store is unavailable.');
        }

        $originalName = basename((string) $file->getClientOriginalName());
        $originalName = preg_replace('/[^\pL\pN._ -]/u', '_', $originalName) ?: 'case-document';
        $originalName = mb_substr($originalName, 0, 190);
        $staffOnly = in_array($request->user()->role, ['super_admin', 'admin', 'case_manager'], true)
            && ($data['visibility'] ?? 'case_members') === 'staff_only';

        try {
            $document = DB::transaction(function () use ($request, $case, $audit, $originalName, $path, $file, $sha256, $data, $staffOnly): CaseDocument {
                $document = CaseDocument::query()->create([
                    'mediation_case_id' => $case->id,
                    'uploaded_by' => $request->user()->id,
                    'original_filename' => $originalName,
                    'storage_path' => $path,
                    'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
                    'size_bytes' => $file->getSize(),
                    'sha256' => $sha256,
                    'document_type' => $data['document_type'] ?? 'supporting',
                    'visibility' => $staffOnly ? 'staff_only' : 'case_members',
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
            Storage::disk(config('adr.document_disk', 'local'))->delete($path);
            report($exception);
            throw $exception;
        }

        return response()->json([
            'message' => 'Document uploaded to private storage and passed malware scanning.',
            'data' => $this->documentPayload($document),
        ], 201);
    }

    public function downloadDocument(
        Request $request,
        MediationCase $case,
        CaseDocument $document,
        CaseAuditRecorder $audit,
    ): StreamedResponse {
        abort_unless($document->mediation_case_id === $case->id, 404);
        $member = $this->memberFor($case, $request);
        $this->assertMediatorAppointedForSensitiveAccess($case, $member);

        if (! $case->registered_at) {
            abort(404, 'Documents are unavailable before case registration.');
        }

        if ($document->visibility === 'staff_only' && ! in_array($request->user()->role, ['super_admin', 'admin', 'case_manager'], true)) {
            abort(404);
        }

        if ($document->scan_status !== 'clean' || ! Storage::disk(config('adr.document_disk', 'local'))->exists($document->storage_path)) {
            abort(404, 'This document is unavailable.');
        }

        $audit->record($request, $case, 'case_document.downloaded', [], [
            'document_id' => $document->id,
            'sha256' => $document->sha256,
        ]);

        return Storage::disk(config('adr.document_disk', 'local'))->download($document->storage_path, $document->original_filename, [
            'Content-Type' => 'application/octet-stream',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }

    private function memberFor(MediationCase $case, Request $request): CaseMember
    {
        return $case->members()
            ->where('user_id', $request->user()->id)
            ->whereNotNull('accepted_at')
            ->whereNull('revoked_at')
            ->firstOrFail();
    }

    private function mediatorNeedsAppointment(MediationCase $case, CaseMember $member): bool
    {
        if ($member->membership_role !== 'mediator') {
            return false;
        }

        return ! $case->appointments()
            ->where('mediator_user_id', $member->user_id)
            ->where('status', 'accepted')
            ->exists();
    }

    private function assertMediatorAppointedForSensitiveAccess(MediationCase $case, CaseMember $member): void
    {
        if ($member->membership_role === 'mediator' && $this->mediatorNeedsAppointment($case, $member)) {
            abort(403, 'A mediator may access case documents only after the appointment is accepted.');
        }
    }

    private function visibleHearings(MediationCase $case): array
    {
        return $case->hearings()
            ->whereIn('status', ['scheduled', 'completed'])
            ->orderBy('starts_at')
            ->get(['id', 'title', 'starts_at', 'duration_minutes', 'channel', 'venue_or_join_instructions', 'status'])
            ->map(fn (CaseHearing $hearing): array => [
                'id' => $hearing->id,
                'title' => $hearing->title,
                'starts_at' => $hearing->starts_at,
                'duration_minutes' => $hearing->duration_minutes,
                'channel' => $hearing->channel,
                'venue_or_join_instructions' => $hearing->venue_or_join_instructions,
                'status' => $hearing->status,
            ])->all();
    }

    private function visibleDocuments(MediationCase $case): array
    {
        return $case->documents()
            ->where('visibility', 'case_members')
            ->where('scan_status', 'clean')
            ->latest()
            ->get()
            ->map(fn (CaseDocument $document): array => $this->documentPayload($document))
            ->all();
    }

    private function documentPayload(CaseDocument $document): array
    {
        return [
            'id' => $document->id,
            'filename' => $document->original_filename,
            'document_type' => $document->document_type,
            'size_bytes' => $document->size_bytes,
            'scan_status' => $document->scan_status,
            'created_at' => $document->created_at,
        ];
    }
}
