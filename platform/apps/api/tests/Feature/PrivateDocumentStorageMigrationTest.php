<?php

namespace Tests\Feature;

use App\Models\MediationApplicationDocument;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PrivateDocumentStorageMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_private_document_copy_command_copies_and_verifies_content_without_changing_database_paths(): void
    {
        Storage::fake('local');
        Storage::fake('private_documents_s3');

        $path = 'mediation-application-documents/application_form/application.pdf';
        $contents = "%PDF-1.4\nSynthetic private application form\n%%EOF";

        Storage::disk('local')->put($path, $contents);

        $document = MediationApplicationDocument::query()->create([
            'slot' => 'application_form',
            'title' => 'One-party application',
            'title_bn' => 'এক পক্ষের আবেদন',
            'original_filename' => 'application.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => strlen($contents),
            'is_active' => true,
        ]);

        $this->artisan('llca:copy-private-documents', [
            '--source' => 'local',
            '--target' => 'private_documents_s3',
        ])->assertExitCode(0);

        $this->assertSame($contents, Storage::disk('private_documents_s3')->get($path));
        $this->assertSame($path, $document->fresh()->storage_path);
        $this->assertTrue(Storage::disk('local')->exists($path));
    }

    public function test_private_document_copy_dry_run_does_not_write_to_destination(): void
    {
        Storage::fake('local');
        Storage::fake('private_documents_s3');

        $path = 'mediation-application-documents/application_form/dry-run.pdf';
        $contents = "%PDF-1.4\nDry run only\n%%EOF";

        Storage::disk('local')->put($path, $contents);

        MediationApplicationDocument::query()->create([
            'slot' => 'application_form',
            'title' => 'Dry-run form',
            'title_bn' => 'ড্রাই রান ফরম',
            'original_filename' => 'dry-run.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => strlen($contents),
            'is_active' => true,
        ]);

        $this->artisan('llca:copy-private-documents', [
            '--source' => 'local',
            '--target' => 'private_documents_s3',
            '--dry-run' => true,
        ])->assertExitCode(0);

        $this->assertFalse(Storage::disk('private_documents_s3')->exists($path));
        $this->assertTrue(Storage::disk('local')->exists($path));
    }

    public function test_private_document_copy_does_not_overwrite_a_different_destination_object(): void
    {
        Storage::fake('local');
        Storage::fake('private_documents_s3');

        $path = 'mediation-application-documents/application_form/conflict.pdf';
        Storage::disk('local')->put($path, "%PDF-1.4\nSource copy\n%%EOF");
        Storage::disk('private_documents_s3')->put($path, "%PDF-1.4\nDifferent target content\n%%EOF");

        MediationApplicationDocument::query()->create([
            'slot' => 'application_form',
            'title' => 'Conflict form',
            'title_bn' => 'কনফ্লিক্ট ফরম',
            'original_filename' => 'conflict.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => 40,
            'is_active' => true,
        ]);

        $this->artisan('llca:copy-private-documents', [
            '--source' => 'local',
            '--target' => 'private_documents_s3',
        ])->assertExitCode(1);

        $this->assertSame(
            "%PDF-1.4\nDifferent target content\n%%EOF",
            Storage::disk('private_documents_s3')->get($path),
        );
    }
}
