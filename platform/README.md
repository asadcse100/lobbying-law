# Lobbying and The Law — ADR Digital Platform

The existing root-level React/Vite website is retained unchanged. The new Laravel API + Next.js platform is isolated under this directory and developed on a feature branch.

## Stack
- Web: Next.js 16 App Router + TypeScript
- API: Laravel 13 / PHP >= 8.3
- Database: MySQL 8
- Edge: Cloudflare DNS, CDN, WAF and TLS
- Runtime: dedicated Linux deployment with a private app/database network
- Documents: private S3-compatible object storage

## Local development
Prerequisites: Node.js 22 LTS, pnpm 12, PHP 8.3+, Composer 2 and MySQL 8.

```bash
cd platform
pnpm install
pnpm dev
```

Web app: http://localhost:3000. Laravel bootstrap instructions: apps/api/README.md.

## Status
- [x] Product architecture, public sitemap and compliance boundaries documented.
- [x] Bilingual Next.js public-site foundation.
- [x] Initial ADR and Bank Recovery ADR pages.
- [ ] Laravel API bootstrap, migrations and public submission endpoints.
- [ ] Admin CRM and CMS.
- [ ] Secure bank/party/mediator case portal, MFA and audit.
- [ ] Security and acceptance testing; staging deployment.

Do not attach this branch to production. Keep the current website live until staging acceptance and a separate cutover approval.
