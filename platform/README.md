# Lobbying and The Law — ADR Platform

Staging-first rebuild foundation for Lobbying and The Law (Bangladesh) Company Limited.

## Why this is separate
The existing root React/Vite site is preserved. This platform lives under /platform so the current Cloudflare Pages build and production site are not changed while the replacement is prepared and tested.

## Architecture
- Next.js 16 App Router + TypeScript public website
- Laravel 13 API (PHP 8.3+)
- MySQL 8.4 LTS and Redis
- Separate public website, staff CRM and secure case portal
- EN/BN route structure
- Private case-document storage in a later, gated portal phase

## Local run
1. Start MySQL and Redis with docker compose.
2. Install the web workspace with pnpm and run @ll/web.
3. Install the Laravel API with Composer, generate APP_KEY, then run migrations.
4. Point NEXT_PUBLIC_API_URL at the Laravel /api/v1 endpoint.

The starter archive delivered with this project contains the full initial source tree and local setup files.

## Initial public endpoints
- GET /api/v1/health
- POST /api/v1/public/inquiries
- POST /api/v1/public/fee-quotes
- POST /api/v1/public/adr-applications

Public forms accept basic contact and matter-intake metadata only. They do not accept confidential case attachments.

## Regulatory communication
The official Bangladesh Bank BRPD-2 Circular Letter No. 19 dated 29 November 2026 lists Lobbying and the Law (Bangladesh) Company Limited (RJSC C-79496/09) among five mediation institutions for ADR relating to defaulted loans of banks and finance companies. The listing is not a Bangladesh Bank endorsement, is subject to applicable conditions, and does not guarantee settlement or recovery.

Official circular: https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf

## Security gate before real case data
Do not enable portal/case-document routes until MFA, organisation and case-membership authorization, server-side permission checks, private encrypted storage, malware scanning, signed download links, audit logging, tested backups and a security review are complete.

Production remains unchanged until staging UAT, content approval, restore test, security review and rollback rehearsal pass.
