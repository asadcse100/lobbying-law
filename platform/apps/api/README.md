# Laravel 13 ADR API

This is the backend application for the Lobbying and The Law platform.

## Requirements
- PHP 8.3+
- Composer 2
- MySQL 8+
- PHP extensions: Ctype, cURL, DOM, Fileinfo, Filter, Hash, Mbstring, OpenSSL, PCRE, PDO, PDO MySQL, Session, Tokenizer, XML
- Node/pnpm are required separately for the Next.js web app.

## Install locally

Create an empty MySQL database named \`lobbying_law_adr\`, then:

\`\`\`bash
cd platform/apps/api
composer install
cp .env.example .env
php artisan key:generate
\`\`\`

Edit \`.env\` with your database username/password and confirm \`CORS_ALLOWED_ORIGINS=http://localhost:3000\`.

Run migrations and start the API:

\`\`\`bash
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
\`\`\`

Run tests:

\`\`\`bash
composer test
\`\`\`

## Public API v1

All public POST routes are limited to 10 requests per minute per IP. Validation errors use Laravel's standard 422 JSON response.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | \`/api/v1/public/enquiries\` | General contact enquiry |
| POST | \`/api/v1/public/fee-quote-requests\` | ADR fee quotation request |
| POST | \`/api/v1/public/adr-requests\` | Initial ADR expression of interest |

Successful responses return a non-sequential public reference, not the submitted personal information.

An ADR request is only an initial expression of interest. Contact consent is recorded separately from mediation consent. The application must not be treated as a registered mediation or case until screening and the required mutual written consent have been verified by authorised staff.

## Production deployment checklist

- Set \`APP_ENV=production\`, \`APP_DEBUG=false\`, a strong unique \`APP_KEY\` and production DB credentials.
- Configure CORS with the exact HTTPS web origin; do not use wildcard origins with credentials.
- Put the API behind HTTPS and Cloudflare WAF/rate limiting.
- Keep MySQL private; do not expose port 3306 publicly.
- Set \`SESSION_SECURE_COOKIE=true\`, an appropriate cookie domain, and secure Sanctum stateful domains when the authenticated portal is enabled.
- Use managed secrets, encrypted backups and a tested database restore.
- Store confidential case files in private object storage only. No document upload endpoint exists in this public intake release.
- Do not expose debug pages, logs, database IDs, personal data or case documents in public responses.

## Scope not yet enabled

Admin CRM, authenticated login, organisation membership, role/permission management, MFA, mediator workspace, formal case registration, secure file exchange and hearing tracking are not active in this initial public-intake release. They must be implemented and security-tested before the portal is opened to users.
