# Laravel API

This folder is the backend workstream. The Laravel application skeleton and API modules are the next implementation milestone.

## Runtime
- Laravel 13
- PHP >= 8.3
- MySQL 8
- Composer 2
- Redis-compatible queue/cache recommended for production

## Bootstrap
From the repository root:

```bash
cd platform/apps
composer create-project laravel/laravel api "^13.0"
cd api
composer require laravel/sanctum
php artisan install:api
cp .env.example .env
php artisan key:generate
```

Configure a private MySQL database in `.env`. Never commit credentials or production secrets.

## API conventions
- Prefix routes with `/api/v1`.
- Return consistent JSON envelopes and validation errors.
- Public endpoints accept requests but never return case or borrower data.
- Authenticate portal/admin routes; enforce organisation and case-level Policies for every resource.
- Require MFA for portal and privileged accounts before production.
- Store case documents on a private disk only.
- Record security-sensitive actions in an append-only audit log.

## Initial public endpoints
- `POST /api/v1/public/enquiries`
- `POST /api/v1/public/fee-quote-requests`
- `POST /api/v1/public/adr-requests`
- `GET /api/v1/public/resources`

An ADR request is an expression of interest only. Formal case commencement is blocked until screening and the required mutual written consent are recorded.

## Portal endpoints (Phase 2/3)
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/mfa/challenge`
- `GET /api/v1/portal/cases`
- `GET /api/v1/portal/cases/{case}`
- `POST /api/v1/portal/cases/{case}/documents`
- `GET /api/v1/portal/cases/{case}/events`

Every portal endpoint requires authentication, policy authorisation, organisation scoping and audit logging. Never rely on obscured URLs or frontend role checks.
