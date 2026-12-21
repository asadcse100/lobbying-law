<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\MediationApplicationDocument;
use App\Services\ClamAvDocumentScanner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class AdminMediationApplicationDocumentController extends Controller
{
    private const SLOTS = [
        'application_form' => [
            'title' => 'Mediation Application Form for One Party',
            'title_bn' => 'এক পক্ষের জন্য মধ্যস্থতার আবেদন ফরম',
        ],
        'mediation_guidelines' => [
            'title' => 'Mediation Application Form for Multi Party',
            'title_bn' => 'একাধিক পক্ষের জন্য মধ্যস্থতার আবেদন ফরম',
        ],
    ];

    public function index(Request $request): JsonResponse
    {
        $this->authorizeSettings($request);

        $documents = MediationApplicationDocument::query()->get()->keyBy('slot');

        return response()->json([
            'data' => collect(array_keys(self::SLOTS))
                ->map(fn (string $slot): array => $this->present($slot, $documents->get($slot)))
                ->values(),
        ]);
    }

    public function store(Request $request, string $slot, ClamAvDocumentScanner $scanner): JsonResponse
    {
        $this->authorizeSettings($request);
        abort_unless(array_key_exists($slot, self::SLOTS), 404, 'Unknown mediation document slot.');

        $data = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'title_bn' => ['required', 'string', 'max:190'],
            'description' => ['nullable', 'string', 'max:2000'],
            'description_bn' => ['nullable', 'string', 'max:2000'],
            'is_active' => ['required', 'boolean'],
            'file' => ['nullable', 'file', 'mimes:pdf', 'mimetypes:application/pdf', 'max:20480'],
        ]);

        $current = MediationApplicationDocument::query()->where('slot', $slot)->first();
        $file = $request->file('file');

        if (! $current && ! $file) {
            throw ValidationException::withMessages([
                'file' => 'Upload a PDF file before publishing this document.',
            ]);
        }

        $newPath = null;
        $diskName = config('adr.document_disk', 'local');
        if ($file) {
            $scan = $scanner->scan($file->getRealPath());
            if ($scan !== 'clean') {
                return response()->json([
                    'message' => $scan === 'infected'
                        ? 'The PDF was rejected by the malware scanner.'
                        : 'Malware scanning is unavailable. The PDF was not stored.',
                ], $scan === 'infected' ? 422 : 503);
            }

            $newPath = $file->storeAs(
                'mediation-application-documents/'.$slot,
                Str::uuid().'.pdf',
                $diskName
            );

            if (! $newPath) {
                throw new \RuntimeException('The PDF could not be stored.');
            }
        }

        $oldPath = null;

        try {
            $document = DB::transaction(function () use ($request, $data, $slot, $file, $newPath, &$oldPath): MediationApplicationDocument {
                $record = MediationApplicationDocument::query()
                    ->where('slot', $slot)
                    ->lockForUpdate()
                    ->first() ?? new MediationApplicationDocument(['slot' => $slot]);

                $before = $record->exists ? [
                    'title' => $record->title,
                    'title_bn' => $record->title_bn,
                    'file_name' => $record->original_filename,
                    'is_active' => $record->is_active,
                ] : null;

                $oldPath = $record->storage_path;
                $record->title = $data['title'];
                $record->title_bn = $data['title_bn'];
                $record->description = $data['description'] ?? null;
                $record->description_bn = $data['description_bn'] ?? null;
                $record->is_active = (bool) $data['is_active'];

                if ($file && $newPath) {
                    $originalName = basename(str_replace('\\', '/', $file->getClientOriginalName()));
                    $record->original_filename = Str::limit($originalName, 190, '');
                    $record->storage_path = $newPath;
                    $record->mime_type = 'application/pdf';
                    $record->size_bytes = $file->getSize();
                    $record->uploaded_by = $request->user()->id;
                }

                $record->save();

                AdminAuditLog::query()->create([
                    'user_id' => $request->user()->id,
                    'action' => 'mediation_application_document.updated',
                    'subject_type' => MediationApplicationDocument::class,
                    'subject_id' => $record->id,
                    'before_payload' => $before,
                    'after_payload' => [
                        'slot' => $slot,
                        'title' => $record->title,
                        'title_bn' => $record->title_bn,
                        'file_name' => $record->original_filename,
                        'is_active' => $record->is_active,
                    ],
                    'ip_address' => $request->ip(),
                    'user_agent' => substr((string) $request->userAgent(), 0, 500),
                    'created_at' => now(),
                ]);

                return $record->fresh();
            });
        } catch (Throwable $error) {
            if ($newPath) {
                Storage::disk(config('adr.document_disk', 'local'))->delete($newPath);
            }
            throw $error;
        }

        if ($newPath && $oldPath && $oldPath !== $newPath) {
            Storage::disk(config('adr.document_disk', 'local'))->delete($oldPath);
        }

        return response()->json([
            'message' => 'Mediation application document saved.',
            'data' => $this->present($slot, $document),
        ]);
    }

    public function destroy(Request $request, string $slot): JsonResponse
    {
        $this->authorizeSettings($request);
        abort_unless(array_key_exists($slot, self::SLOTS), 404, 'Unknown mediation document slot.');

        $document = MediationApplicationDocument::query()->where('slot', $slot)->firstOrFail();
        $storagePath = $document->storage_path;

        DB::transaction(function () use ($request, $document, $slot): void {
            AdminAuditLog::query()->create([
                'user_id' => $request->user()->id,
                'action' => 'mediation_application_document.deleted',
                'subject_type' => MediationApplicationDocument::class,
                'subject_id' => $document->id,
                'before_payload' => [
                    'slot' => $slot,
                    'title' => $document->title,
                    'file_name' => $document->original_filename,
                    'is_active' => $document->is_active,
                ],
                'after_payload' => null,
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 500),
                'created_at' => now(),
            ]);

            $document->delete();
        });

        Storage::disk(config('adr.document_disk', 'local'))->delete($storagePath);

        return response()->json(['message' => 'Mediation application document removed.']);
    }

    private function authorizeSettings(Request $request): void
    {
        abort_unless(
            $request->user()?->hasPermissionTo('settings.general.manage'),
            403,
            'You do not have permission to manage mediation application documents.'
        );
    }

    private function present(string $slot, ?MediationApplicationDocument $document): array
    {
        $defaults = self::SLOTS[$slot];

        return [
            'slot' => $slot,
            'title' => $document?->title ?? $defaults['title'],
            'title_bn' => $document?->title_bn ?? $defaults['title_bn'],
            'description' => $document?->description,
            'description_bn' => $document?->description_bn,
            'is_active' => (bool) ($document?->is_active ?? false),
            'file_name' => $document?->original_filename,
            'size_bytes' => $document?->size_bytes,
            'uploaded_at' => $document?->updated_at?->toIso8601String(),
        ];
    }
}
