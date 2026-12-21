# Lobbying and The Law — ADR Platform

The current public Vite website remains at the repository root. The Next.js + Laravel ADR platform is isolated under `platform/`; the private public-source AI drafting service is under `apps/ai-service/`.

## Architecture
- Public website: existing React 19 + Vite 7 site, retained for the current Cloudflare Pages deployment.
- New bilingual platform: Next.js 16 App Router + TypeScript.
- API and system of record: Laravel 13 / PHP 8.3+ / Sanctum / MySQL 8.4.
- Cache and queue foundation: Redis 7.
- AI: separate Python 3.12 / FastAPI service for public-source policy research drafts only.
- Edge: Cloudflare DNS, CDN, WAF and TLS; application/data services run privately.

## Local setup
See [DEPLOYMENT.md](DEPLOYMENT.md) for Windows PowerShell setup, and [STAGING-UAT.md](STAGING-UAT.md) for live staging, document security, SMTP, backup/restore and independent review acceptance.

The API project is in `apps/api/`; the Next.js app is in `apps/web/`. The private AI service is independent and must not be exposed publicly.

## Included workflows
- Public enquiry, fee quote and ADR intake.
- Staff authentication, MFA and role-gated CRM.
- ADR case administration, consent and mediator workflows.
- Case-member invitations and access revocation.
- Private document handling with fail-closed malware scanning.
- Bilingual party/mediator portal.
- Public-source AI drafting with internal bearer authentication and a strict source-domain allowlist.

## Public enquiry contract
The root Vite contact form and Next.js forms submit to the Laravel API. The public enquiry endpoint stores contact details, service category, country, preferred language, privacy consent and source path, and returns a reference. Do not send confidential case attachments through public forms.

## Security and production
Electronic mediation consent remains disabled until counsel-approved bilingual terms are configured. Do not accept live case evidence until private encrypted storage, operational ClamAV, verified mail, correct TLS/cookie settings, role-matrix UAT, independent security testing and encrypted backup/restore tests are complete.

The AI service accepts only supplied public-source excerpts. It must not receive client identities, case documents, legal strategy or restricted data. AI output is an internal draft requiring human review. See [AI Data Access Policy](../docs/security/ai-data-access-policy.md).

Production remains unchanged until staging UAT, compliance approval, security review, restore test and rollback rehearsal pass.
