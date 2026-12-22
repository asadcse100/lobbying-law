# Repository Structure and Runtime Boundaries

**Status:** Safe baseline for the staging platform. This document describes the current checked-in layout; it is not a proposal to move deployed application files immediately.

## Current layout

~~~text
lobbying-law/
├── .github/
│   └── workflows/              # GitHub Actions
├── apps/
│   └── ai-service/             # Private Python 3.12 / FastAPI runtime
├── docs/                       # Repository-wide architecture and operations
├── platform/
│   ├── apps/
│   │   ├── api/                # Laravel 13 API and system of record
│   │   └── web/                # Next.js 16 staging frontend
│   ├── docs/                   # Platform-specific security and operations docs
│   ├── docker-compose.yml      # Local MySQL, Redis, ClamAV and AI service
│   ├── package.json            # Platform command entry point
│   ├── pnpm-workspace.yaml
│   └── pnpm-lock.yaml          # Platform-only JavaScript dependency graph
├── public/                     # Assets for the existing Vite public website
├── src/                        # Existing Vite public website source
├── index.html                  # Existing Vite entry document
├── vite.config.js
├── package.json                # Root public-site scripts and toolchain
├── pnpm-workspace.yaml
├── pnpm-lock.yaml              # Root public-site dependency graph
├── README.md
└── README-CLOUDFLARE.md
~~~

## Responsibility by component

| Component | Owns | Does not own |
| --- | --- | --- |
| Root Vite site | Current public marketing website and its dist/ build | Platform authentication, case records or private uploads |
| Next.js app | Public/staff platform user interface | Direct database access or secret storage |
| Laravel API | Authentication, authorization, intake, case workflow, audit records and database access | Browser UI or direct public access to AI provider credentials |
| FastAPI service | Bounded internal AI tasks called by Laravel | User permissions, case database, file vault, external publishing or independent public access |
| Docker Compose | Local development dependencies | Production deployment or persistent production data |

## Package-manager policy

The repository currently contains two distinct JavaScript projects and therefore two PNPM workspace roots.

1. Root project: root package.json, pnpm-workspace.yaml and pnpm-lock.yaml. It builds the Vite site.
2. Platform project: platform/package.json, platform/pnpm-workspace.yaml and platform/pnpm-lock.yaml. It builds the Next.js app.

Both pin PNPM 12.8.1. Do not use npm for these projects, and do not recreate package-lock.json. The root package exposes convenience scripts to call the platform workspace without merging its dependency graph.

Laravel dependencies are managed by Composer in platform/apps/api/. Python dependencies are managed by the AI service's Python project configuration in apps/ai-service/. Neither belongs in a PNPM workspace.

## Build and test commands

Run from the repository root:

| Command | Purpose |
| --- | --- |
| pnpm install --frozen-lockfile | Install the current public-site dependencies |
| pnpm build | Build the existing Vite public site to root dist/ |
| pnpm platform:install | Install the isolated Next.js workspace |
| pnpm platform:dev | Run the Next.js platform locally |
| pnpm platform:build | Build the Next.js platform |
| pnpm platform:check | Run platform lint and TypeScript checks |
| pnpm api:test | Run Laravel tests through Composer |
| pnpm infra:up | Start local MySQL, Redis, ClamAV and AI dependencies |

See the root [README](../README.md), [platform guide](../platform/README.md) and [AI service guide](../apps/ai-service/README.md) for environment setup.

## Deployment boundaries

### Current public website

The root folder is the Cloudflare Pages build root. The existing deployment expects:

- Build command: pnpm run build
- Output directory: dist
- Vite entry: root index.html
- Source and assets: root src/ and public/

Do not rename, move or nest these files in a routine refactor. Do not change the root build output or the Cloudflare Pages root directory while the existing public website remains deployed from this layout.

### Staging platform

The Next.js and Laravel applications stay under platform/apps/. Compose paths and the AI image build context currently depend on this location. Any move must update and test all compose contexts, CI path filters, local scripts, environment templates, deployment docs, storage paths and rollback instructions together.

The AI service stays at apps/ai-service/ until the Docker context and service deployment configuration are deliberately migrated.

## Future migration path (separate change)

A later clean-up may converge application folders under a common apps/ directory, for example:

~~~text
apps/
├── public-site/       # Vite site after Cloudflare root-directory migration
├── web/               # Next.js
├── api/               # Laravel
└── ai-service/        # FastAPI
infra/
├── docker/
└── deployment/
docs/
~~~

This is a target only, not the current repository layout. It must not be implemented as a blind file move.

Before that migration:

1. Create a Cloudflare Pages preview project or another production-equivalent staging target using the proposed public-site root directory.
2. Update Vite root/public paths, redirects, Apache rules, assets, build output, deployment workflows and any hard-coded filesystem paths.
3. Run the Vite build, Next.js build, Laravel test suite, AI tests and deployment smoke tests from clean installs.
4. Verify direct URL refreshes, static assets, forms, uploads, API connectivity and private service isolation.
5. Rehearse rollback to the current root layout before changing the production Pages configuration.

## Change-control rules

- Keep production and staging changes separate.
- Keep secrets, uploaded client documents, generated runtime files, database dumps and environment files out of Git.
- Keep the AI service private and disabled for public use until business, legal and security approvals are recorded.
- Avoid broad Laravel namespace or folder moves while authorization and audit work is still being implemented.
- Every structural migration should be isolated in its own branch and pull request, with deployment and rollback notes.
