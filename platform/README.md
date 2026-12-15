# Lobbying and The Law — ADR Digital Platform

The existing root-level React/Vite website is retained unchanged. The Next.js + Laravel platform is isolated under `platform/` and developed on `feature/adr-platform-foundation`.

## Stack
- Web: Next.js App Router + TypeScript, bilingual EN/BN
- API: Laravel 13 / PHP >= 8.3
- Database: MySQL 8.4
- Cache / queue foundation: Redis 7
- Edge: Cloudflare DNS, CDN, WAF and TLS
- Runtime: dedicated Linux deployment with a private app/database network
- Documents: planned private S3-compatible object storage

## Local development

Prerequisites: Node.js 22, pnpm 12, PHP 8.3+, Composer 2 and Docker Desktop (or local MySQL 8+).

1. Start database services from this directory:

```bash
docker compose up -d mysql redis
```

2. Configure Laravel:

```bash
cd apps/api
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
```

3. In a second terminal, configure and start Next.js:

```bash
cd platform
cp apps/web/.env.local.example apps/web/.env.local
pnpm install
pnpm dev
```

Web app: http://localhost:3000. API health: http://localhost:8000/up. Public API: http://localhost:8000/api/v1.

4. Create the first administrator from the API directory:

```bash
php artisan llca:create-admin
```

There is no public staff registration or default admin password. The first staff login must complete authenticator MFA enrolment before accessing the admin workspace.

## Delivered in this branch
- [x] Product architecture, bilingual sitemap and compliance boundaries.
- [x] Responsive bilingual public website for LLCA, Bank Recovery ADR, LL-CURE and public affairs.
- [x] Public enquiry, fee quote and initial ADR intake forms.
- [x] Laravel API, MySQL migrations, validation and rate limiting.
- [x] Staff login foundation with active-account enforcement and Fortify MFA.
- [x] Admin dashboard and searchable/paginated ADR, enquiry and fee-quote intake queues.
- [x] Audited, constrained intake status transitions.
- [x] Docker-backed MySQL / Redis local services and CI migration smoke test.

## Intentionally gated before live case data
This branch is a public-launch and initial-intake CRM release candidate, not yet a full confidential mediation case portal. Formal case registration, organisation-level case segregation, mutual written consent evidence, mediator conflict declarations/appointments, hearing calendars, private document exchange, malware scanning and signed download links must be implemented and security-tested before any real bank/borrower case information or evidence is processed.

Do not attach this branch to production until legal content approval, role-matrix UAT, security review, MySQL restore test and rollback rehearsal pass. Keep the current root website live until a separate cutover approval.
