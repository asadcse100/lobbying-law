# Lobbying and The Law — ADR Digital Platform

The existing root-level React/Vite website is retained unchanged. The Next.js + Laravel platform is isolated under `platform/` and developed on `feature/adr-platform-foundation`.

## Stack
- Web: Next.js App Router + TypeScript, bilingual EN/BN
- API: Laravel 13 / PHP >= 8.3
- Database: MySQL 8.4
- Cache / queue foundation: Redis 7
- Edge: Cloudflare DNS, CDN, WAF and TLS
- Runtime: dedicated Linux deployment with private app/database network
- Documents: private local disk in this branch; production requires encrypted private storage

## Local development

Prerequisites: Node.js 22, pnpm 12, PHP 8.3+, Composer 2 and Docker Desktop (or local MySQL 8+).

```bash
# From platform/
docker compose up -d mysql redis

# From platform/apps/api/
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000

# From platform/ in a second terminal
cp apps/web/.env.local.example apps/web/.env.local
pnpm install
pnpm dev
```

Web: http://localhost:3000. API health: http://localhost:8000/up. Public API: http://localhost:8000/api/v1.

Create the first administrator from the API directory with `php artisan llca:create-admin`. There is no public staff registration or default admin password. Staff and invited case users must complete authenticator MFA before protected data is available.

## Delivered in this branch

- [x] Bilingual responsive public site and ADR intake forms.
- [x] Laravel API, validation, rate limits, MySQL migrations and CI MySQL 8.4 migration test.
- [x] Staff MFA, inactive-account rejection, admin dashboard and searchable ADR/enquiry/fee-quote CRM.
- [x] Secure case data model: organisations, parties, case memberships, consents, mediator conflict declarations and appointments, hearings, documents, invitations and outcomes.
- [x] Single-use expiring invitations; fragment-based token delivery, no-store POST preview and MFA-gated portal.
- [x] Case member revocation, including invalidating pending invitations and ending mediator appointments.
- [x] Organisation register and case-party organisation linking.
- [x] Case registration requires institutional consent evidence and every required party's consent.
- [x] Mediator conflict declaration, appointment acceptance/decline, hearing scheduling and hearing completion/cancellation.
- [x] Exact bilingual consent wording snapshot/version/hash is stored and viewable by the party and case manager.
- [x] Private malware-scan-gated file upload/download and case audit trail.
- [x] Formal case outcome/closure workflow, including settlement-agreement evidence.
- [x] Staff case-management UI and bilingual party/mediator portal.

## Document scanner requirement

Docker Compose includes MySQL and Redis only. It does not install ClamAV. The document API fails closed until a working `clamdscan` is installed and accessible by the PHP process. CI mocks the scanner; it does not prove production scanner readiness. See `apps/api/README.md`.

## Production launch is gated

Electronic consent is disabled by default (`ADR_CONSENT_TERMS_APPROVED=false`). Only counsel-approved bilingual terms and a signed-off consent/evidence procedure may enable it. Production also requires encrypted private storage, live ClamAV, verified SMTP delivery, end-to-end TLS/cookie configuration, role-matrix UAT, independent security testing, encrypted backups and restore/rollback rehearsal.

This branch is not deployed or production-certified. Do not merge to `master` or use live case data until legal, operational and security approvals are documented. Keep the current root website live until a separate cutover approval.
