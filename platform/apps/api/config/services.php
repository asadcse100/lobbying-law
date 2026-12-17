<?php

return [
    'communications' => [
        'max_recipients' => (int) env('COMMUNICATIONS_MAX_RECIPIENTS', 250),
    ],
    'sms_gateway' => [
        'url' => env('SMS_GATEWAY_URL'),
        'token' => env('SMS_GATEWAY_TOKEN'),
        'sender_id' => env('SMS_GATEWAY_SENDER_ID'),
    ],
    'web_app_url' => env('WEB_APP_URL', 'http://127.0.0.1:3000'),

    'communications' => [
        'max_recipients' => (int) env('COMMUNICATIONS_MAX_RECIPIENTS', 250),
    ],
    'sms_gateway' => [
        'url' => env('SMS_GATEWAY_URL'),
        'token' => env('SMS_GATEWAY_TOKEN'),
        'sender_id' => env('SMS_GATEWAY_SENDER_ID'),
    ],

    'aamarpay' => [
        'base_url' => env('AAMARPAY_BASE_URL', 'https://sandbox.aamarpay.com'),
        'store_id' => env('AAMARPAY_STORE_ID'),
        'signature_key' => env('AAMARPAY_SIGNATURE_KEY'),
    ],

    'sslcommerz' => [
        'base_url' => env('SSLCOMMERZ_BASE_URL', 'https://sandbox.sslcommerz.com'),
        'store_id' => env('SSLCOMMERZ_STORE_ID'),
        'store_passwd' => env('SSLCOMMERZ_STORE_PASSWORD'),
    ],

    'bkash' => [
        'base_url' => env('BKASH_BASE_URL', 'https://tokenized.sandbox.bka.sh/v1.2.0-beta'),
        'username' => env('BKASH_USERNAME'),
        'password' => env('BKASH_PASSWORD'),
        'app_key' => env('BKASH_APP_KEY'),
        'app_secret' => env('BKASH_APP_SECRET'),
    ],
];
