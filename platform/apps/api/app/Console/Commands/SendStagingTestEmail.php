<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendStagingTestEmail extends Command
{
    protected $signature = 'llca:send-test-email {recipient : A mailbox you control for delivery verification}';

    protected $description = 'Send one explicit SMTP verification message to the supplied mailbox.';

    public function handle(): int
    {
        $mailer = (string) config('mail.default');

        if (! in_array($mailer, ['smtp'], true)) {
            $this->error('MAIL_MAILER must be set to smtp. The current mailer is: '.$mailer);

            return self::FAILURE;
        }

        if (blank(config('mail.mailers.smtp.host')) || blank(config('mail.from.address'))) {
            $this->error('SMTP host and sender address must be configured before sending a test message.');

            return self::FAILURE;
        }

        $recipient = trim((string) $this->argument('recipient'));

        if (! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            $this->error('Supply a valid recipient email address.');

            return self::INVALID;
        }

        try {
            Mail::raw(
                "This is a staging SMTP verification message for Lobbying and The Law. No client or case information is included.\n\nEnvironment: ".app()->environment()."\nSent at: ".now()->toIso8601String(),
                function ($message) use ($recipient): void {
                    $message
                        ->to($recipient)
                        ->subject('Lobbying and The Law — staging mail verification');
                },
            );
        } catch (Throwable $exception) {
            report($exception);
            $this->error('The SMTP transport could not submit the test email. Check the application log and provider settings.');

            return self::FAILURE;
        }

        $this->info('The message was accepted by the configured mail transport.');
        $this->comment('Confirm receipt, spam-folder placement, sender alignment and SPF/DKIM/DMARC independently.');

        return self::SUCCESS;
    }
}
