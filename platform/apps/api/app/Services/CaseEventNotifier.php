<?php

namespace App\Services;

use App\Mail\CaseEventUpdateMail;
use App\Models\AdminAuditLog;
use App\Models\CaseMember;
use App\Models\MediationCase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Throwable;

class CaseEventNotifier
{
    private const EVENTS = [
        'case_consent.recorded',
        'mediator.conflict_declaration_submitted',
        'mediation_case.institution_consent_recorded',
        'mediation_case.registered',
        'mediation_case.commenced',
        'mediation_case.outcome_recorded',
        'mediator.appointment_proposed',
        'mediator.appointment_accepted',
        'mediator.appointment_declined',
        'mediator.appointment_ended',
        'case_hearing.scheduled',
        'case_hearing.status_updated',
    ];

    private const PORTAL_ROLES = [
        'bank_representative',
        'finance_company_representative',
        'borrower',
        'authorised_representative',
        'mediator',
    ];

    public static function supports(string $event): bool
    {
        return in_array($event, self::EVENTS, true);
    }

    public function notify(int $caseId, string $event, ?int $actorUserId, int $eventAuditId): void
    {
        if (! self::supports($event)) {
            return;
        }

        $case = MediationCase::query()->find($caseId);

        if (! $case) {
            return;
        }

        $members = CaseMember::query()
            ->with('user')
            ->where('mediation_case_id', $case->id)
            ->whereIn('membership_role', self::PORTAL_ROLES)
            ->whereNotNull('accepted_at')
            ->whereNull('revoked_at')
            ->when($actorUserId, fn ($query) => $query->where('user_id', '!=', $actorUserId))
            ->get();

        $portalBase = rtrim((string) config('services.web_app_url', config('app.url')), '/');
        $portalScheme = strtolower((string) parse_url($portalBase, PHP_URL_SCHEME));
        if (
            ! filter_var($portalBase, FILTER_VALIDATE_URL)
            || ! filled(parse_url($portalBase, PHP_URL_HOST))
            || (app()->environment('production') && $portalScheme !== 'https')
        ) {
            report(new \RuntimeException('Case notification delivery skipped because WEB_APP_URL is invalid or not HTTPS in production.'));
            return;
        }
        $portalUrl = $portalBase.'/en/portal';

        foreach ($members as $member) {
            $user = $member->user;

            if (! $user || ! $user->is_active) {
                continue;
            }

            if (
                $user->email_updates_consent
                && $user->email_verified_at
                && filter_var($user->email, FILTER_VALIDATE_EMAIL)
                && $this->emailReady()
                && ! $this->alreadyDelivered($case->id, $eventAuditId, $member->id, 'email')
            ) {
                $this->sendEmail($case, $member, $user, $actorUserId, $event, $eventAuditId, $portalUrl);
            }

            $phone = preg_replace('/[^0-9+]/', '', (string) ($user->phone ?? '')) ?? '';

            if (
                $user->sms_updates_consent
                && preg_match('/^\+?[0-9]{10,15}$/', $phone) === 1
                && $this->smsReady()
                && ! $this->alreadyDelivered($case->id, $eventAuditId, $member->id, 'sms')
            ) {
                $this->sendSms($case, $member, $actorUserId, $phone, $event, $eventAuditId, $portalUrl);
            }
        }
    }

    private function sendEmail(
        MediationCase $case,
        CaseMember $member,
        $user,
        ?int $actorUserId,
        string $event,
        int $eventAuditId,
        string $portalUrl,
    ): void {
        try {
            Mail::to($user->email, $user->name)->send(new CaseEventUpdateMail($portalUrl));
            $this->recordDelivery($case, $member, $actorUserId, $event, $eventAuditId, 'email', 'sent');
        } catch (Throwable $exception) {
            report($exception);
            $this->recordDelivery($case, $member, $actorUserId, $event, $eventAuditId, 'email', 'failed', 'mail_delivery_failed');
        }
    }

    private function sendSms(
        MediationCase $case,
        CaseMember $member,
        ?int $actorUserId,
        string $phone,
        string $event,
        int $eventAuditId,
        string $portalUrl,
    ): void {
        try {
            $response = Http::withToken((string) config('services.sms_gateway.token'))
                ->acceptJson()
                ->timeout(8)
                ->post((string) config('services.sms_gateway.url'), [
                    'to' => $phone,
                    'message' => 'LLCA: A new update is available in your secure case portal. Sign in with MFA to view it: '.$portalUrl,
                    'sender_id' => (string) config('services.sms_gateway.sender_id'),
                ]);

            if (! $response->successful()) {
                throw new \RuntimeException('SMS_PROVIDER_HTTP_'.$response->status());
            }

            $this->recordDelivery($case, $member, $actorUserId, $event, $eventAuditId, 'sms', 'sent');
        } catch (Throwable $exception) {
            report($exception);
            $this->recordDelivery($case, $member, $actorUserId, $event, $eventAuditId, 'sms', 'failed', 'sms_provider_unavailable_or_rejected');
        }
    }

    private function emailReady(): bool
    {
        if (app()->environment('testing')) {
            return true;
        }

        $mailer = (string) config('mail.default', 'log');
        $transport = config('mail.mailers.'.$mailer.'.transport');

        return ! in_array($mailer, ['', 'log', 'array'], true)
            && filled($transport)
            && ! in_array($transport, ['log', 'array'], true);
    }

    private function smsReady(): bool
    {
        $url = (string) config('services.sms_gateway.url');

        return strtolower((string) parse_url($url, PHP_URL_SCHEME)) === 'https'
            && filled(parse_url($url, PHP_URL_HOST))
            && filled(config('services.sms_gateway.token'))
            && filled(config('services.sms_gateway.sender_id'));
    }

    private function alreadyDelivered(int $caseId, int $eventAuditId, int $memberId, string $channel): bool
    {
        return AdminAuditLog::query()
            ->where('action', 'case_notification.delivery')
            ->where('subject_type', class_basename(MediationCase::class))
            ->where('subject_id', $caseId)
            ->where('after_payload->event_audit_id', $eventAuditId)
            ->where('after_payload->case_member_id', $memberId)
            ->where('after_payload->channel', $channel)
            ->exists();
    }

    private function recordDelivery(
        MediationCase $case,
        CaseMember $member,
        ?int $actorUserId,
        string $event,
        int $eventAuditId,
        string $channel,
        string $status,
        ?string $failureCode = null,
    ): void {
        AdminAuditLog::query()->create([
            'user_id' => $actorUserId,
            'action' => 'case_notification.delivery',
            'subject_type' => class_basename(MediationCase::class),
            'subject_id' => $case->id,
            'before_payload' => null,
            'after_payload' => [
                'event' => $event,
                'event_audit_id' => $eventAuditId,
                'case_member_id' => $member->id,
                'channel' => $channel,
                'status' => $status,
                'failure_code' => $failureCode,
            ],
            'ip_address' => null,
            'user_agent' => null,
            'created_at' => now(),
        ]);
    }
}
