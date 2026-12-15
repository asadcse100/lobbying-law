# Laravel 13 ADR API

## Requirements
- PHP 8.3+
- Composer 2
- MySQL 8+
- PHP extensions: Ctype, cURL, DOM, Fileinfo, Filter, Hash, Mbstring, OpenSSL, PCRE, PDO, PDO MySQL, Session, Tokenizer and XML.

## Local installation

Start the local database services from the platform directory:\n\n\`\`\`bash\ndocker compose up -d mysql redis\n\`\`\`\n\nThe Compose stack exposes MySQL on 127.0.0.1:3307 and Redis on 127.0.0.1:6380. The API example environment is aligned with the local MySQL container. For an existing MySQL installation, change DB_HOST / DB_PORT / credentials in your private .env.\n\nThen run:

\`\`\`bash
cd platform/apps/api
composer install
cp .env.example .env
php artisan key:generate
\`\`\`

Edit \`.env\` with the database credentials and keep \`CORS_ALLOWED_ORIGINS=http://localhost:3000\` for local web development.

\`\`\`bash
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
\`\`\`

Create the first administrator through an interactive local/server shell command. The password is prompted securely and is never stored in the command history:

\`\`\`bash
php artisan llca:create-admin
\`\`\`

The new super administrator must sign in, confirm the current password and enrol an authenticator app before any admin route is available. There is no public registration endpoint and no default admin password.

Run tests:

\`\`\`bash
composer test
\`\`\`

## Public API v1

All public submission endpoints are rate-limited to 10 requests per minute per IP.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | \`/api/v1/public/enquiries\` | General contact enquiry |
| POST | \`/api/v1/public/fee-quote-requests\` | ADR fee quotation request |
| POST | \`/api/v1/public/adr-requests\` | Initial ADR expression of interest |

Success responses return a unique public reference and no personal information. Validation failures return JSON 422 responses.

An ADR request is only an initial expression of interest. Contact consent is recorded separately from mediation consent. Screening, required mutual written consent and case-registration controls are still required before mediation can commence.

## Authentication and admin APIs

Laravel Fortify handles login, throttling, two-factor login challenges, authenticator enrolment, QR codes and recovery codes. Laravel Sanctum provides the stateful session/API authentication used by the Next.js frontend.

- \`POST /api/v1/auth/login\` — Fortify login
- \`POST /api/v1/auth/two-factor-challenge\` — Fortify MFA challenge when enabled
- \`POST /api/v1/auth/user/confirm-password\` — re-confirm current password for sensitive security actions
- \`POST /api/v1/auth/user/two-factor-authentication\` — begin MFA enrolment
- \`GET /api/v1/auth/user/two-factor-qr-code\` — QR SVG
- \`GET /api/v1/auth/user/two-factor-recovery-codes\` — recovery codes
- \`POST /api/v1/auth/confirmed-two-factor-authentication\` — confirm enrolment
- \`POST /api/v1/auth/logout\` — Fortify logout
- \`GET /api/v1/auth/me\` — current session details
- \`GET /api/v1/admin/dashboard\`
- \`GET /api/v1/admin/intake/adr-requests\`
- \`GET /api/v1/admin/intake/enquiries\`
- \`GET /api/v1/admin/intake/fee-quotes\`
- \`PATCH /api/v1/admin/intake/adr-requests/{id}/status\`

Admin endpoints require an authenticated account, an allowed staff role and confirmed MFA. Status changes are written to an audit log with actor, subject, previous/new status, IP address and user agent.

The intake status workflow is not a formal mediation case. It does not record or infer the required mutual written consent and does not permit staff to claim mediation has commenced.

## Production security

- Set \`APP_ENV=production\`, \`APP_DEBUG=false\`, a strong generated \`APP_KEY\`, and production database credentials.
- Configure exact HTTPS web origins; never use wildcard CORS origins with credentialed sessions.
- Configure secure cookies, the appropriate parent cookie domain and Sanctum stateful domains for the deployed web/API hostnames.
- Put the API behind HTTPS and Cloudflare WAF/rate limiting.
- Keep MySQL private; never expose port 3306 publicly.
- Use managed secrets, encrypted backups and tested restore procedures.
- No case-document upload endpoint is enabled in this public-intake release. When added, documents must use private object storage, per-case ACLs, malware scanning and download audit.
- Do not expose debug pages, logs, internal database IDs, personal data or case documents in public responses.

## Not yet enabled

Organisation membership and per-bank data segregation, formal mediation case registration, mutual-consent evidence and signatures, mediator conflict checks and appointment, private document exchange, hearing tracking, outcome/order management, content CMS and regulatory reporting remain subsequent implementation scope and must pass security/UAT gates before production use.
