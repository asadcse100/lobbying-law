<?php

return [
    'web_app_url' => env('WEB_APP_URL', 'http://localhost:3000'),
    'consent_terms_approved' => (bool) env('ADR_CONSENT_TERMS_APPROVED', false),
    'consent_terms_version' => env('ADR_CONSENT_TERMS_VERSION', 'draft-not-approved'),
    'consent_terms_en' => env('ADR_CONSENT_TERMS_EN', 'Mediation is voluntary. I understand that submitting consent does not guarantee settlement and that I may obtain independent advice before consenting.'),
    'consent_terms_bn' => env('ADR_CONSENT_TERMS_BN', 'মধ্যস্থতা স্বেচ্ছামূলক। সম্মতি প্রদান করলেই সমঝোতা নিশ্চিত হয় না এবং সম্মতি দেওয়ার আগে আমি স্বাধীন পরামর্শ নিতে পারি—এটি আমি বুঝেছি।'),
    'document_disk' => env('ADR_DOCUMENT_DISK', 'local'),
    'clamd_host' => env('CLAMAV_HOST', '127.0.0.1'),
    'clamd_port' => (int) env('CLAMAV_PORT', 3310),
    'clamd_timeout' => (int) env('CLAMAV_TIMEOUT', 60),
];
