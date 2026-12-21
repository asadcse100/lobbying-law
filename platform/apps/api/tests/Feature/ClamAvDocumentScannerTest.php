<?php

namespace Tests\Feature;

use App\Services\ClamAvDocumentScanner;
use Tests\TestCase;

class ClamAvDocumentScannerTest extends TestCase
{
    public function test_unreadable_or_missing_file_is_not_marked_clean(): void
    {
        $scanner = app(ClamAvDocumentScanner::class);

        $this->assertSame(
            'unavailable',
            $scanner->scan(sys_get_temp_dir().'/llca-file-that-does-not-exist-'.bin2hex(random_bytes(6))),
        );
    }

    public function test_real_clamd_service_accepts_ping_and_scans_a_clean_file(): void
    {
        if (! filter_var(env('CLAMAV_INTEGRATION_TESTS', false), FILTER_VALIDATE_BOOLEAN)) {
            $this->markTestSkipped('Real ClamAV integration is enabled only in the dedicated CI service job.');
        }

        config([
            'adr.clamd_host' => env('CLAMAV_HOST', '127.0.0.1'),
            'adr.clamd_port' => (int) env('CLAMAV_PORT', 3310),
            'adr.clamd_timeout' => (int) env('CLAMAV_TIMEOUT', 120),
        ]);

        $path = tempnam(sys_get_temp_dir(), 'llca-clamav-clean-');
        $this->assertNotFalse($path);

        try {
            file_put_contents($path, "LLCA harmless ClamAV integration verification file.");
            $scanner = app(ClamAvDocumentScanner::class);
            $this->assertTrue($scanner->ping());
            $this->assertSame('clean', $scanner->scan($path));
        } finally {
            @unlink($path);
        }
    }

    public function test_real_clamd_service_detects_the_eicar_test_signature(): void
    {
        if (! filter_var(env('CLAMAV_INTEGRATION_TESTS', false), FILTER_VALIDATE_BOOLEAN)) {
            $this->markTestSkipped('Real ClamAV integration is enabled only in the dedicated CI service job.');
        }

        config([
            'adr.clamd_host' => env('CLAMAV_HOST', '127.0.0.1'),
            'adr.clamd_port' => (int) env('CLAMAV_PORT', 3310),
            'adr.clamd_timeout' => (int) env('CLAMAV_TIMEOUT', 120),
        ]);

        $path = tempnam(sys_get_temp_dir(), 'llca-clamav-eicar-');
        $this->assertNotFalse($path);

        try {
            file_put_contents($path, 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*');
            $scanner = app(ClamAvDocumentScanner::class);
            $this->assertTrue($scanner->ping());
            $this->assertSame('infected', $scanner->scan($path));
        } finally {
            @unlink($path);
        }
    }

    public function test_scanner_reports_unavailable_when_clamd_is_not_reachable(): void
    {
        config([
            'adr.clamd_host' => '127.0.0.1',
            'adr.clamd_port' => 1,
            'adr.clamd_timeout' => 1,
        ]);

        $scanner = app(ClamAvDocumentScanner::class);

        $this->assertFalse($scanner->ping());
    }
}
