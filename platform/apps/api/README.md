# Laravel 13 ADR API

This is the backend application for the Lobbying and The Law platform.

## Requirements
- PHP 8.3+
- Composer 2
- MySQL 8+
- PHP extensions: Ctype, cURL, DOM, Fileinfo, Filter, Hash, Mbstring, OpenSSL, PCRE, PDO, PDO MySQL, Session, Tokenizer, XML.

## Install locally

Create an empty MySQL database named \`lobbying_law_adr\`, then:

\`\`\`bash
cd platform/apps/api
composer install
cp .env.example .env
php artisan key:generate
\`\`\`

Edit \`.env\` with the database user/password and set \`CORS_ALLOWED_ORIGINS=http://localhost:3000\`.

Run migrations and start the API:

\`\`\`bash
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
\`\`\`

Run automated tests:

\`\`\`bash
composer test
\`\`\`

## Public API v1

All public submission routes are limited to 10 requests per minute per IP.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | \`/api/v1/public/enquiries\` | General contact enquiry |
| POST | \`/api/v1/public/fee-quote-requests\` | ADR fee quotation request |
| POST | \`/api/v1/public/adr-requests\` | Initial ADR expression of interest |

Success responses return a non-sequential public reference, not submitted personal information. Validation errors return JSON 422 responses.

An ADR request is only an initial expression of interest. Contact consent is recorded separately from mediation consent. The application must not be treated as a registered mediation or case until screening and the required mutual written consent have been verified by authorised staff.

## Administration API (protected)

- \`POST /api/v1/auth/login\`
- \`POST /api/v1/auth/logout\`
- \`GET /api/v1/auth/me\`
- \`GET /api/v1/admin/dashboard\`
- \`GET /api/v1/admin/intake/adr-requests\`
- \`GET /api/v1/admin/intake/enquiries\`
- \`GET /api/v1/admin/intake/fee-quotes\`
- \`PATCH /api/v1/admin/intake/adr-requests/{id}/status\`

Admin and case portal routes require a verified role and verified MFA. The current branch intentionally rejects administrative login until MFA has been enrolled and verified; the MFA enrollment/challenge implementation is still pending. There is no public user registration endpoint.

Only initial ADR intake statuses can be updated through this API. It does not register a formal mediation or mark mutual consent as verified. Status changes are written to the append-only admin audit log.

## Production deployment checklist
- Set \`APP_ENV=production\`, \`APP_DEBUG=false\`, a strong unique \`APP_KEY\` and production DB credentials.
- Configure CORS with exact HTTPS web origins; never use wildcard origins with credentials.
- Put the API behind HTTPS and Cloudflare WAF/rate limiting.
- Keep MySQL private; do not expose port 3306 publicly.
- Set \`SESSION_SECURE_COOKIE=true\`, correct cookie domain and Sanctum stateful domains.
- Use managed secrets, encrypted backups and tested restore.
- Store confidential case files in private object storage only. No document upload endpoint exists in this intake release.
- Do not expose debug pages, logs, database IDs, personal data or case documents in public responses.

## Not yet enabled
MFA enrollment/challenge, organisation membership, complete role/permission administration, formal case registration, written-consent evidence workflow, mediator appointment, private file exchange, hearing tracking, content CMS and regulatory reporting are still to be built and security-tested before production portal launch.
