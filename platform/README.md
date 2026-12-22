# Lobbying and The Law — ADR Platform

The current public Vite website remains at the repository root. The Next.js + Laravel ADR platform is isolated under `platform/`; the private Python/FastAPI AI service remains under the repository-level `apps/ai-service/`.

## Architecture

- Public website: existing React 19 + Vite 7 site, retained for the current Cloudflare Pages deployment.
- Bilingual platform: Next.js 16 App Router + TypeScript.
- API and system of record: Laravel 13 / PHP 8.3+ / Sanctum / MySQL 8.4.
- Cache and queue foundation: Redis 7.
- Private AI: Python 3.12 / FastAPI. It retains the public-source policy-monitor drafting endpoint and adds a bilingual public Mediation Information Assistant.
- AI provider: OpenAI-compatible API endpoint, configurable for an approved cloud model or a private vLLM deployment.
- Edge: Cloudflare DNS, CDN, WAF and TLS; application/data services run privately.

## Workspace boundaries

There are two intentionally separate PNPM project roots:

- Repository root: existing Vite public website and its `pnpm-lock.yaml`.
- `platform/`: Next.js application and its own `pnpm-lock.yaml`.

The root `package.json` provides convenience scripts for the platform workspace, but it does not merge the two dependency graphs. Laravel uses Composer, and the AI service uses Python tooling. Do not move the project folders or merge the lockfiles without a separate migration and CI/deployment review.

## Public Mediation Assistant

The floating bilingual assistant is part of the Next.js public site. Laravel selects only published `faq`, `resource`, `publication` and `announcement` CMS entries, screens the visitor message for common personal identifiers/case references, and sends a bounded request to the private AI service. It does not query cases, client records, portal documents or private notes. Conversation messages are held in browser memory only and are not persisted by the AI service.

The assistant is disabled by default. Before enabling it, obtain legal/compliance approval, create a long random shared service token, configure and test an allowlisted model provider in Admin → AI Management, and review the published CMS knowledge entries. Provider API keys are encrypted by Laravel and returned only over the private service request. See `docs/security/ai-data-access-policy.md`, [the AI service guide](../apps/ai-service/README.md) and the Admin AI Management section in `apps/api/README.md`.

## Local setup

Requirements: Node.js 22.14.0+, PNPM 12.8.1, PHP 8.3+, Composer, Python 3.12 and Docker Desktop / Docker Engine.

Run these commands from the repository root:

```powershell
pnpm platform:install
pnpm infra:up
pnpm platform:dev
```

The platform convenience commands delegate to this directory's independent PNPM workspace. The equivalent direct commands from `platform/` are:

```powershell
pnpm install --frozen-lockfile
docker compose up -d mysql redis clamav ai-service
pnpm dev
```

For a production-like frontend check, run from the repository root:

```powershell
pnpm platform:build
pnpm platform:lint
pnpm platform:typecheck
```

Configure the Laravel API in `platform/apps/api/.env`. Set the same `AI_INTERNAL_SERVICE_TOKEN` in the API and AI service environments, and set `AI_SERVICE_URL=http://127.0.0.1:8100` for a Laravel process running on the host. If Laravel also runs in Docker, use the private compose service name `http://ai-service:8100` on the shared internal network.

Laravel commands can be run from the repository root, for example:

```powershell
composer install --working-dir=platform/apps/api
pnpm api:test
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for Windows PowerShell setup and [STAGING-UAT.md](STAGING-UAT.md) for staging verification.

## Production safeguards

- Keep the AI service private; its host port is bound to loopback in local Compose.
- Keep cloud and private model credentials server-side in secret storage. Never put them in Next.js public environment variables.
- Do not send case documents, client identities, privileged communications, legal strategy, financial records or restricted matter data to a public AI provider.
- Do not enable the public assistant until approved knowledge, privacy notice, provider terms, retention settings and business/compliance approval are confirmed.
- AI drafts and answers are not legal advice. Case acceptance, mutual consent, conflict screening, mediator appointment and case outcomes remain human-controlled.
- Production remains unchanged until staging UAT, compliance approval, security review, restore test and rollback rehearsal pass.
