# Lobbying and The Law — API & CRM

Laravel 13 business API and Filament 5 staff CRM. This service is separate from the existing React/Vite public website.

## Requirements

- PHP 8.3+
- Composer 2.x
- PostgreSQL 18+
- Docker Engine + Compose (optional, for local PostgreSQL and Redis)

## Local setup

From this directory:

~~~bash
cp .env.example .env
composer install
php artisan key:generate
~~~

Start local data services:

~~~bash
docker compose up -d postgres redis
~~~

Update .env to match local ports and credentials. For the committed local compose file, use:
- DB_HOST=127.0.0.1
- DB_PORT=5432
- DB_DATABASE=lobbying_law
- DB_USERNAME=lobbying_app
- DB_PASSWORD=local-dev-only-change-me

For a host PHP install without the Redis extension, keep CACHE_STORE=file and QUEUE_CONNECTION=sync. To exercise Redis locally, install the PHP Redis extension and set REDIS_PASSWORD=local-redis-dev-only.

Run database migrations and create the first staff user interactively:

~~~bash
php artisan migrate
php artisan platform:create-admin
~~~

The command only creates the first staff account and refuses to create another if any staff user exists. It requires a strong password and does not seed default credentials.

Start the API and Admin panel on localhost:

~~~bash
php artisan serve --host=127.0.0.1 --port=8001
~~~

- Health: http://127.0.0.1:8001/up
- CRM: http://127.0.0.1:8001/admin
- Public enquiry API: POST http://127.0.0.1:8001/api/v1/public/enquiries

Run tests:

~~~bash
php artisan test
~~~

## Public enquiry payload

~~~json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "phone": "+1 212 555 0100",
  "organization": "Example Holdings",
  "country": "United States",
  "service_category": "government_relations",
  "message": "Please contact me to discuss an advisory engagement.",
  "preferred_language": "en",
  "privacy_consent": true,
  "source_path": "/en/contact"
}
~~~

Do not accept privileged, confidential or restricted client documents through this public form.

## Staff authentication and protected API

Human staff use the Filament administration panel at `/admin`. Filament requires authenticator-app TOTP MFA with recovery codes before staff can access the CRM. There is intentionally no password-only staff API token login route, so a Bearer token cannot bypass the Admin panel's MFA requirement.

Protected API routes use Sanctum and the active-staff middleware. They are reserved for separately provisioned internal service identities and approved integrations. Do not issue personal tokens to staff until an MFA-bound API authentication flow is designed and reviewed.

Current protected API routes:
- GET /api/v1/admin/me
- GET /api/v1/admin/enquiries
- GET /api/v1/admin/enquiries/{id}
- PATCH /api/v1/admin/enquiries/{id}/status
- PATCH /api/v1/admin/enquiries/{id}/assignment
- DELETE /api/v1/admin/session (revoke the current Sanctum token)

Production must use a shared Redis cache for Filament TOTP challenge/replay protection across all application instances. Do not use the session cache store.

## Production cautions

- Do not deploy this service until staging tests and a backup/restore test pass.
- Set APP_DEBUG=false, generate a unique APP_KEY, use TLS, and use separate production secrets.
- Use a least-privilege PostgreSQL role and keep database/Redis ports private.
- Set the exact approved Cloudflare origins in CORS_ALLOWED_ORIGINS; do not use *.
- Put the Admin panel behind Cloudflare Access or an equivalent identity-aware access layer, and require MFA for every staff account.
- Enable encrypted off-site backups, monitoring, log redaction, retention controls and a tested restore runbook.
- Do not use production or client records in development or automated test fixtures.
- Choose the production region only after reviewing contractual confidentiality, cross-border data transfer, applicable privacy obligations and backup locations.
