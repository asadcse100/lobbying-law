# Lobbying and The Law — ADR Platform

Staging-first rebuild foundation for Lobbying and The Law (Bangladesh) Company Limited.

## Why this is separate
The existing root React/Vite site is preserved. The replacement is prepared under /platform so the current production deployment is not changed before staging acceptance.

## Target architecture
- Next.js 16 App Router + TypeScript, bilingual public site
- Laravel 13 API (PHP 8.3+)
- MySQL 8.4 LTS and Redis
- Separate public website, staff CRM and secure case portal
- Cloudflare DNS / CDN / WAF in front of controlled application services

## Companion source archive
The full initial source tree and local setup files are supplied as the companion ZIP in this project handoff. This Git branch currently contains the architecture, research and workspace / package manifests; it is not yet the complete source-code mirror.

## Local run
See [DEPLOYMENT.md](DEPLOYMENT.md) for Windows PowerShell requirements, Docker setup, Laravel / Next.js commands and staging release gates.

## Initial public endpoints
- GET /api/v1/health
- POST /api/v1/public/inquiries
- POST /api/v1/public/fee-quotes
- POST /api/v1/public/adr-applications

Public forms accept basic contact and matter-intake metadata only. They do not accept confidential case attachments.

## Regulatory communication
Bangladesh Bank's BRPD-2 Circular Letter No. 19 dated 29 November 2026 lists Lobbying and the Law (Bangladesh) Company Limited (RJSC C-79496/09) among five mediation institutions for ADR relating to defaulted loans of banks and finance companies. This is a regulatory listing, not Bangladesh Bank endorsement, a case-specific mandate or an outcome guarantee; the circular's conditions and directions apply.

Official circular: https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf

## Security gate before real case data
Do not enable portal or case-document routes until MFA, organisation and case-membership authorization, server-side permissions, private encrypted storage, malware scanning, signed download links, audit logging, tested backups and a security review are complete.

Production remains unchanged until staging UAT, content approval, restore test, security review and rollback rehearsal pass.
