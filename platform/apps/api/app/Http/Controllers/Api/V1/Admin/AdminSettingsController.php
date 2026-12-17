<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\PaymentGatewayConfig;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminSettingsController extends Controller
{
    private const GROUP_PERMISSIONS = [
        'general' => 'settings.general.manage',
        'contact' => 'settings.general.manage',
        'branding' => 'settings.general.manage',
        'seo' => 'settings.general.manage',
        'notifications' => 'settings.general.manage',
        'security' => 'settings.security.manage',
        'integrations' => 'settings.integrations.manage',
    ];

    private const GATEWAY_CREDENTIALS = [
        'aamarpay' => ['store_id', 'signature_key'],
        'sslcommerz' => ['store_id', 'store_passwd'],
        'bkash' => ['username', 'password', 'app_key', 'app_secret'],
    ];

    private const GATEWAY_LABELS = [
        'aamarpay' => 'aamarPay',
        'sslcommerz' => 'SSLCOMMERZ',
        'bkash' => 'bKash',
    ];

    private const GATEWAY_CALLBACKS = [
        'aamarpay' => [
            'success' => '/api/v1/public/payments/aamarpay/success',
            'fail' => '/api/v1/public/payments/aamarpay/fail',
            'cancel' => '/api/v1/public/payments/aamarpay/cancel',
        ],
        'sslcommerz' => [
            'success' => '/api/v1/public/payments/sslcommerz/success',
            'fail' => '/api/v1/public/payments/sslcommerz/fail',
            'cancel' => '/api/v1/public/payments/sslcommerz/cancel',
            'ipn' => '/api/v1/public/payments/sslcommerz/ipn',
        ],
        'bkash' => [
            'callback' => '/api/v1/public/payments/bkash/callback',
        ],
    ];

    public function index(Request $request): JsonResponse
    {
        $allowedGroups = array_keys(array_filter(
            self::GROUP_PERMISSIONS,
            fn (string $permission): bool => $request->user()->hasPermissionTo($permission)
        ));

        $permissions = [];
        foreach (self::GROUP_PERMISSIONS as $permission) {
            if ($request->user()->hasPermissionTo($permission)) {
                $permissions[] = $permission;
            }
        }
        $permissions = array_values(array_unique($permissions));

        $settings = SiteSetting::query()
            ->whereIn('group', $allowedGroups)
            ->orderBy('group')->orderBy('setting_key')->get()
            ->groupBy('group')
            ->map(fn ($items) => $items->mapWithKeys(fn (SiteSetting $item) => [
                $item->setting_key => ['value' => $item->value, 'is_public' => $item->is_public],
            ]));

        return response()->json([
            'data' => $settings,
            'meta' => ['groups' => $allowedGroups, 'permissions' => $permissions],
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'settings' => ['required', 'array', 'min:1', 'max:40'],
            'settings.*' => ['nullable'],
        ]);
        $changed = [];

        DB::transaction(function () use ($request, $data, &$changed): void {
            foreach ($data['settings'] as $key => $value) {
                $setting = SiteSetting::query()->where('setting_key', $key)->lockForUpdate()->first();
                abort_unless($setting, 404, 'Unknown site setting.');
                $requiredPermission = self::GROUP_PERMISSIONS[$setting->group] ?? null;
                abort_unless(
                    $requiredPermission !== null && $request->user()->hasPermissionTo($requiredPermission),
                    403,
                    'You do not have permission to update this settings group.'
                );

                $before = $setting->value;
                $setting->value = $value;
                $setting->save();
                $changed[] = $key;

                AdminAuditLog::query()->create([
                    'user_id' => $request->user()->id,
                    'action' => 'site_setting.updated',
                    'subject_type' => 'SiteSetting',
                    'subject_id' => $setting->id,
                    'before_payload' => ['key' => $key, 'value' => $before],
                    'after_payload' => ['key' => $key, 'value' => $value],
                    'ip_address' => $request->ip(),
                    'user_agent' => substr((string) $request->userAgent(), 0, 500),
                    'created_at' => now(),
                ]);
            }
        });

        return response()->json(['message' => 'Settings saved.', 'data' => ['updated' => $changed]]);
    }

    public function paymentGateways(Request $request): JsonResponse
    {
        $this->authorizeGatewaySettings($request);

        $gateways = [];
        foreach (PaymentGatewayConfig::PROVIDERS as $provider) {
            $record = PaymentGatewayConfig::query()->where('provider', $provider)->first();
            $defaults = (array) config('services.'.$provider, []);
            $stored = $record?->credentials ?? [];
            $credentials = array_replace($defaults, is_array($stored) ? $stored : []);
            $required = self::GATEWAY_CREDENTIALS[$provider];
            $configured = array_values(array_filter(
                $required,
                fn (string $key): bool => filled($credentials[$key] ?? null)
            ));
            $defaultBase = (string) ($defaults['base_url'] ?? '');
            $inferredMode = str_contains(strtolower($defaultBase), 'sandbox') ? 'sandbox' : 'live';
            $mode = $record?->mode ?? $inferredMode;
            $baseUrl = $record?->baseUrl() ?: $defaultBase;

            $gateways[$provider] = [
                'provider' => $provider,
                'label' => self::GATEWAY_LABELS[$provider],
                'mode' => $mode,
                'enabled' => $record?->is_enabled ?? count($configured) === count($required),
                'base_url' => $baseUrl,
                'credentials' => array_fill_keys($required, false),
                'configured_credentials' => $configured,
                'missing_credentials' => array_values(array_diff($required, $configured)),
                'callback_urls' => collect(self::GATEWAY_CALLBACKS[$provider])
                    ->map(fn (string $path): string => url($path))
                    ->all(),
            ];
        }

        return response()->json(['data' => ['gateways' => $gateways]]);
    }

    public function updatePaymentGateway(Request $request, string $provider): JsonResponse
    {
        $this->authorizeGatewaySettings($request);
        abort_unless(in_array($provider, PaymentGatewayConfig::PROVIDERS, true), 404, 'Unknown payment gateway.');

        $credentialKeys = self::GATEWAY_CREDENTIALS[$provider];
        $credentialRules = [];
        foreach ($credentialKeys as $key) {
            $credentialRules['credentials.'.$key] = ['sometimes', 'nullable', 'string', 'max:500'];
        }

        $data = $request->validate(array_merge([
            'mode' => ['required', Rule::in(['sandbox', 'live'])],
            'enabled' => ['required', 'boolean'],
            'credentials' => ['sometimes', 'array'],
            'clear_credentials' => ['sometimes', 'array'],
            'clear_credentials.*' => ['string', Rule::in($credentialKeys)],
        ], $credentialRules));

        $record = PaymentGatewayConfig::query()->firstOrNew(['provider' => $provider]);
        $environment = (array) config('services.'.$provider, []);
        $credentials = array_replace($environment, is_array($record->credentials) ? $record->credentials : []);
        $credentials = array_intersect_key($credentials, array_flip($credentialKeys));
        $cleared = array_values(array_unique($data['clear_credentials'] ?? []));
        $changed = [];

        foreach ($cleared as $key) {
            // Explicit null overrides any legacy .env fallback for a cleared credential.
            $credentials[$key] = null;
        }

        foreach ($credentialKeys as $key) {
            $value = $data['credentials'][$key] ?? null;
            if (is_string($value) && trim($value) !== '') {
                $credentials[$key] = trim($value);
                $changed[] = $key;
            }
        }

        $missing = array_values(array_filter(
            $credentialKeys,
            fn (string $key): bool => blank($credentials[$key] ?? null)
        ));

        if ((bool) $data['enabled'] && $missing !== []) {
            throw ValidationException::withMessages([
                'credentials' => 'Complete all required credentials before enabling this gateway: '.implode(', ', $missing).'.',
            ]);
        }

        $before = [
            'mode' => $record->exists ? $record->mode : null,
            'enabled' => $record->exists ? $record->is_enabled : false,
        ];

        DB::transaction(function () use ($request, $record, $provider, $data, $credentials, $changed, $cleared, $before): void {
            $record->mode = $data['mode'];
            $record->is_enabled = (bool) $data['enabled'];
            $record->credentials = $credentials;
            $record->save();

            AdminAuditLog::query()->create([
                'user_id' => $request->user()->id,
                'action' => 'payment_gateway.configuration_updated',
                'subject_type' => PaymentGatewayConfig::class,
                'subject_id' => $record->id,
                'before_payload' => $before,
                'after_payload' => [
                    'provider' => $provider,
                    'mode' => $record->mode,
                    'enabled' => $record->is_enabled,
                    'credentials_replaced' => $changed,
                    'credentials_cleared' => $cleared,
                ],
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 500),
                'created_at' => now(),
            ]);
        });

        return response()->json([
            'message' => 'Payment gateway configuration saved.',
            'data' => [
                'provider' => $provider,
                'mode' => $record->mode,
                'enabled' => $record->is_enabled,
                'credentials_configured' => array_values(array_filter(
                    $credentialKeys,
                    fn (string $key): bool => filled($credentials[$key] ?? null)
                )),
                'base_url' => $record->baseUrl(),
            ],
        ]);
    }

    private function authorizeGatewaySettings(Request $request): void
    {
        abort_unless(
            $request->user()?->hasPermissionTo('settings.integrations.manage'),
            403,
            'You do not have permission to manage payment gateway settings.'
        );
    }
}
