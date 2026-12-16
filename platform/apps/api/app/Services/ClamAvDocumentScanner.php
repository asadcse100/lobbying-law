<?php

namespace App\Services;

use Symfony\Component\Process\Process;
use Throwable;

class ClamAvDocumentScanner
{
    /**
     * Returns clean, infected, or unavailable. A file is never released unless clean.
     */
    public function scan(string $absolutePath): string
    {
        $binary = (string) config('adr.clamdscan_binary', 'clamdscan');

        try {
            $process = new Process([$binary, '--no-summary', $absolutePath]);
            $process->setTimeout(60);
            $process->run();

            if ($process->getExitCode() === 0) {
                return 'clean';
            }

            if ($process->getExitCode() === 1) {
                return 'infected';
            }

            return 'unavailable';
        } catch (Throwable) {
            return 'unavailable';
        }
    }
}
