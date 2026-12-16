# Local Setup, Staging Deployment and Release Gates

## Requirements
- Node.js 22 LTS or later compatible with Next.js 16
- pnpm 12.x
- PHP 8.3+ and Composer 2
- MySQL 8.4 and Redis 7
- Python 3.12 for the private AI service
- Docker Desktop is optional if compatible local MySQL/Redis services are already available

Use the same PHP executable for Composer and Artisan. Confirm `php -v` reports PHP 8.3+ before installing Laravel dependencies.

## Windows PowerShell — API

From `platform/`:

```powershell
Copy-Item .env.example .env
docker compose up -d mysql redis
Copy-Item apps/api/.env.example apps/api/.env
```

Edit `platform/apps/api/.env` with local-only credentials. The example is configured for `127.0.0.1`, API port `8000`, Next.js port `3000`, and the Compose MySQL host port `3307`. `SESSION_DOMAIN` is intentionally blank for local IP-based cookie sessions.

Then:

```powershell
cd apps/api
composer install
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
```

Create the first staff administrator interactively:

```powershell
php artisan llca:create-admin
```

No default staff credentials are seeded. Keep the generated password private and configure TOTP MFA immediately.

## Windows PowerShell — Next.js platform

In a second terminal, from `platform/`:

```powershell
Copy-Item apps/web/.env.local.example apps/web/.env.local
pnpm install
pnpm dev
```

Open `http://127.0.0.1:3000`. API health: `http://127.0.0.1:8000/up`.

## Windows PowerShell — existing root Vite website

From the repository root:

```powershell
Copy-Item .env.example .env
pnpm install
pnpm run dev
```

Set `VITE_API_BASE_URL` to the Laravel API origin for the target environment. The Laravel `CORS_ALLOWED_ORIGINS` value must contain the exact root website origin; do not use a wildcard when credentials or protected routes are involved.

## Private AI research service

Use Python 3.12 and install the isolated service:

```powershell
cd apps/ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
Copy-Item .env.example .env
pytest
```

Set `INTERNAL_SERVICE_TOKEN`, `OPENAI_API_KEY`, `OPENAI_MODEL` and `ALLOWED_PUBLIC_SOURCE_DOMAINS` through a local untracked environment file or approved secret manager. Keep port `8100` on a private network; do not publish it. Only public-source excerpts may be submitted to this service.

## Staging deployment
1. Create isolated staging application services and a separate empty database.
2. Deploy Laravel API on PHP 8.3+ and Next.js on a supported Node.js runtime.
3. Keep MySQL, Redis and the AI service on private networking; expose only required HTTPS application endpoints.
4. Configure exact CORS origins, Sanctum stateful domains, secure cookies, SMTP, queues and private object storage.
5. Configure the Vite site's `VITE_API_BASE_URL` as a build-time environment variable and verify its origin against Laravel CORS settings.
6. Run migrations and automated tests; verify enquiry submission from both public frontends.
7. Verify login, MFA, role matrix, invitation lifecycle, case-level authorization and document access with synthetic data.
8. Install and verify ClamAV on every API node. The document service must fail closed when the scanner is missing or unavailable.
9. Complete legal content review, accessibility/mobile QA, independent security review, encrypted backup restore test and rollback rehearsal.
10. Obtain written business, legal and compliance approval before any production cutover.

## Release limitations
Automated CI passing is not a substitute for live staging UAT, security review, legal approval or backup restoration. The Compose stack does not install ClamAV; CI mocks the scanner only. Electronic mediation consent remains disabled by default. Do not accept confidential case material or real party documents until every applicable release gate has passed.
