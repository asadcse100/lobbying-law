<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\CaseDocument;
use App\Models\ClientDocument;
use App\Models\MediationApplicationDocument;
use App\Models\MediationApplicationSubmission;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminFileManagerController extends Controller
{
    private const KINDS = [
        'case_document',
        'client_document',
        'mediation_application_document',
        'mediation_application_submission',
        'cms_media',
    ];

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'kind' => ['nullable', 'string', Rule::in(self::KINDS)],
            'search' => ['nullable', 'string', 'max:120'],
            'per_page' => ['nullable', 'integer', 'min:10', 'max:100'],
        ]);

        $user = $request->user();
        $kind = $filters['kind'] ?? null;

        if ($kind !== null) {
            abort_unless($this->canViewKind($user, $kind), 403);
        }

        $parts = [];

        if ($this->canViewKind($user, 'case_document')) {
            $parts[] = DB::table('case_documents as d')
                ->join('mediation_cases as c', 'c.id', '=', 'd.mediation_case_id')
                ->leftJoin('users as uploader', 'uploader.id', '=', 'd.uploaded_by')
                ->selectRaw("
                    'case_document' as kind,
                    d.id as id,
                    d.original_filename as filename,
                    d.document_type as category,
                    d.mime_type as mime_type,
                    d.size_bytes as size_bytes,
                    d.scan_status as scan_status,
                    'active' as record_status,
                    d.created_at as created_at,
                    c.reference as source_reference,
                    uploader.name as uploaded_by,
                    d.visibility as visibility,
                    c.title as context_title
                ");
        }

        if ($this->canViewKind($user, 'client_document')) {
            $parts[] = DB::table('client_documents as d')
                ->leftJoin('users as uploader', 'uploader.id', '=', 'd.uploaded_by')
                ->leftJoin('users as owner', 'owner.id', '=', 'd.owner_user_id')
                ->selectRaw("
                    'client_document' as kind,
                    d.id as id,
                    d.original_filename as filename,
                    d.category as category,
                    d.mime_type as mime_type,
                    d.size_bytes as size_bytes,
                    d.scan_status as scan_status,
                    CASE WHEN d.archived_at IS NULL THEN 'active' ELSE 'archived' END as record_status,
                    d.created_at as created_at,
                    owner.email as source_reference,
                    uploader.name as uploaded_by,
                    d.access_scope as visibility,
                    d.title as context_title
                ");
        }

        if ($this->canViewKind($user, 'mediation_application_document')) {
            $parts[] = DB::table('mediation_application_documents as d')
                ->leftJoin('users as uploader', 'uploader.id', '=', 'd.uploaded_by')
                ->selectRaw("
                    'mediation_application_document' as kind,
                    d.id as id,
                    d.original_filename as filename,
                    d.slot as category,
                    d.mime_type as mime_type,
                    d.size_bytes as size_bytes,
                    'clean' as scan_status,
                    CASE WHEN d.is_active = 1 THEN 'active' ELSE 'inactive' END as record_status,
                    d.updated_at as created_at,
                    d.slot as source_reference,
                    uploader.name as uploaded_by,
                    'public_download' as visibility,
                    d.title as context_title
                ");
        }

        if ($this->canViewKind($user, 'mediation_application_submission')) {
            $parts[] = DB::table('mediation_application_submissions as d')
                ->selectRaw("
                    'mediation_application_submission' as kind,
                    d.id as id,
                    d.original_filename as filename,
                    d.application_type as category,
                    d.mime_type as mime_type,
                    d.size_bytes as size_bytes,
                    d.scan_status as scan_status,
                    d.status as record_status,
                    d.created_at as created_at,
                    d.reference as source_reference,
                    NULL as uploaded_by,
                    'staff_only' as visibility,
                    d.application_type as context_title
                ");
        }

        if ($this->canViewKind($user, 'cms_media')) {
            $driver = DB::connection()->getDriverName();
            $pathExpression = $driver === 'sqlite'
                ? "json_extract(log.after_payload, '$.path')"
                : "JSON_UNQUOTE(JSON_EXTRACT(log.after_payload, '$.path'))";
            $filenameExpression = $driver === 'sqlite'
                ? "json_extract(log.after_payload, '$.original_filename')"
                : "JSON_UNQUOTE(JSON_EXTRACT(log.after_payload, '$.original_filename'))";
            $sizeExpression = $driver === 'sqlite'
                ? "CAST(json_extract(log.after_payload, '$.size_bytes') AS INTEGER)"
                : "CAST(JSON_UNQUOTE(JSON_EXTRACT(log.after_payload, '$.size_bytes')) AS UNSIGNED)";

            $parts[] = DB::table('admin_audit_logs as log')
                ->leftJoin('users as uploader', 'uploader.id', '=', 'log.user_id')
                ->where('log.action', 'cms.cover_image.uploaded')
                ->whereRaw($pathExpression.' IS NOT NULL')
                ->selectRaw("
                    'cms_media' as kind,
                    log.id as id,
                    COALESCE($filenameExpression, 'cms-image') as filename,
                    'cover_image' as category,
                    'image/*' as mime_type,
                    $sizeExpression as size_bytes,
                    'not_scanned' as scan_status,
                    'public' as record_status,
                    log.created_at as created_at,
                    NULL as source_reference,
                    uploader.name as uploaded_by,
                    'public' as visibility,
                    'CMS cover image' as context_title
                ");
        }

        if ($parts === []) {
            return response()->json([
                'data' => [
                    'data' => [],
                    'current_page' => 1,
                    'last_page' => 1,
                    'per_page' => (int) ($filters['per_page'] ?? 25),
                    'total' => 0,
                ],
                'meta' => ['available_kinds' => []],
            ]);
        }

        /** @var Builder $union */
        $union = array_shift($parts);
        foreach ($parts as $part) {
            $union->unionAll($part);
        }

        $query = DB::query()->fromSub($union, 'file_records')
            ->when($kind, fn (Builder $builder) => $builder->where('kind', $kind))
            ->when($filters['search'] ?? null, function (Builder $builder, string $search): void {
                $term = '%'.trim($search).'%';
                $builder->where(function (Builder $nested) use ($term): void {
                    $nested->where('filename', 'like', $term)
                        ->orWhere('category', 'like', $term)
                        ->orWhere('source_reference', 'like', $term)
                        ->orWhere('context_title', 'like', $term)
                        ->orWhere('uploaded_by', 'like', $term);
                });
            });

        $perPage = (int) ($filters['per_page'] ?? 25);
        $items = $query->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        $availableKinds = array_values(array_filter(self::KINDS, fn (string $item): bool => $this->canViewKind($user, $item)));

        return response()->json([
            'data' => $items,
            'meta' => ['available_kinds' => $availableKinds],
        ]);
    }

    public function download(Request $request, string $kind, int $id): StreamedResponse
    {
        abort_unless(in_array($kind, self::KINDS, true), 404);

        $user = $request->user();
        abort_unless($this->canViewKind($user, $kind), 403);

        $privateDisk = (string) config('adr.document_disk', 'local');

        if ($kind === 'case_document') {
            $document = CaseDocument::query()->findOrFail($id);
            abort_unless($document->scan_status === 'clean', 404);
            return $this->downloadFromDisk($request, $privateDisk, $document->storage_path, $document->original_filename, CaseDocument::class, $document->id, $document->sha256);
        }

        if ($kind === 'client_document') {
            $document = ClientDocument::query()->findOrFail($id);
            abort_unless($document->scan_status === 'clean' && $document->archived_at === null, 404);
            return $this->downloadFromDisk($request, $privateDisk, $document->storage_path, $document->original_filename, ClientDocument::class, $document->id, $document->sha256);
        }

        if ($kind === 'mediation_application_document') {
            $document = MediationApplicationDocument::query()->findOrFail($id);
            return $this->downloadFromDisk($request, $privateDisk, $document->storage_path, $document->original_filename, MediationApplicationDocument::class, $document->id, null);
        }

        if ($kind === 'mediation_application_submission') {
            $document = MediationApplicationSubmission::query()->findOrFail($id);
            abort_unless($document->scan_status === 'clean', 404);
            return $this->downloadFromDisk($request, $privateDisk, $document->storage_path, $document->original_filename, MediationApplicationSubmission::class, $document->id, $document->sha256);
        }

        $mediaLog = AdminAuditLog::query()
            ->whereKey($id)
            ->where('action', 'cms.cover_image.uploaded')
            ->firstOrFail();
        $path = (string) ($mediaLog->after_payload['path'] ?? '');

        abort_unless(
            str_starts_with($path, 'cms/')
            && ! str_contains($path, '..')
            && ! str_contains($path, '\\'),
            404
        );

        return $this->downloadFromDisk(
            $request,
            'public',
            $path,
            (string) ($mediaLog->after_payload['original_filename'] ?? basename($path)),
            AdminAuditLog::class,
            $mediaLog->id,
            null,
        );
    }

    private function canViewKind(object $user, string $kind): bool
    {
        return match ($kind) {
            'case_document' => $user->hasPermissionTo('cases.view') && $user->hasPermissionTo('cases.documents.manage'),
            'client_document' => $user->hasPermissionTo('files.client_documents.view'),
            'mediation_application_document' => $user->hasPermissionTo('settings.general.manage'),
            'mediation_application_submission' => $user->hasPermissionTo('intake.view'),
            'cms_media' => $user->hasPermissionTo('cms.content.manage') || $user->hasPermissionTo('cms.pages.manage'),
            default => false,
        };
    }

    private function downloadFromDisk(
        Request $request,
        string $diskName,
        string $path,
        string $filename,
        string $subjectType,
        int $subjectId,
        ?string $sha256,
    ): StreamedResponse {
        $disk = Storage::disk($diskName);
        abort_unless($disk->exists($path), 404, 'The requested file is not available.');

        AdminAuditLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'file_manager.downloaded',
            'subject_type' => class_basename($subjectType),
            'subject_id' => $subjectId,
            'after_payload' => array_filter([
                'disk' => $diskName,
                'filename' => basename($filename),
                'sha256' => $sha256,
            ], static fn ($value) => $value !== null),
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return $disk->download($path, basename($filename), [
            'Content-Type' => 'application/octet-stream',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }
}
