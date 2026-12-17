<?php

namespace App\Services;

use App\Models\FeeInvoice;
use App\Models\PaymentGatewayConfig;
use App\Models\PaymentTransaction;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class PaymentGatewayService
{
    private const REQUIRED_CREDENTIALS = [
        'aamarpay' => ['store_id', 'signature_key'],
        'sslcommerz' => ['store_id', 'store_passwd'],
        'bkash' => ['username', 'password', 'app_key', 'app_secret'],
    ];

    public function initiate(PaymentTransaction $transaction, FeeInvoice $invoice): array
    {
        return match ($transaction->provider) {
            'aamarpay' => $this->initiateAamarPay($transaction, $invoice),
            'sslcommerz' => $this->initiateSslCommerz($transaction, $invoice),
            'bkash' => $this->initiateBkash($transaction, $invoice),
            default => throw new RuntimeException('Unsupported payment provider.'),
        };
    }

    public function enabledProviders(): array
    {
        $labels = ['aamarpay' => 'aamarPay', 'sslcommerz' => 'SSLCOMMERZ', 'bkash' => 'bKash'];
        $available = [];

        foreach (PaymentGatewayConfig::PROVIDERS as $provider) {
            $record = PaymentGatewayConfig::query()->where('provider', $provider)->first();
            if ($record && ! $record->is_enabled) {
                continue;
            }

            $config = $this->gatewayConfig($provider);
            $missing = array_filter(
                self::REQUIRED_CREDENTIALS[$provider],
                fn (string $key): bool => blank($config[$key] ?? null)
            );

            if ($missing !== []) {
                continue;
            }

            $available[] = [
                'provider' => $provider,
                'label' => $labels[$provider],
                'mode' => $record?->mode ?? (str_contains(strtolower((string) ($config['base_url'] ?? '')), 'sandbox') ? 'sandbox' : 'live'),
            ];
        }

        return $available;
    }

    public function verifyAamarPay(PaymentTransaction $transaction): array
    {
        $config = $this->gatewayConfig('aamarpay');
        $this->requireCredentials($config, self::REQUIRED_CREDENTIALS['aamarpay']);

        $response = Http::timeout(25)->get(rtrim($config['base_url'], '/').'/api/v1/trxcheck/request.php', [
            'request_id' => $transaction->reference,
            'store_id' => $config['store_id'],
            'signature_key' => $config['signature_key'],
            'type' => 'json',
        ]);
        $response->throw();
        $data = $response->json();

        if (! is_array($data) || ($data['mer_txnid'] ?? null) !== $transaction->reference) {
            throw new RuntimeException('aamarPay transaction could not be verified.');
        }

        $actualAmount = $data['amount_bdt'] ?? $data['amount'] ?? null;
        $currency = strtoupper((string) ($data['currency_merchant'] ?? $data['currency'] ?? ''));

        if (! $this->amountMatches($transaction->amount, $actualAmount) || $currency !== $transaction->currency) {
            throw new RuntimeException('aamarPay payment amount or currency did not match the invoice.');
        }

        $statusCode = (string) ($data['status_code'] ?? '');
        $status = $statusCode === '2' ? 'paid' : (in_array($statusCode, ['3', '7'], true) ? 'failed' : 'pending');

        return [
            'status' => $status,
            'provider_transaction_id' => $data['pg_txnid'] ?? $data['bank_trxid'] ?? null,
            'response' => $this->safeResponse($data),
        ];
    }

    public function verifySslCommerz(PaymentTransaction $transaction, string $validationId): array
    {
        $config = $this->gatewayConfig('sslcommerz');
        $this->requireCredentials($config, self::REQUIRED_CREDENTIALS['sslcommerz']);

        $response = Http::timeout(25)->get(rtrim($config['base_url'], '/').'/validator/api/validationserverAPI.php', [
            'val_id' => $validationId,
            'store_id' => $config['store_id'],
            'store_passwd' => $config['store_passwd'],
            'format' => 'json',
        ]);
        $response->throw();
        $data = $response->json();

        if (! is_array($data)
            || ($data['tran_id'] ?? null) !== $transaction->reference
            || ! $this->amountMatches($transaction->amount, $data['currency_amount'] ?? $data['amount'] ?? null)
            || strtoupper((string) ($data['currency_type'] ?? $data['currency'] ?? '')) !== $transaction->currency
        ) {
            throw new RuntimeException('SSLCOMMERZ payment could not be validated against the invoice.');
        }

        $status = strtoupper((string) ($data['status'] ?? ''));
        $risk = (string) ($data['risk_level'] ?? '0');
        $result = in_array($status, ['VALID', 'VALIDATED'], true)
            ? ($risk === '1' ? 'review' : 'paid')
            : (in_array($status, ['FAILED', 'CANCELLED'], true) ? 'failed' : 'pending');

        return [
            'status' => $result,
            'provider_transaction_id' => $data['bank_tran_id'] ?? $data['val_id'] ?? $validationId,
            'response' => $this->safeResponse($data),
        ];
    }

    public function executeBkash(PaymentTransaction $transaction, string $paymentId): array
    {
        if (! hash_equals((string) $transaction->gateway_payment_id, $paymentId)) {
            throw new RuntimeException('bKash payment identifier did not match this transaction.');
        }

        $config = $this->gatewayConfig('bkash');
        $this->requireCredentials($config, self::REQUIRED_CREDENTIALS['bkash']);

        $response = Http::withHeaders([
            'Authorization' => $this->bkashToken(),
            'X-APP-Key' => $config['app_key'],
        ])->acceptJson()->timeout(30)->post(rtrim($config['base_url'], '/').'/tokenized/checkout/execute', [
            'paymentID' => $paymentId,
        ]);
        $response->throw();
        $data = $response->json();

        if (! is_array($data)
            || ($data['paymentID'] ?? null) !== $paymentId
            || ($data['merchantInvoiceNumber'] ?? null) !== $transaction->reference
            || ! $this->amountMatches($transaction->amount, $data['amount'] ?? null)
            || strtoupper((string) ($data['currency'] ?? '')) !== $transaction->currency
        ) {
            throw new RuntimeException('bKash payment could not be verified against the invoice.');
        }

        $status = ($data['transactionStatus'] ?? null) === 'Completed' ? 'paid' : 'failed';

        return [
            'status' => $status,
            'provider_transaction_id' => $data['trxID'] ?? $paymentId,
            'response' => $this->safeResponse($data),
        ];
    }

    private function initiateAamarPay(PaymentTransaction $transaction, FeeInvoice $invoice): array
    {
        $config = $this->gatewayConfig('aamarpay', true);
        $this->requireCredentials($config, self::REQUIRED_CREDENTIALS['aamarpay']);
        $base = rtrim($config['base_url'], '/');

        $response = Http::asJson()->timeout(30)->post($base.'/jsonpost.php', [
            'store_id' => $config['store_id'],
            'signature_key' => $config['signature_key'],
            'tran_id' => $transaction->reference,
            'amount' => $invoice->amount,
            'currency' => $invoice->currency,
            'desc' => $invoice->description,
            'cus_name' => $invoice->customer_name,
            'cus_email' => $invoice->customer_email,
            'cus_phone' => $invoice->customer_phone,
            'cus_country' => 'Bangladesh',
            'success_url' => url('/api/v1/public/payments/aamarpay/success'),
            'fail_url' => url('/api/v1/public/payments/aamarpay/fail'),
            'cancel_url' => url('/api/v1/public/payments/aamarpay/cancel'),
            'type' => 'json',
        ]);
        $response->throw();
        $data = $response->json();

        if (! is_array($data) || ! filter_var($data['payment_url'] ?? null, FILTER_VALIDATE_URL)) {
            throw new RuntimeException('aamarPay did not return a valid checkout URL.');
        }

        return [
            'redirect_url' => $data['payment_url'],
            'gateway_payment_id' => null,
            'response' => $this->safeResponse($data),
        ];
    }

    private function initiateSslCommerz(PaymentTransaction $transaction, FeeInvoice $invoice): array
    {
        $config = $this->gatewayConfig('sslcommerz', true);
        $this->requireCredentials($config, self::REQUIRED_CREDENTIALS['sslcommerz']);
        $base = rtrim($config['base_url'], '/');

        $response = Http::asForm()->timeout(30)->post($base.'/gwprocess/v4/api.php', [
            'store_id' => $config['store_id'],
            'store_passwd' => $config['store_passwd'],
            'total_amount' => $invoice->amount,
            'currency' => $invoice->currency,
            'tran_id' => $transaction->reference,
            'success_url' => url('/api/v1/public/payments/sslcommerz/success'),
            'fail_url' => url('/api/v1/public/payments/sslcommerz/fail'),
            'cancel_url' => url('/api/v1/public/payments/sslcommerz/cancel'),
            'ipn_url' => url('/api/v1/public/payments/sslcommerz/ipn'),
            'cus_name' => $invoice->customer_name,
            'cus_email' => $invoice->customer_email,
            'cus_phone' => $invoice->customer_phone,
            'cus_add1' => 'Bangladesh',
            'cus_city' => 'Dhaka',
            'cus_country' => 'Bangladesh',
            'shipping_method' => 'NO',
            'product_name' => 'Professional services',
            'product_category' => 'Professional services',
            'product_profile' => 'general',
            'num_of_item' => 1,
        ]);
        $response->throw();
        $data = $response->json();

        if (! is_array($data) || ! filter_var($data['GatewayPageURL'] ?? null, FILTER_VALIDATE_URL)) {
            throw new RuntimeException('SSLCOMMERZ did not return a valid checkout URL.');
        }

        return [
            'redirect_url' => $data['GatewayPageURL'],
            'gateway_payment_id' => $data['sessionkey'] ?? null,
            'response' => $this->safeResponse($data),
        ];
    }

    private function initiateBkash(PaymentTransaction $transaction, FeeInvoice $invoice): array
    {
        $config = $this->gatewayConfig('bkash', true);
        $this->requireCredentials($config, self::REQUIRED_CREDENTIALS['bkash']);

        $response = Http::withHeaders([
            'Authorization' => $this->bkashToken(),
            'X-APP-Key' => $config['app_key'],
        ])->acceptJson()->timeout(30)->post(rtrim($config['base_url'], '/').'/tokenized/checkout/create', [
            'mode' => '0011',
            'payerReference' => $invoice->customer_phone,
            'callbackURL' => url('/api/v1/public/payments/bkash/callback'),
            'amount' => $invoice->amount,
            'currency' => $invoice->currency,
            'intent' => 'sale',
            'merchantInvoiceNumber' => $transaction->reference,
        ]);
        $response->throw();
        $data = $response->json();

        if (! is_array($data)
            || ($data['statusCode'] ?? null) !== '0000'
            || ! filter_var($data['bkashURL'] ?? null, FILTER_VALIDATE_URL)
            || empty($data['paymentID'])
        ) {
            throw new RuntimeException('bKash did not return a valid checkout URL.');
        }

        return [
            'redirect_url' => $data['bkashURL'],
            'gateway_payment_id' => $data['paymentID'],
            'response' => $this->safeResponse($data),
        ];
    }

    private function bkashToken(): string
    {
        $config = $this->gatewayConfig('bkash');
        $this->requireCredentials($config, self::REQUIRED_CREDENTIALS['bkash']);
        $cacheKey = 'payment.bkash.token.'.sha1(
            (string) $config['username'].'|'.(string) $config['app_key'].'|'.(string) $config['base_url']
        );

        return Cache::remember($cacheKey, now()->addMinutes(50), function () use ($config): string {
            $response = Http::withHeaders([
                'username' => $config['username'],
                'password' => $config['password'],
                'X-APP-Key' => $config['app_key'],
            ])->acceptJson()->timeout(30)->post(rtrim($config['base_url'], '/').'/tokenized/checkout/token/grant', [
                'app_key' => $config['app_key'],
                'app_secret' => $config['app_secret'],
            ]);
            $response->throw();
            $token = $response->json('id_token');

            if (! is_string($token) || $token === '') {
                throw new RuntimeException('Unable to obtain a bKash checkout token.');
            }

            return $token;
        });
    }

    private function gatewayConfig(string $provider, bool $requireEnabled = false): array
    {
        $config = (array) config('services.'.$provider, []);
        $record = PaymentGatewayConfig::query()->where('provider', $provider)->first();

        if (! $record) {
            return $config;
        }

        if ($requireEnabled && ! $record->is_enabled) {
            throw new RuntimeException('This payment gateway is disabled by the administrator.');
        }

        return array_replace(
            $config,
            is_array($record->credentials) ? $record->credentials : [],
            ['base_url' => $record->baseUrl()]
        );
    }

    private function requireCredentials(array $config, array $keys): void
    {
        foreach ($keys as $key) {
            if (empty($config[$key])) {
                throw new RuntimeException('Payment gateway credentials are not configured on the server.');
            }
        }
    }

    private function amountMatches(mixed $expected, mixed $actual): bool
    {
        if (! is_numeric($expected) || ! is_numeric($actual)) {
            return false;
        }

        return number_format((float) $expected, 2, '.', '') === number_format((float) $actual, 2, '.', '');
    }

    private function safeResponse(array $data): array
    {
        $blocked = ['authorization', 'id_token', 'refresh_token', 'app_secret', 'store_passwd', 'signature_key', 'password'];
        return array_diff_key($data, array_flip($blocked));
    }
}
