# Local setup and deployment

## Requirements
- Node.js 22 LTS (Node 20.9+ minimum for selected Next.js version)
- pnpm 10+ / 12.x
- PHP 8.3+ and Composer 2
- MySQL 8.4; Redis 7 recommended
- Docker Desktop is optional if MySQL and Redis are already available

The known local XAMPP PHP 8.2 runtime is below Laravel 13's minimum. Upgrade the CLI PHP used by Composer and the API runtime to PHP 8.3+ before installing this project.

## Windows PowerShell

From the platform directory:

```powershell
Copy-Item .env.example .env
# Edit local-only passwords before use.
docker compose up -d mysql redis
Copy-Item apps/api/.env.example apps/api/.env
cd apps/api
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

In a second terminal, from the platform directory:

```powershell
pnpm install
Copy-Item apps/web/.env.example apps/web/.env.local
pnpm dev
```

Open http://localhost:3000. Root redirects to /en; /bn is Bangla. API health: http://127.0.0.1:8000/api/v1/health.

Docker's MySQL is exposed locally on port 3307. If using a pre-existing MySQL service, align DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME and DB_PASSWORD in apps/api/.env. Never expose the database to the public internet.

## Staging deployment
1. Create isolated staging services and a separate empty database.
2. Deploy Laravel API on PHP 8.3+ and Next.js as a Node service; place Cloudflare DNS/CDN/WAF in front.
3. Configure exact CORS origins, Sanctum stateful domains, secure cookies, HTTPS, mail, queue and private object storage.
4. Run migrations and verify public form submissions, rate limits, bilingual navigation and backups.
5. Complete legal content review, accessibility/mobile QA, security review, restore test and rollback rehearsal.
6. Cut over production only after signed UAT and explicit approval.

## Not production-ready yet
Staff CRM screens/workflows, implemented authentication and RBAC, MFA, case-party login, secure document upload/download, malware scanning, email/SMS notifications, fee collection, automated integration tests and production deployment are not included in the current initial source delivery. Do not accept confidential case evidence or credentials before those features are implemented and independently tested.
