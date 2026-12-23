<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdrRequest;
use App\Models\AdminAuditLog;
use App\Models\Enquiry;
use App\Models\FeeQuoteRequest;
use App\Models\MediationApplicationSubmission;
use App\Models\OnlineMediationApplication;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminIntakeController extends Controller
{
    public function adrRequests(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['nullable', 'string', Rule::in([
                'received', 'screening', 'awaiting_documents',
                'awaiting_mutual_consent', 'declined', 'withdrawn',
            ])],
            'search' => ['nullable', 'string', 'max:120'],
        ]);

        $query = AdrRequest::query()->select([
            'id', 'reference', 'applicant_type', 'organisation', 'applicant_name',
            'email', 'phone', 'counterparty_name', 'dispute_category',
            'claim_amount_band', 'summary', 'status', 'created_at',
        ]);

        $this->applyFilters($query, $filters, ['reference', 'organisation', 'applicant_name', 'email']);

        return response()->json(['data' => $query->latest()->paginate(25)->withQueryString()]);
    }

    public function mediationApplications(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['nullable', 'string', Rule::in([
                'received', 'screening', 'awaiting_documents',
                'awaiting_mutual_consent', 'declined', 'withdrawn',
            ])],
            'search' => ['nullable', 'string', 'max:120'],
        ]);

        $query = MediationApplicationSubmission::query()->select([
            'id', 'reference', 'application_type', 'original_filename',
            'size_bytes', 'status', 'created_at',
        ]);

        $this->applyFilters($query, $filters, ['reference', 'application_type', 'original_filename']);

        return response()->json(['data' => $query->latest()->paginate(25)->withQueryString()]);
    }

    public function downloadMediationApplication(Request $request, int $id)
    {
        $submission = MediationApplicationSubmission::query()->findOrFail($id);
        $disk = Storage::disk(config('adr.document_disk', 'local'));

        abort_unless(
            $submission->scan_status === 'clean' && $disk->exists($submission->storage_path),
            404,
            'The requested application document is not available.'
        );

        AdminAuditLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'mediation_application.downloaded',
            'subject_type' => MediationApplicationSubmission::class,
            'subject_id' => $submission->id,
            'after_payload' => [
                'reference' => $submission->reference,
                'sha256' => $submission->sha256,
            ],
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return $disk->download($submission->storage_path, $submission->original_filename, [
            'Content-Type' => 'application/pdf',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function onlineMediationApplications(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['nullable', 'string', Rule::in([
                'received', 'screening', 'awaiting_documents',
                'awaiting_mutual_consent', 'declined', 'withdrawn',
            ])],
            'search' => ['nullable', 'string', 'max:120'],
        ]);

        $query = OnlineMediationApplication::query()->select([
            'id', 'reference', 'applicant_type', 'applicant_name', 'organisation',
            'email', 'phone', 'counterparty_name', 'dispute_category',
            'claim_amount_band', 'summary', 'party_count', 'language',
            'status', 'created_at',
        ]);

        $this->applyFilters($query, $filters, ['reference', 'applicant_name', 'email', 'organisation']);

        return response()->json(['data' => $query->latest()->paginate(25)->withQueryString()]);
    }

    public function showOnlineMediationApplication(Request $request, int $id): JsonResponse
    {
        $application = OnlineMediationApplication::query()->findOrFail($id);

        AdminAuditLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'online_mediation_application.viewed',
            'subject_type' => OnlineMediationApplication::class,
            'subject_id' => $application->id,
            'after_payload' => ['reference' => $application->reference],
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return response()->json([
            'data' => [
                'id' => $application->id,
                'reference' => $application->reference,
                'applicant_name' => $application->applicant_name,
                'email' => $application->email,
                'phone' => $application->phone,
                'organisation' => $application->organisation,
                'counterparty_name' => $application->counterparty_name,
                'dispute_category' => $application->dispute_category,
                'claim_amount_band' => $application->claim_amount_band,
                'summary' => $application->summary,
                'party_count' => $application->party_count,
                'language' => $application->language,
                'status' => $application->status,
                'created_at' => $application->created_at,
                'application_data' => $application->application_data,
            ],
        ])->header('Cache-Control', 'private, no-store')->header('Pragma', 'no-cache');
    }

    public function updateOnlineMediationApplicationStatus(Request $request, int $id): JsonResponse
    {
        return $this->updateStatus(
            $request,
            OnlineMediationApplication::class,
            $id,
            'online_mediation_application.status_updated',
            [
                'received' => ['screening', 'declined', 'withdrawn'],
                'screening' => ['awaiting_documents', 'awaiting_mutual_consent', 'declined', 'withdrawn'],
                'awaiting_documents' => ['screening', 'awaiting_mutual_consent', 'declined', 'withdrawn'],
                'awaiting_mutual_consent' => ['screening', 'declined', 'withdrawn'],
                'case_created' => [],
                'declined' => [],
                'withdrawn' => [],
            ],
        );
    }

    public function enquiries(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['nullable', 'string', Rule::in(['new', 'in_progress', 'responded', 'closed', 'spam'])],
            'search' => ['nullable', 'string', 'max:120'],
        ]);

        $query = Enquiry::query()->select([
            'id', 'reference', 'name', 'email', 'phone', 'organisation',
            'subject', 'message', 'status', 'created_at',
        ]);

        $this->applyFilters($query, $filters, ['reference', 'name', 'email', 'organisation', 'subject']);

        return response()->json(['data' => $query->latest()->paginate(25)->withQueryString()]);
    }

    public function feeQuotes(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['nullable', 'string', Rule::in(['new', 'reviewing', 'issued', 'accepted', 'declined', 'closed'])],
            'search' => ['nullable', 'string', 'max:120'],
        ]);

        $query = FeeQuoteRequest::query()->select([
            'id', 'reference', 'name', 'email', 'phone', 'organisation',
            'dispute_type', 'claim_amount_range', 'details', 'status', 'created_at',
        ]);

        $this->applyFilters($query, $filters, ['reference', 'name', 'email', 'organisation', 'dispute_type']);

        return response()->json(['data' => $query->latest()->paginate(25)->withQueryString()]);
    }

    public function updateAdrStatus(Request $request, int $id): JsonResponse
    {
        return $this->updateStatus(
            $request,
            AdrRequest::class,
            $id,
            'adr_request.status_updated',
            [
                'received' => ['screening', 'declined', 'withdrawn'],
                'screening' => ['awaiting_documents', 'awaiting_mutual_consent', 'declined', 'withdrawn'],
                'awaiting_documents' => ['screening', 'awaiting_mutual_consent', 'declined', 'withdrawn'],
                'awaiting_mutual_consent' => ['screening', 'declined', 'withdrawn'],
                'case_created' => [],
                'declined' => [],
                'withdrawn' => [],
            ],
        );
    }

    public function updateMediationApplicationStatus(Request $request, int $id): JsonResponse
    {
        return $this->updateStatus(
            $request,
            MediationApplicationSubmission::class,
            $id,
            'mediation_application.status_updated',
            [
                'received' => ['screening', 'declined', 'withdrawn'],
                'screening' => ['awaiting_documents', 'awaiting_mutual_consent', 'declined', 'withdrawn'],
                'awaiting_documents' => ['screening', 'awaiting_mutual_consent', 'declined', 'withdrawn'],
                'awaiting_mutual_consent' => ['screening', 'declined', 'withdrawn'],
                'declined' => [],
                'withdrawn' => [],
            ],
        );
    }

    public function updateEnquiryStatus(Request $request, int $id): JsonResponse
    {
        return $this->updateStatus(
            $request,
            Enquiry::class,
            $id,
            'enquiry.status_updated',
            [
                'new' => ['in_progress', 'responded', 'closed', 'spam'],
                'in_progress' => ['responded', 'closed', 'spam'],
                'responded' => ['in_progress', 'closed'],
                'closed' => [],
                'spam' => [],
            ],
        );
    }

    public function updateFeeQuoteStatus(Request $request, int $id): JsonResponse
    {
        return $this->updateStatus(
            $request,
            FeeQuoteRequest::class,
            $id,
            'fee_quote.status_updated',
            [
                'new' => ['reviewing', 'issued', 'declined'],
                'reviewing' => ['issued', 'declined'],
                'issued' => ['accepted', 'declined', 'closed'],
                'accepted' => [],
                'declined' => [],
                'closed' => [],
            ],
        );
    }

    /**
     * @param  class-string<Model>  $modelClass
     * @param  array<string, list<string>>  $transitions
     */
    private function updateStatus(
        Request $request,
        string $modelClass,
        int $id,
        string $action,
        array $transitions,
    ): JsonResponse {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(array_merge(...array_values($transitions)))],
        ]);

        $result = DB::transaction(function () use ($request, $modelClass, $id, $action, $transitions, $validated): array {
            /** @var Model $record */
            $record = $modelClass::query()->lockForUpdate()->findOrFail($id);
            $current = (string) $record->getAttribute('status');
            $next = $validated['status'];

            if (! in_array($next, $transitions[$current] ?? [], true)) {
                throw ValidationException::withMessages([
                    'status' => ["The record cannot transition from {$current} to {$next}."],
                ]);
            }

            $record->forceFill(['status' => $next])->save();

            AdminAuditLog::query()->create([
                'user_id' => $request->user()->id,
                'action' => $action,
                'subject_type' => $modelClass,
                'subject_id' => $record->getKey(),
                'before_payload' => ['status' => $current],
                'after_payload' => ['status' => $next],
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 500),
                'created_at' => now(),
            ]);

            return [
                'reference' => $record->getAttribute('reference'),
                'status' => $next,
            ];
        });

        return response()->json([
            'message' => 'Intake status updated.',
            'data' => $result,
        ]);
    }

    /**
     * @param  Builder<Model>  $query
     * @param  array{status?: string|null, search?: string|null}  $filters
     * @param  list<string>  $searchColumns
     */
    private function applyFilters(Builder $query, array $filters, array $searchColumns): void
    {
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $search = trim((string) ($filters['search'] ?? ''));

        if ($search === '') {
            return;
        }

        $query->where(function (Builder $builder) use ($searchColumns, $search): void {
            foreach ($searchColumns as $index => $column) {
                $method = $index === 0 ? 'where' : 'orWhere';
                $builder->{$method}($column, 'like', '%'.$search.'%');
            }
        });
    }
}
