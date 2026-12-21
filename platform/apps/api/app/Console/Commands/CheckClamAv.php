<?php

namespace App\Console\Commands;

use App\Services\ClamAvDocumentScanner;
use Illuminate\Console\Command;
use Throwable;

class CheckClamAv extends Command
{
    protected $signature = 'llca:check-clamav {--test-signature : Send the harmless EICAR test signature through the scanner}';

    protected $description = 'Verify the configured private ClamAV daemon and optionally test malware detection.';

    public function handle(ClamAvDocumentScanner $scanner): int
    {
        if (! $scanner->ping()) {
            $this->error('ClamAV is not responding. Uploads must remain blocked until the scanner is healthy.');

            return self::FAILURE;
        }

        $this->info('ClamAV daemon responded to PING.');

        if (! $this->option('test-signature')) {
            $this->comment('Run with --test-signature to verify the harmless EICAR detection test.');

            return self::SUCCESS;
        }

        $path = tempnam(sys_get_temp_dir(), 'llca-eicar-');

        if ($path === false) {
            $this->error('Unable to create a temporary scanner test file.');

            return self::FAILURE;
        }

        try {
            $signature = 'X5O!P%@AP[4\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';

            if (file_put_contents($path, $signature, LOCK_EX) === false) {
                $this->error('Unable to write the temporary scanner test file.');

                return self::FAILURE;
            }

            $result = $scanner->scan($path);

            if ($result !== 'infected') {
                $this->error('The scanner did not identify the EICAR test signature. Result: '.$result);

                return self::FAILURE;
            }

            $this->info('ClamAV correctly detected the EICAR test signature.');

            return self::SUCCESS;
        } catch (Throwable $exception) {
            report($exception);
            $this->error('The scanner verification failed.');

            return self::FAILURE;
        } finally {
            @unlink($path);
        }
    }
}
