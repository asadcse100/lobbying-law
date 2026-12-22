# Lobbying & The Law — Cloudflare Pages

This guide applies only to the existing React/Vite public website at the repository root. The Next.js staging platform under platform/ is a separate application and must not be selected as the public-site build target.

## Cloudflare Pages settings

- Framework preset: Vite
- Root directory: /
- Build command: pnpm run build
- Build output directory: dist
- Node.js version: 22.14.0 or newer
- Package manager: PNPM 12.8.1

Keep the production branch already configured in the Cloudflare Pages project. Do not change it to the staging branch as part of routine platform development. Confirm the production branch in the Cloudflare dashboard before pushing a production deployment.

## Repository layout contract

Cloudflare Pages must continue to build from the repository root while the current Vite site remains deployed from this layout:

- Entry document: index.html
- Source: src/
- Public assets: public/
- Vite configuration: vite.config.js
- Build output: dist/

Do not set the Pages root directory to platform/ or apps/ai-service/. Do not move the root website files without a separately tested deployment migration.

## Build locally

From the repository root:

~~~bash
pnpm install --frozen-lockfile
pnpm run build
~~~

The root package uses pnpm-lock.yaml as its only authoritative JavaScript lockfile. The old root package-lock.json has been removed to avoid npm/PNPM lockfile conflicts.

## Deploying a public-site change

Only push the commit to the production branch that is already configured in the Cloudflare Pages project:

~~~bash
git add .
git commit -m "Update public website"
git push origin <configured-production-branch>
~~~

Do not push staging/adr-platform-foundation or chore branches to the production branch. Test changes in a Cloudflare preview deployment before production.

## Separate staging platform

The Next.js + Laravel platform has its own PNPM workspace and lockfile under platform/. Use the repository-root convenience scripts:

~~~powershell
pnpm platform:install
pnpm platform:dev
pnpm platform:build
pnpm platform:check
~~~

These commands do not change the Cloudflare public-site build target. See [the repository structure guide](docs/REPOSITORY-STRUCTURE.md) and [platform setup](platform/README.md) for details.
