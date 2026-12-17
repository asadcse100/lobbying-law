<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Mail\CommunicationCampaignMail;
use App\Models\AdrRequest;
use App\Models\AdminAuditLog;
use App\Models\CommunicationCampaign;
use App\Models\CommunicationDelivery;
use App\Models\Enquiry;
use App\Models\ProfessionalApplication;
use App\Models\User;
use App\Services\HtmlContentSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Throwable;

class AdminCommunicationController extends Controller
{
    private const CATEGORIES = [
        'staff' => 'Staff accounts',
        'clients' => 'Client accounts',
        'partners' => 'Partner accounts',
        'mediators' => 'Mediator accounts',
        'enquiries' => 'Consented enquiries',
        'mediation_applicants' => 'Mediation applicants (contact consent)',
        'professional_applicants' => 'Professional applicants (contact consent)',
    ];

    private const STAFF_ROLES = [
        'super_admin', 'admin', 'intake_officer', 'case_manager', 'compliance_officer',
        'content_manager', 'user_manager', 'partner_manager', 'finance_manager', 'mediator_coordinator',
    ];

    public function categories(): JsonResponse
    {
        $items = [];
        foreach (self::CATEGORIES as $code => $label) {
            $items[] = [
                'code' => $code,
                'label' => $label,
                'email_count' => $this->recipients($code, 'email')->count(),
                'sms_count' => $this->recipients($code, 'sms')->count(),
            ];
        }

        return response()->json([
            'data' => $items,
            'channels' => [
                'email_ready' => $this->emailReady(),
                'email_mailer' => (string) config('mail.default'),
                'sms_ready' => $this->smsReady(),
                'sms_sender_id' => config('services.sms_gateway.sender_id'),
            ],
            'limits' => ['max_recipients_per_campaign' => (int) config('services.communications.max_recipients', 250)],
        ]);
    }

    public function index(): JsonResponse
    {
        $campaigns = CommunicationCampaign::query()
            ->with('creator:id,name')
            ->withCount([
                'deliveries as delivered_count' => fn ($query) => $query->where('status', 'sent'),
                'deliveries as delivery_failed_count' => fn ($query) => $query->where('status', 'failed'),
            ])
            ->latest()
            ->paginate(20)
            ->through(fn (CommunicationCampaign $campaign): array => [
                'id' => $campaign->id,
                'reference' => $campaign->reference,
                'recipient_category' => $campaign->recipient_category,
                'channels' => $campaign->channels,
                'subject' => $campaign->subject,
                'status' => $campaign->status,
                'total_recipients' => $campaign->total_recipients,
                'sent_count' => $campaign->sent_count,
                'failed_count' => $campaign->failed_count,
                'delivered_count' => $campaign->delivered_count,
                'delivery_failed_count' => $campaign->delivery_failed_count,
                'created_by' => $campaign->creator?->name,
                'sent_at' => $campaign->sent_at,
                'created_at' => $campaign->created_at,
            ]);

        return response()->json(['data' => $campaigns]);
    }

    public function send(Request $request): JsonResponse
    {
        $data = $request->validate([
            'recipient_category' => ['required', Rule::in(array_keys(self::CATEGORIES))],
            'channels' => ['required', 'array', 'min:1', 'max:2'],
            'channels.*' => ['required', 'string', Rule::in(['email', 'sms']), 'distinct'],
            'subject' => ['nullable', 'string', 'max:220'],
            'message' => ['required', 'string', 'min:2', 'max:30000'],
            'confirm_send' => ['required', 'accepted'],
        ]);

        $channels = array_values(array_unique($data['channels']));
        if (in_array('email', $channels, true) && blank($data['subject'] ?? null)) {
            throw ValidationException::withMessages(['subject' => 'An email subject is required when Email is selected.']);
        }
        if (in_array('email', $channels, true) && ! $this->emailReady()) {
            throw ValidationException::withMessages(['channels' => 'Email delivery is not configured. Configure a real MAIL_MAILER before sending.']);
        }
        if (in_array('sms', $channels, true) && ! $this->smsReady()) {
            throw ValidationException::withMessages(['channels' => 'SMS delivery is not configured. Set SMS_GATEWAY_URL, SMS_GATEWAY_TOKEN and SMS_GATEWAY_SENDER_ID on the API server.']);
        }

        $recipientsByChannel = [];
        $total = 0;
        foreach ($channels as $channel) {
            $recipientsByChannel[$channel] = $this->recipients($data['recipient_category'], $channel);
            $total += $recipientsByChannel[$channel]->count();
        }

        if ($total < 1) {
            throw ValidationException::withMessages(['recipient_category' => 'No eligible recipient with the selected channel and recorded consent was found.']);
        }

        $limit = max(1, (int) config('services.communications.max_recipients', 250));
        if ($total > $limit) {
            throw ValidationException::withMessages([
                'recipient_category' => 'This campaign contains '.$total.' channel deliveries. The configured per-campaign limit is '.$limit.'. Narrow the recipient category before sending.',
            ]);
        }

        $html = HtmlContentSanitizer::clean($data['message']);
        $plain = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');
        $campaign = CommunicationCampaign::query()->create([
            'reference' => 'COM-'.now()->format('Ymd').'-'.Str::upper(Str::random(8)),
            'recipient_category' => $data['recipient_category'],
            'channels' => $channels,
            'subject' => $data['subject'] ?? null,
            'message' => $html,
            'created_by' => $request->user()->id,
            'status' => 'sending',
            'total_recipients' => $total,
        ]);

        $sent = 0;
        $failed = 0;

        foreach ($channels as $channel) {
            foreach ($recipientsByChannel[$channel] as $recipient) {
                $address = $channel === 'email' ? $recipient['email'] : $recipient['phone'];
                $status = 'sent';
                $failureCode = null;

                try {
                    if ($channel === 'email') {
                        Mail::to($address, $recipient['name'])->send(
                            new CommunicationCampaignMail((string) $data['subject'], $html)
                        );
                    } else {
                        $response = Http::withToken((string) config('services.sms_gateway.token'))
                            ->acceptJson()
                            ->timeout(15)
                            ->post((string) config('services.sms_gateway.url'), [
                                'to' => $address,
                                'message' => $plain,
                                'sender_id' => (string) config('services.sms_gateway.sender_id'),
                            ]);
                        if (! $response->successful()) {
                            throw new \RuntimeException('SMS_PROVIDER_HTTP_'.$response->status());
                        }
                    }
                    $sent++;
                } catch (Throwable $exception) {
                    $status = 'failed';
                    $failed++;
                    $failureCode = $channel === 'sms' ? 'provider_rejected_or_unavailable' : 'mail_delivery_failed';
                    report($exception);
                }

                CommunicationDelivery::query()->create([
                    'campaign_id' => $campaign->id,
                    'channel' => $channel,
                    'recipient_masked' => $this->maskAddress($address, $channel),
                    'status' => $status,
                    'failure_code' => $failureCode,
                    'attempted_at' => now(),
                ]);
            }
        }

        $campaign->update([
            'status' => $failed === 0 ? 'sent' : ($sent > 0 ? 'partial' : 'failed'),
            'sent_count' => $sent,
            'failed_count' => $failed,
            'sent_at' => now(),
        ]);

        AdminAuditLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'communication.campaign_sent',
            'subject_type' => CommunicationCampaign::class,
            'subject_id' => $campaign->id,
            'before_payload' => null,
            'after_payload' => [
                'reference' => $campaign->reference,
                'category' => $campaign->recipient_category,
                'channels' => $channels,
                'total_recipients' => $total,
                'sent_count' => $sent,
                'failed_count' => $failed,
            ],
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => $failed === 0 ? 'Campaign delivery completed.' : 'Campaign delivery finished with failures.',
            'data' => [
                'reference' => $campaign->reference,
                'status' => $campaign->status,
                'total_recipients' => $total,
                'sent_count' => $sent,
                'failed_count' => $failed,
            ],
        ]);
    }

    private function recipients(string $category, string $channel): Collection
    {
        $rows = match ($category) {
            'staff' => User::query()->whereIn('role', self::STAFF_ROLES)->where('is_active', true)->where($channel === 'email' ? 'email_updates_consent' : 'sms_updates_consent', true)->when($channel === 'email', fn ($query) => $query->whereNotNull('email_verified_at'))->get(['name', 'email', 'phone']),
            'clients' => User::query()->whereIn('role', ['client', 'bank_representative', 'finance_company_representative', 'borrower', 'authorised_representative'])->where('is_active', true)->where($channel === 'email' ? 'email_updates_consent' : 'sms_updates_consent', true)->when($channel === 'email', fn ($query) => $query->whereNotNull('email_verified_at'))->get(['name', 'email', 'phone']),
            'partners' => User::query()->where('role', 'partner_user')->where('is_active', true)->where($channel === 'email' ? 'email_updates_consent' : 'sms_updates_consent', true)->when($channel === 'email', fn ($query) => $query->whereNotNull('email_verified_at'))->get(['name', 'email', 'phone']),
            'mediators' => User::query()->where('role', 'mediator')->where('is_active', true)->where($channel === 'email' ? 'email_updates_consent' : 'sms_updates_consent', true)->when($channel === 'email', fn ($query) => $query->whereNotNull('email_verified_at'))->get(['name', 'email', 'phone']),
            'enquiries' => Enquiry::query()->where($channel === 'email' ? 'email_updates_consent' : 'sms_updates_consent', true)->get(['name', 'email', 'phone']),
            'mediation_applicants' => AdrRequest::query()->whereNotNull('consent_to_contact_at')->where($channel === 'email' ? 'email_updates_consent' : 'sms_updates_consent', true)->get(['applicant_name as name', 'email', 'phone']),
            'professional_applicants' => ProfessionalApplication::query()->whereNotNull('consent_at')->where($channel === 'email' ? 'email_updates_consent' : 'sms_updates_consent', true)->get(['name', 'email', 'phone']),
            default => collect(),
        };

        $key = $channel === 'email' ? 'email' : 'phone';
        return $rows->map(function ($row) use ($channel, $key): array {
            $address = trim((string) ($row->{$key} ?? ''));
            if ($channel === 'sms') {
                $address = preg_replace('/[^0-9+]/', '', $address) ?? '';
            }
            return ['name' => trim((string) ($row->name ?? '')), 'email' => (string) ($row->email ?? ''), 'phone' => $address];
        })->filter(function (array $row) use ($channel): bool {
            if ($channel === 'email') {
                return filter_var($row['email'], FILTER_VALIDATE_EMAIL) !== false;
            }
            return preg_match('/^\+?[0-9]{10,15}$/', $row['phone']) === 1;
        })->unique(fn (array $row): string => strtolower($row[$channel === 'email' ? 'email' : 'phone']))
            ->values();
    }

    private function emailReady(): bool
    {
        $mailer = (string) config('mail.default', 'log');
        $transport = config('mail.mailers.'.$mailer.'.transport');
        return ! in_array($mailer, ['', 'log', 'array'], true) && filled($transport) && ! in_array($transport, ['log', 'array'], true);
    }

    private function smsReady(): bool
    {
        $url = (string) config('services.sms_gateway.url');
        return strtolower((string) parse_url($url, PHP_URL_SCHEME)) === 'https'
            && filled(parse_url($url, PHP_URL_HOST))
            && filled(config('services.sms_gateway.token'))
            && filled(config('services.sms_gateway.sender_id'));
    }

    private function maskAddress(string $address, string $channel): string
    {
        if ($channel === 'email') {
            [$local, $domain] = array_pad(explode('@', $address, 2), 2, '');
            return mb_substr($local, 0, 1).'***@'.$domain;
        }

        return '***'.mb_substr(preg_replace('/\D/', '', $address) ?? '', -3);
    }
}
