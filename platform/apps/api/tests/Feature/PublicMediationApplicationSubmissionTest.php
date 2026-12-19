<?php

namespace Tests\Feature;

use App\Models\MediationApplicationSubmission;
use App\Services\ClamAvDocumentScanner;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PublicMediationApplicationSubmissionTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_upload_a_completed_one_party_application_pdf(): void
    {
        Storage::fake('local');
        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('clean');
        });

        $response = $this->post('/api/v1/public/mediation-applications', [
            'application_type' => 'one_party',
            'file' => UploadedFile::fake()->createWithContent(
                'completed-one-party-application.pdf',
                "%PDF-1.4\nCompleted application\n%%EOF"
            ),
        ], ['Accept' => 'application/json']);

        $response->assertCreated()
            ->assertJsonStructure(['message', 'data' => ['reference', 'status']])
            ->assertJsonPath('data.status', 'received')
            ->assertJsonMissingPath('data.email')
            ->assertJsonMissingPath('data.applicant_name');

        $submission = MediationApplicationSubmission::query()->firstOrFail();

        $this->assertDatabaseHas('mediation_application_submissions', [
            'id' => $submission->id,
            'application_type' => 'one_party',
            'original_filename' => 'completed-one-party-application.pdf',
            'status' => 'received',
            'scan_status' => 'clean',
        ]);
        Storage::disk('local')->assertExists($submission->storage_path);
    }

    public function test_public_can_upload_a_completed_multi_party_application_pdf(): void
    {
        Storage::fake('local');
        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('clean');
        });

        $this->post('/api/v1/public/mediation-applications', [
            'application_type' => 'multi_party',
            'file' => UploadedFile::fake()->createWithContent(
                'completed-multi-party-application.pdf',
                "%PDF-1.4\nCompleted multi-party application\n%%EOF"
            ),
        ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'received');

        $this->assertDatabaseHas('mediation_application_submissions', [
            'application_type' => 'multi_party',
            'status' => 'received',
        ]);
    }

    public function test_public_cannot_upload_a_non_pdf_file(): void
    {
        Storage::fake('local');

        $this->postJson('/api/v1/public/mediation-applications', [
            'application_type' => 'one_party',
            'file' => UploadedFile::fake()->createWithContent('application.txt', 'plain text'),
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['file']);

        $this->assertDatabaseCount('mediation_application_submissions', 0);
    }

    public function test_an_unavailable_security_scanner_does_not_store_the_submission(): void
    {
        Storage::fake('local');
        $this->mock(ClamAvDocumentScanner::class, function ($mock): void {
            $mock->shouldReceive('scan')->once()->andReturn('unavailable');
        });

        $this->post('/api/v1/public/mediation-applications', [
            'application_type' => 'one_party',
            'file' => UploadedFile::fake()->createWithContent(
                'completed-application.pdf',
                "%PDF-1.4\nCompleted application\n%%EOF"
            ),
        ], ['Accept' => 'application/json'])->assertStatus(503);

        $this->assertDatabaseCount('mediation_application_submissions', 0);
        $this->assertSame([], Storage::disk('local')->allFiles('mediation-application-submissions'));
    }
}
