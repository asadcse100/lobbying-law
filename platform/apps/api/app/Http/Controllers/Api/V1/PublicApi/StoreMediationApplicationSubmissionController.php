<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\MediationApplicationSubmission;
use App\Services\ClamAvDocumentScanner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Throwable;

class StoreMediationApplicationSubmissionController extends Controller
{
    public function __invoke(Request $request, ClamAvDocumentScanner $scanner): JsonResponse
    {
        $data = $request->validate([
            'application_type' => ['required', 'string', Rule::in(['one_party', 'multi_party'])],
            'file' => ['required', 'file', 'mimes:pdf', 'mimetypes:application/pdf', 'max:20480'],
        ]);

        $file = $data['file'];
        $scan = $scanner->scan($file->getPathname());

        if ($scan !== 'clean') {
            return response()->json([
                'message' => $scan === 'infected'
                    ? 'The uploaded PDF was rejected by the security scanner.'
                    : 'The secure upload service is temporarily unavailable. The PDF was not accepted.',
            ], $scan === 'infected' ? 422 : 503);
        }

        $contents = file_get_contents($file->getPathname());
        $path = 'mediation-application-submissions/'.Str::uuid().'.pdf';

        if ($contents === false || ! Storage::disk(config('adr.document_disk', 'local'))->put($path, $contents, ['visibility' => 'private'])) {
            return response()->json([
                'message' => 'The secure document store is unavailable. No application was submitted.',
            ], 503);
        }

        try {
            $submission = DB::transaction(function () use ($data, $file, $path): MediationApplicationSubmission {
                $originalName = basename(str_replace('\\', '/', $file->getClientOriginalName()));

                return MediationApplicationSubmission::query()->create([
                    'reference' => 'MED-'.now()->format('Y').'-'.Str::upper(Str::random(8)),
                    'application_type' => $data['application_type'],
                    'original_filename' => Str::limit($originalName, 190, ''),
                    'storage_path' => $path,
                    'mime_type' => 'application/pdf',
                    'size_bytes' => $file->getSize(),
                    'sha256' => hash_file('sha256', $file->getPathname()),
                    'scan_status' => 'clean',
                    'scanned_at' => now(),
                    'status' => 'received',
                ]);
            });
        } catch (Throwable $error) {
            Storage::disk(config('adr.document_disk', 'local'))->delete($path);
            throw $error;
        }

        return response()->json([
            'message' => 'Your completed mediation application PDF has been received for initial review.',
            'data' => [
                'reference' => $submission->reference,
                'status' => $submission->status,
            ],
        ], 201);
    }
}
