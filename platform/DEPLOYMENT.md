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
docker compose up -d mysql redis clamav ai-service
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

Verify the malware scanner before accepting any uploads:

    php artisan llca:check-clamav
    php artisan llca:check-clamav --test-signature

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

## Private AI service and Public Mediation Assistant

The FastAPI AI service is built and started with Docker Compose from `platform/`:

```powershell
docker compose up -d --build ai-service
docker compose ps ai-service
Invoke-RestMethod http://127.0.0.1:8100/health
```

Configure the exact same long random `AI_INTERNAL_SERVICE_TOKEN` in `platform/.env` and `AI_INTERNAL_SERVICE_TOKEN` in `platform/apps/api/.env`. The compose service maps that value to `INTERNAL_SERVICE_TOKEN` inside FastAPI. For a Laravel process running on the host, keep `AI_SERVICE_URL=http://127.0.0.1:8100`. If Laravel is containerised on the same Compose network, use `http://ai-service:8100`.

The public assistant is disabled by default. After legal/compliance approval, set `AI_PUBLIC_ASSISTANT_ENABLED=true` in `platform/.env`, recreate the AI container and configure the approved provider from **Admin → AI Management → Model Providers**. The Laravel API encrypts the provider API key at rest and passes it to FastAPI only over the private internal service request. Configure `AI_ALLOWED_PROVIDER_HOSTS` in `platform/apps/api/.env` before saving any non-default provider host. For a private model, use a private HTTPS endpoint reachable by both the Laravel API and AI service. Credentials must remain server-side; never add them to Next.js public variables. Enable the agent switch only after completing the legal/compliance release gate.

The public assistant uses only published FAQ, resource, publication and announcement entries selected by Laravel. It does not access case data, client documents or portal records, and the assistant feature does not persist chat history. Do not enter personal or case-specific information. The existing policy-monitor endpoint continues to use only supplied public-source excerpts. Keep port `8100` bound to loopback/private networking; do not publish it to the internet.

Run Python tests locally when changing the service:

```powershell
cd apps/ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
pytest
```

## Staging deployment
1. Create isolated staging application services and a separate empty database.
2. Deploy Laravel API on PHP 8.3+ and Next.js on a supported Node.js runtime.
3. Keep MySQL, Redis and the AI service on private networking; expose only required HTTPS application endpoints.
4. Configure exact CORS origins, Sanctum stateful domains, secure cookies, SMTP, queues and private object storage.
   - Use an isolated private AWS S3 bucket with Block Public Access and AWS KMS encryption. Set ADR_DOCUMENT_DISK=private_documents_s3 only after copying and verifying existing documents.
   - Keep the ClamAV TCP endpoint on localhost or a private trusted network. Never expose port 3310 publicly. Run llca:check-clamav --test-signature during staging acceptance.
   - Configure MAIL_MAILER=smtp from the secret manager and use llca:send-test-email to verify relay submission and inbox receipt.
5. Configure the Vite site's `VITE_API_BASE_URL` as a build-time environment variable and verify its origin against Laravel CORS settings.
6. Run migrations and automated tests; verify enquiry submission from both public frontends.
7. Verify login, MFA, role matrix, invitation lifecycle, case-level authorization and document access with synthetic data.
8. Start and verify the private ClamAV daemon on every API node. Run php artisan llca:check-clamav --test-signature. All document upload paths must fail closed when scanning is unavailable or the test signature is not detected.
9. Follow platform/STAGING-UAT.md. Run the synthetic-data UAT checklist, private-storage migration dry-run/copy, SMTP verification, encrypted backup/restore rehearsal and rollback rehearsal. Commission an independent security review.
10. Obtain written business, legal and compliance approval before any production cutover.

## Private document storage migration

Before enabling S3, install the optional Flysystem driver in the API project with `composer require league/flysystem-aws-s3-v3:^3.25.1` and commit both composer.json and composer.lock. The API remains on local private storage until the adapter is installed.

The API supports local private storage for development and a private S3 disk for production/staging acceptance. Before changing ADR_DOCUMENT_DISK, create and configure the encrypted S3 bucket, then run:

    cd platform/apps/api
    php artisan llca:copy-private-documents --source=local --target=private_documents_s3 --dry-run
    php artisan llca:copy-private-documents --source=local --target=private_documents_s3

The command copies CaseDocument, ClientDocument, MediationApplicationDocument and MediationApplicationSubmission objects without changing their database paths. It verifies SHA-256 checksums before reporting success. Do not switch ADR_DOCUMENT_DISK until every row is copied and representative S3 objects report the required ServerSideEncryption metadata. Existing source objects must be retained until restore acceptance.

## SMTP and backup operations

Send a controlled staging email only after SMTP credentials are configured:

    cd platform/apps/api
    php artisan llca:send-test-email a-mailbox-you-control@example.com

The command reports SMTP transport acceptance; a human must confirm inbox delivery and domain authentication.

The scripts under platform/ops/backup require mysqldump/mysql, age, AWS CLI, separate versioned backup buckets, a protected MySQL client option file and age keys. Run them with bash and complete a restore into a fresh disposable staging target. Never use a production database or bucket for this rehearsal.

## Release limitations
Automated CI passing is not a substitute for live staging UAT, actual ClamAV daemon verification, SMTP inbox verification, independent security review, legal approval or backup restoration. CI mocks the scanner and does not connect to the deployed SMTP/S3 services. Electronic mediation consent remains disabled by default. Do not accept confidential case material or real party documents until every applicable release gate has passed.
