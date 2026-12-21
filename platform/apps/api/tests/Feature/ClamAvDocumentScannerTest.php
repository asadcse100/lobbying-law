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
