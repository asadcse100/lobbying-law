<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\MediationApplicationDocument;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class PublicMediationApplicationDocumentController extends Controller
{
    public function index(): JsonResponse
    {
        $documents = MediationApplicationDocument::query()
            ->where('is_active', true)
            ->orderBy('slot')
            ->get([
                'id',
                'slot',
                'title',
                'title_bn',
                'description',
                'description_bn',
                'original_filename',
                'size_bytes',
            ]);

        return response()->json(['data' => $documents]);
    }

    public function download(int $document)
    {
        $record = MediationApplicationDocument::query()
            ->whereKey($document)
            ->where('is_active', true)
            ->firstOrFail();

        $disk = Storage::disk(config('adr.document_disk', 'local'));
        abort_unless($disk->exists($record->storage_path), 404, 'The requested PDF is not available.');

        return $disk->download(
            $record->storage_path,
            $record->original_filename,
            [
                'Content-Type' => 'application/pdf',
                'X-Content-Type-Options' => 'nosniff',
                'Cache-Control' => 'public, max-age=300',
            ]
        );
    }
}
