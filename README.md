# Lobbying and The Law

Repository for Lobbying and The Law (Bangladesh) Company Limited. The repository currently contains the existing public website and a separate staging platform. They are intentionally isolated so platform development does not replace the live site.

## Public website

The existing React 19 + Vite 7 website remains at the repository root and is the current Cloudflare Pages deployment.

Main routes include:

- `/` — Home
- `/about` — About Us
- `/llca` — Lobbying and the Law Center for Mediation
- `/ll-cure` — LL-CURE
- `/lobbying` — Lobbying and public-affairs services
- `/gallery` — Gallery

The existing `_redirects` and `.htaccess` files support direct route access. Keep the current root build contract intact: `pnpm run build` produces `dist/`.

## Repository layout

| Path | Responsibility | Runtime / build |
| --- | --- | --- |
| `src/`, `public/`, `index.html`, `vite.config.js` | Existing public website | React + Vite |
| Root `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` | Public-site Node toolchain | PNPM 12.8.1 |
| `platform/apps/web/` | Bilingual staging web application | Next.js 16 + TypeScript |
| `platform/apps/api/` | API, authentication, intake and case system of record | Laravel 13 + PHP 8.3+ |
| `platform/docker-compose.yml` | Local infrastructure services | MySQL 8.4, Redis 7, ClamAV, private AI |
| `platform/package.json`, `platform/pnpm-lock.yaml`, `platform/pnpm-workspace.yaml` | Isolated platform JavaScript workspace | PNPM 12.8.1 |
| `apps/ai-service/` | Private AI runtime | Python 3.12 + FastAPI |
| `docs/`, `platform/docs/` | Cross-repository and platform documentation | Markdown |
| `.github/workflows/` | CI and repository automation | GitHub Actions |

The repository intentionally has two PNPM project roots at present: one at the root for the deployed Vite site, and one under `platform/` for the Next.js application. PHP/Composer and Python/pip remain independent toolchains. This avoids merging lockfiles or changing the Cloudflare build root as part of a housekeeping change.

See [docs/REPOSITORY-STRUCTURE.md](docs/REPOSITORY-STRUCTURE.md) for the architectural boundaries and safe migration rules.

## Requirements

- Node.js 22.14.0 or newer
- PNPM 12.8.1
- PHP 8.3+ and Composer for the Laravel API
- Python 3.12 for the AI service
- Docker Desktop / Docker Engine for local MySQL, Redis and ClamAV services

Use PNPM for the JavaScript projects. The root `package-lock.json` has been removed so there is one authoritative root lockfile: `pnpm-lock.yaml`.

## Common commands

Run commands from the repository root unless noted otherwise.

### Existing public website

```powershell
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm preview
```

`pnpm build` intentionally remains the Cloudflare Pages build command for the existing public website. Output directory: `dist`.

### Staging platform

```powershell
pnpm platform:install
pnpm infra:up
pnpm platform:dev
pnpm platform:build
pnpm platform:lint
pnpm platform:typecheck
```

The platform commands delegate to the isolated `platform/` workspace. To run them directly, change to `platform/` and use its local PNPM scripts.

### Laravel API

```powershell
composer install --working-dir=platform/apps/api
pnpm api:test
```

Configure `platform/apps/api/.env` before running migrations or starting the API. Keep secrets out of Git.

### Private AI service

See [apps/ai-service/README.md](apps/ai-service/README.md) for the Python virtual environment, configuration and test instructions. The service must remain private-network only.

## ADR Platform development

The staging platform is developed separately from the live Vite website.

- Active integration branch: [staging/adr-platform-foundation](https://github.com/asadcse100/lobbying-law/tree/staging/adr-platform-foundation)
- Product architecture: [platform/PRODUCT-ARCHITECTURE.md](platform/PRODUCT-ARCHITECTURE.md)
- Platform setup: [platform/README.md](platform/README.md)
- Laravel API guide: [platform/apps/api/README.md](platform/apps/api/README.md)
- File management architecture: [platform/docs/FILE-MANAGEMENT.md](platform/docs/FILE-MANAGEMENT.md)

The AI service supports public-source policy-research drafts and a bilingual public Mediation Information Assistant grounded only in published CMS content. It has no case-document access, and the public assistant remains disabled until approved. Human review remains mandatory.

## Deployment and change-control rules

1. Do not move the root public-site files or change the Cloudflare Pages root directory as part of routine platform work.
2. Keep `pnpm run build` and the `dist/` output contract unchanged until a separately planned public-site migration is approved and tested.
3. Keep the Next.js application and Laravel API under `platform/apps/` until deployment configuration, CI paths, Docker contexts, storage paths and rollback steps have all been reviewed.
4. Never expose the AI service, MySQL, Redis, ClamAV or internal API ports publicly without a separately reviewed security design.
5. Do not deploy the staging platform to production until staging UAT, security review, compliance approval, backup/restore testing and rollback rehearsal pass.

## ADR panel content note

The supplied handwritten reference contains member lists for Panels 1–3 only. Panels 4 and 5 are displayed as roster-pending placeholders rather than inventing names. One ambiguous member entry in Panels 2 and 3 is marked for confirmation.
