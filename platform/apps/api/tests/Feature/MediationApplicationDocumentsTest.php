<?php

namespace Tests\Feature;

use App\Models\MediationApplicationDocument;
use App\Services\ClamAvDocumentScanner;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediationApplicationDocumentsTest extends TestCase
{
    use RefreshDatabase;

    private function administrator(): User
    {
        return User::query()->forceCreate([
            'name' => 'Document Administrator',
            'email' => 'documents-admin@example.test',
            'password' => 'a-long-test-password',
            'role' => 'admin',
            'is_active' => true,
            'two_factor_secret' => 'test-mfa-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function test_admin_can_upload_and_publish_a_mediation_application_pdf(): void
    {
        Storage::fake('local');
        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('clean');
        });
        $admin = $this->administrator();

        $this->actingAs($admin)->withHeader('Accept', 'application/json')->post('/api/v1/admin/settings/mediation-documents/application_form', [
            'title' => 'Mediation Application Form',
            'title_bn' => 'মধ্যস্থতার আবেদন ফরম',
            'description' => 'Download and complete this form.',
            'description_bn' => 'ফরমটি ডাউনলোড করে পূরণ করুন।',
            'is_active' => true,
            'file' => UploadedFile::fake()->createWithContent('mediation-application.pdf', "%PDF-1.4\nApplication form\n%%EOF"),
        ])->assertOk()
            ->assertJsonPath('data.slot', 'application_form')
            ->assertJsonPath('data.is_active', true)
            ->assertJsonPath('data.file_name', 'mediation-application.pdf');

        $document = MediationApplicationDocument::query()->where('slot', 'application_form')->firstOrFail();

        $this->assertTrue(Storage::disk('local')->exists($document->storage_path));
        $this->assertDatabaseHas('admin_audit_logs', [
            'user_id' => $admin->id,
            'action' => 'mediation_application_document.updated',
            'subject_id' => $document->id,
        ]);

        $this->getJson('/api/v1/public/mediation-application-documents')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Mediation Application Form');

        $this->get('/api/v1/public/mediation-application-documents/'.$document->id.'/download')
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf')
            ->assertHeader('x-content-type-options', 'nosniff');
    }

    public function test_admin_can_upload_and_download_a_word_version_for_a_mediation_form(): void
    {
        Storage::fake('local');
        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->twice()->andReturn('clean');
        });
        $admin = $this->administrator();

        $this->actingAs($admin)->withHeader('Accept', 'application/json')
            ->post('/api/v1/admin/settings/mediation-documents/application_form', [
                'title' => 'Mediation Application Form',
                'title_bn' => 'মধ্যস্থতার আবেদন ফরম',
                'is_active' => true,
                'file' => UploadedFile::fake()->createWithContent('mediation-application.pdf', "%PDF-1.4\nApplication form\n%%EOF"),
                'word_file' => UploadedFile::fake()->create('mediation-application.docx', 24, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
            ])
            ->assertOk()
            ->assertJsonPath('data.file_name', 'mediation-application.pdf')
            ->assertJsonPath('data.word_file_name', 'mediation-application.docx');

        $document = MediationApplicationDocument::query()->where('slot', 'application_form')->firstOrFail();
        $this->assertTrue(Storage::disk('local')->exists($document->storage_path));
        $this->assertTrue(Storage::disk('local')->exists($document->word_storage_path));

        $this->get('/api/v1/public/mediation-application-documents/'.$document->id.'/download-word')
            ->assertOk()
            ->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
            ->assertHeader('x-content-type-options', 'nosniff');
    }

    public function test_admin_can_replace_only_the_word_file_without_changing_the_existing_pdf(): void
    {
        Storage::fake('local');
        $admin = $this->administrator();
        $pdfPath = 'mediation-application-documents/application_form/current.pdf';
        Storage::disk('local')->put($pdfPath, "%PDF-1.4\nExisting PDF\n%%EOF");
        $document = MediationApplicationDocument::query()->create([
            'slot' => 'application_form',
            'title' => 'Mediation Application Form',
            'title_bn' => 'মধ্যস্থতার আবেদন ফরম',
            'original_filename' => 'current.pdf',
            'storage_path' => $pdfPath,
            'mime_type' => 'application/pdf',
            'size_bytes' => 24,
            'is_active' => true,
        ]);

        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('clean');
        });

        $this->actingAs($admin)->withHeader('Accept', 'application/json')
            ->post('/api/v1/admin/settings/mediation-documents/application_form', [
                'title' => 'Mediation Application Form',
                'title_bn' => 'মধ্যস্থতার আবেদন ফরম',
                'is_active' => true,
                'word_file' => UploadedFile::fake()->create('updated-form.doc', 24, 'application/msword'),
            ])
            ->assertOk()
            ->assertJsonPath('data.file_name', 'current.pdf')
            ->assertJsonPath('data.word_file_name', 'updated-form.doc');

        $document->refresh();
        $this->assertSame($pdfPath, $document->storage_path);
        $this->assertTrue(Storage::disk('local')->exists($pdfPath));
        $this->assertTrue(Storage::disk('local')->exists($document->word_storage_path));
    }

    public function test_inactive_document_is_not_listed_or_downloadable(): void
    {
        Storage::fake('local');
        $path = 'mediation-application-documents/application_form/inactive.pdf';
        Storage::disk('local')->put($path, "%PDF-1.4\nHidden\n%%EOF");

        $document = MediationApplicationDocument::query()->create([
            'slot' => 'application_form',
            'title' => 'Inactive form',
            'title_bn' => 'নিষ্ক্রিয় ফরম',
            'original_filename' => 'inactive.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => 20,
            'is_active' => false,
        ]);

        $this->getJson('/api/v1/public/mediation-application-documents')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->get('/api/v1/public/mediation-application-documents/'.$document->id.'/download')
            ->assertNotFound();
    }

    public function test_application_pdf_upload_fails_closed_when_the_malware_scanner_is_unavailable(): void
    {
        Storage::fake('local');
        $admin = $this->administrator();

        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('unavailable');
        });

        $this->actingAs($admin)->withHeader('Accept', 'application/json')
            ->post('/api/v1/admin/settings/mediation-documents/application_form', [
                'title' => 'Mediation Application Form',
                'title_bn' => 'মধ্যস্থতার আবেদন ফরম',
                'is_active' => true,
                'file' => UploadedFile::fake()->createWithContent('mediation-application.pdf', "%PDF-1.4\nApplication form\n%%EOF"),
            ])
            ->assertStatus(503);

        $this->assertDatabaseCount('mediation_application_documents', 0);
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_application_pdf_upload_rejects_a_malware_detection(): void
    {
        Storage::fake('local');
        $admin = $this->administrator();

        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('infected');
        });

        $this->actingAs($admin)->withHeader('Accept', 'application/json')
            ->post('/api/v1/admin/settings/mediation-documents/application_form', [
                'title' => 'Mediation Application Form',
                'title_bn' => 'মধ্যস্থতার আবেদন ফরম',
                'is_active' => true,
                'file' => UploadedFile::fake()->createWithContent('mediation-application.pdf', "%PDF-1.4\nApplication form\n%%EOF"),
            ])
            ->assertStatus(422);

        $this->assertDatabaseCount('mediation_application_documents', 0);
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_only_staff_with_general_settings_permission_can_manage_application_documents(): void
    {
        $editor = User::query()->forceCreate([
            'name' => 'Content Editor',
            'email' => 'content-editor-docs@example.test',
            'password' => 'a-long-test-password',
            'role' => 'content_manager',
            'is_active' => true,
            'two_factor_secret' => 'test-mfa-secret',
            'two_factor_confirmed_at' => now(),
        ]);

        $this->actingAs($editor)
            ->getJson('/api/v1/admin/settings/mediation-documents')
            ->assertForbidden();
    }

    public function test_non_pdf_upload_is_rejected(): void
    {
        Storage::fake('local');

        $this->actingAs($this->administrator())
            ->withHeader('Accept', 'application/json')
            ->post('/api/v1/admin/settings/mediation-documents/application_form', [
                'title' => 'Application',
                'title_bn' => 'আবেদন',
                'is_active' => true,
                'file' => UploadedFile::fake()->createWithContent('not-a-pdf.txt', 'plain text'),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['file']);

        $this->assertDatabaseCount('mediation_application_documents', 0);
    }

    public function test_admin_can_remove_a_pdf_and_its_private_storage_file(): void
    {
        Storage::fake('local');
        $admin = $this->administrator();
        $path = 'mediation-application-documents/mediation_guidelines/guidelines.pdf';
        Storage::disk('local')->put($path, "%PDF-1.4\nGuidelines\n%%EOF");

        $document = MediationApplicationDocument::query()->create([
            'slot' => 'mediation_guidelines',
            'title' => 'Guidelines',
            'title_bn' => 'নির্দেশিকা',
            'original_filename' => 'guidelines.pdf',
            'storage_path' => $path,
            'mime_type' => 'application/pdf',
            'size_bytes' => 20,
            'uploaded_by' => $admin->id,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->deleteJson('/api/v1/admin/settings/mediation-documents/mediation_guidelines')
            ->assertOk();

        $this->assertDatabaseMissing('mediation_application_documents', ['id' => $document->id]);
        $this->assertFalse(Storage::disk('local')->exists($path));
        $this->assertDatabaseHas('admin_audit_logs', [
            'user_id' => $admin->id,
            'action' => 'mediation_application_document.deleted',
            'subject_id' => $document->id,
        ]);
    }
}
