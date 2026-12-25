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
        $documents = MediationApplicationDocument::query()->where('is_active', true)->orderBy('slot')->get([
            'id', 'slot', 'title', 'title_bn', 'description', 'description_bn', 'original_filename', 'size_bytes', 'word_original_filename', 'word_size_bytes',
        ]);
        return response()->json(['data' => $documents]);
    }
    public function download(int $document) { return $this->downloadFormat($document, 'pdf'); }
    public function downloadWord(int $document) { return $this->downloadFormat($document, 'word'); }
    private function downloadFormat(int $document, string $format)
    {
        $record = MediationApplicationDocument::query()->whereKey($document)->where('is_active', true)->firstOrFail();
        $path = $format === 'word' ? $record->word_storage_path : $record->storage_path;
        $filename = $format === 'word' ? $record->word_original_filename : $record->original_filename;
        $mimeType = $format === 'word' ? $record->word_mime_type : $record->mime_type;
        abort_unless($path && $filename, 404, 'The requested application document is not available.');
        $disk = Storage::disk(config('adr.document_disk', 'local'));
        abort_unless($disk->exists($path), 404, 'The requested application document is not available.');
        return $disk->download($path, $filename, [
            'Content-Type' => $mimeType ?: 'application/octet-stream',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age=300',
        ]);
    }
}
