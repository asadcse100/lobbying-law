<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentGatewayConfig extends Model
{
    public const PROVIDERS = ['aamarpay', 'sslcommerz', 'bkash'];

    private const BASE_URLS = [
        'aamarpay' => [
            'sandbox' => 'https://sandbox.aamarpay.com',
            'live' => 'https://secure.aamarpay.com',
        ],
        'sslcommerz' => [
            'sandbox' => 'https://sandbox.sslcommerz.com',
            'live' => 'https://securepay.sslcommerz.com',
        ],
        'bkash' => [
            'sandbox' => 'https://tokenized.sandbox.bka.sh/v1.2.0-beta',
            'live' => 'https://tokenized.pay.bka.sh/v1.2.0-beta',
        ],
    ];

    protected $fillable = ['provider', 'mode', 'is_enabled', 'credentials'];

    protected function casts(): array
    {
        return [
            'is_enabled' => 'boolean',
            'credentials' => 'encrypted:array',
        ];
    }

    public function baseUrl(): string
    {
        return self::BASE_URLS[$this->provider][$this->mode] ?? '';
    }

    public static function baseUrlFor(string $provider, string $mode): string
    {
        return self::BASE_URLS[$provider][$mode] ?? '';
    }
}
