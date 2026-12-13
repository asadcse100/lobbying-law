# Developer Environment & Deployment Prerequisites

## Current website (preserve during Phase 1)

The existing public frontend is React 19 + Vite 7.

~~~bash
pnpm install
pnpm run build
pnpm run preview
~~~

Use Node.js 24 LTS (or another supported LTS validated against the lockfile and Vite dependencies). Do not upgrade dependencies as a side effect of setting up the backend.

## Target backend toolchain

- Linux server: supported Ubuntu LTS release.
- PHP 8.3+ and required Laravel extensions.
- Composer 2.x.
- Laravel 13.
- Filament 5.12.x for the internal management panel (confirm plugin compatibility before installing optional extensions).
- PostgreSQL 18.x.
- Redis-compatible queue/cache service.
- Python 3.12 for the private AI service.
- Docker Engine + Compose plugin for local/staging service isolation.
- n8n self-hosted for workflow scheduling/integration.
- S3-compatible private object storage for client documents.

The exact patch versions and container image digests must be pinned during environment provisioning; do not deploy floating latest tags.

## Proposed local service layout

~~~text
lobbying-law/
  src/                         # existing React/Vite public website
  public/                      # existing public static assets
  docs/
  apps/
    api/                       # Laravel 13 business API (separately deployable)
    ai-service/                # Python FastAPI + Agents SDK (private)
  infra/
    docker/                    # local/staging service definitions
    nginx/                     # reverse proxy configuration
    monitoring/
~~~

This is the intended target layout; only the docs are committed in this foundation change. Backend source is added after environment variables, deployment target and database ownership are agreed.

## Provisioning commands (run on a clean development machine)

~~~bash
# Frontend
corepack enable
pnpm install
pnpm run build

# Laravel API (requires PHP >= 8.3 and Composer 2.x)
composer create-project laravel/laravel apps/api "^13.0"
cd apps/api
composer require filament/filament:"^5.0"
php artisan filament:install --panels

# Private AI service (requires Python 3.12)
python -m venv apps/ai-service/.venv
# Activate the virtual environment, then install pinned dependencies
~~~

Create local .env files from committed .env.example files only. Never commit real secrets.

## Required environment variables (names only)

API:
- APP_ENV, APP_KEY, APP_URL
- DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD
- REDIS_HOST, REDIS_PASSWORD
- SESSION_DOMAIN, SANCTUM_STATEFUL_DOMAINS
- MAIL_MAILER, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD
- OBJECT_STORAGE_ENDPOINT, OBJECT_STORAGE_BUCKET, OBJECT_STORAGE_ACCESS_KEY, OBJECT_STORAGE_SECRET_KEY
- AI_SERVICE_URL, INTERNAL_SERVICE_TOKEN

AI service:
- APP_ENV, API_BASE_URL, INTERNAL_SERVICE_TOKEN
- OPENAI_API_KEY (only where cloud processing is approved)
- PRIVATE_MODEL_BASE_URL (if/when private model runtime is provisioned)
- DATABASE_URL (restricted service account; no unrestricted CRM access)
- ALLOWED_PUBLIC_SOURCE_DOMAINS
- LOG_LEVEL

## Production topology

Use separate staging and production credentials/databases/object buckets. Put PostgreSQL, Redis, n8n and the AI service on a private network. Expose only the public web edge and required API ingress. Enable TLS, WAF, rate limits, MFA, encrypted backups, monitoring and a tested rollback procedure.

Before any production deployment, confirm server/provider, hosting access, DNS, SMTP provider, data region, backup destination and authorized administrators. Never send passwords or API keys in chat or commit them to the repository.
