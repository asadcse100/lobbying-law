<?php

namespace App\Console\Commands;

use App\Models\CaseDocument;
use App\Models\ClientDocument;
use App\Models\MediationApplicationDocument;
use App\Models\MediationApplicationSubmission;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Throwable;

class CopyPrivateDocuments extends Command
{
    protected $signature = 'llca:copy-private-documents
        {--source=local : Existing private storage disk}
        {--target=private_documents_s3 : Destination private storage disk}
        {--dry-run : Inspect all source documents without writing anything}';

    protected $description = 'Copy and verify all private mediation documents between configured storage disks.';

    public function handle(): int
    {
        $sourceName = (string) $this->option('source');
        $targetName = (string) $this->option('target');

        if ($sourceName === $targetName) {
            $this->error('Source and target disks must be different.');

            return self::INVALID;
        }

        if (! config('filesystems.disks.'.$sourceName) || ! config('filesystems.disks.'.$targetName)) {
            $this->error('One or both storage disks are not configured.');

            return self::INVALID;
        }

        $source = Storage::disk($sourceName);
        $target = Storage::disk($targetName);
        $sets = [
            'case documents' => CaseDocument::query()->orderBy('id')->cursor(),
            'client documents' => ClientDocument::query()->orderBy('id')->cursor(),
            'mediation application forms' => MediationApplicationDocument::query()->orderBy('id')->cursor(),
            'submitted application PDFs' => MediationApplicationSubmission::query()->orderBy('id')->cursor(),
        ];

        $dryRun = (bool) $this->option('dry-run');
        $copied = 0;
        $alreadyPresent = 0;
        $failed = 0;

        foreach ($sets as $label => $records) {
            foreach ($records as $record) {
                $path = (string) $record->storage_path;

                if ($path === '') {
                    $failed++;
                    $this->error($label.' record '.$record->getKey().' has an empty storage path.');

                    continue;
                }

                if (! $source->exists($path)) {
                    $failed++;
                    $this->error($label.' record '.$record->getKey().' is missing from the source disk.');

                    continue;
                }

                if ($dryRun) {
                    $this->line('[DRY RUN] '.$label.' #'.$record->getKey().' — '.$path);
                    $copied++;

                    continue;
                }

                try {
                    $sourceHash = $this->hashStream($source->readStream($path));

                    if ($sourceHash === null) {
                        throw new \RuntimeException('Unable to read the source object.');
                    }

                    if ($target->exists($path)) {
                        $targetHash = $this->hashStream($target->readStream($path));

                        if ($targetHash === $sourceHash) {
                            $alreadyPresent++;
                            continue;
                        }

                        throw new \RuntimeException('The destination already contains different content; it was not overwritten.');
                    }

                    $sourceStream = $source->readStream($path);

                    if (! is_resource($sourceStream)) {
                        throw new \RuntimeException('Unable to open the source stream.');
                    }

                    $temporary = tmpfile();

                    if (! is_resource($temporary)) {
                        fclose($sourceStream);
                        throw new \RuntimeException('Unable to create a protected temporary stream.');
                    }

                    $streamHash = hash_init('sha256');
                    $readOk = true;

                    while (! feof($sourceStream)) {
                        $chunk = fread($sourceStream, 1024 * 1024);

                        if ($chunk === false) {
                            $readOk = false;
                            break;
                        }

                        if ($chunk !== '') {
                            hash_update($streamHash, $chunk);
                            if (fwrite($temporary, $chunk) !== strlen($chunk)) {
                                $readOk = false;
                                break;
                            }
                        }
                    }

                    fclose($sourceStream);
                    $copiedHash = hash_final($streamHash);

                    if (! $readOk || $copiedHash !== $sourceHash) {
                        fclose($temporary);
                        throw new \RuntimeException('The source stream changed or could not be read completely.');
                    }

                    rewind($temporary);
                    $written = $target->writeStream($path, $temporary, ['visibility' => 'private']);
                    fclose($temporary);

                    if (! $written) {
                        throw new \RuntimeException('The destination disk rejected the write.');
                    }

                    $targetHash = $this->hashStream($target->readStream($path));

                    if ($targetHash !== $sourceHash) {
                        $target->delete($path);
                        throw new \RuntimeException('Destination checksum verification failed; the copied object was removed.');
                    }

                    $copied++;
                    $this->info('Verified '.$label.' #'.$record->getKey().'.');
                } catch (Throwable $exception) {
                    report($exception);
                    $failed++;
                    $this->error($label.' record '.$record->getKey().': '.$exception->getMessage());
                }
            }
        }

        $this->newLine();
        $this->table(
            ['Result', 'Count'],
            [
                ['Copied and verified', (string) $copied],
                ['Already present and verified', (string) $alreadyPresent],
                ['Failed', (string) $failed],
                ['Mode', $dryRun ? 'DRY RUN — no writes' : 'COPY'],
            ],
        );

        if ($failed > 0) {
            return self::FAILURE;
        }

        if ($dryRun) {
            $this->comment('Dry run complete. No objects were written and no database records were changed.');
        } else {
            $this->comment('All destination objects were checksum-verified. Change ADR_DOCUMENT_DISK only after reviewing this report and a backup.');
        }

        return self::SUCCESS;
    }

    /**
     * Hash a resource without loading the full document into memory.
     *
     * @param mixed $stream
     */
    private function hashStream($stream): ?string
    {
        if (! is_resource($stream)) {
            return null;
        }

        try {
            $context = hash_init('sha256');

            while (! feof($stream)) {
                $chunk = fread($stream, 1024 * 1024);

                if ($chunk === false) {
                    return null;
                }

                if ($chunk !== '') {
                    hash_update($context, $chunk);
                }
            }

            return hash_final($context);
        } finally {
            fclose($stream);
        }
    }
}
