# Phase 1 — Current Implementation Status

**Branch:** phase-1/platform-foundation  
**Production:** unchanged; no Cloudflare deployment, DNS modification or production data migration has been performed.

## Implemented in the development branch

### Public website
- Preserved the current React 19 + Vite 7 application.
- Added a persistent English/Bangla locale provider.
- Added a language switcher to the primary navigation.
- Localized the primary navigation, homepage hero and core public enquiry form into English and Bangla.
- Replaced the original mailto-only contact submit handler with a JSON request to VITE_API_BASE_URL/api/v1/public/enquiries.
- Added service category, organization, country, preferred-language and privacy consent fields.
- Added honeypot, submit loading and failure/success states.
- Added a root .env.example for local API endpoint configuration.

**Localization note:** the language infrastructure and primary conversion journey are implemented, but the long-form About, LLCA, LL-CURE, Lobbying and Gallery content still requires professional Bangla translation and editorial review before claiming every page is fully bilingual.

### Laravel 13 API and CRM
- Laravel 13 application scaffold with Sanctum and Filament 5.
- PostgreSQL schema for users, enquiries, audit events, status histories and Sanctum tokens.
- Public enquiry creation endpoint with validation, consent version, duplicate suppression, IP/email/message HMAC hashes and IP throttling.
- Staff CRM list, detail, assignment and status endpoints.
- Filament enquiry inbox with explicit CRM viewing roles, editable priority/status/assignment and audit history.
- Role-based CRM read restrictions: Content Editor and Research Analyst cannot view client enquiries; Director, Compliance, Legal Review, Client Management and Operations roles have the access defined in the role matrix.
- Interactive first-administrator command; no default credentials are seeded.
- Mandatory TOTP MFA with recovery codes for Filament staff panel.
- Password-only staff API token login route deliberately removed so it cannot bypass the Admin panel MFA boundary.
- Automated Laravel Feature Tests.

### Private AI service
- Separate FastAPI service with internal bearer-token authentication.
- Read-only public-source policy brief drafting flow using OpenAI Agents SDK.
- HTTPS/domain allowlist validation for supplied sources.
- The service does not fetch URLs itself and has no browser, publishing, messaging, tender-submission or government-contact tools.
- Bilingual (English + Bangla) report drafting instructions and mandatory human-review warning.
- Automated Python tests and Dockerfile running as a non-root user.

### CI
- Frontend Quality workflow.
- Laravel API Quality workflow.
- Private AI Service Quality workflow.

## Validation status

The most recent confirmed green runs at the point this status file was prepared:
- Frontend build: GitHub Actions run #170 passed after the current CRM and locale changes.
- Laravel API tests: run #60 passed after the CRM role restrictions and no-password-only-login security checks.
- Private AI service tests: run #3 passed.
- Local PostgreSQL/Redis Compose services were added with loopback-only port bindings.

Subsequent commits after those run IDs may trigger another validation cycle. Check the latest workflow run for the current branch before merging.

## Not yet provisioned or deployed

- No VPS or production/staging server has been purchased or configured.
- No Cloudflare Pages environment variables have been changed.
- No API DNS record has been created.
- No production PostgreSQL instance or private object store exists yet.
- No SMTP provider is configured.
- No live enquiry has been routed to the new CRM.
- No client portal, full service-page Bangla translation, meeting/calendar integration, Tender collector or global news collector is enabled.
- The Policy Monitor only has its safe drafting endpoint foundation; source collectors and scheduled workflows still need implementation.

## Required before any staging deployment

1. Choose the VPS provider and region after reviewing data residency, client contracts, cross-border transfer and backup location.
2. Provision an isolated staging server and private PostgreSQL/Redis services.
3. Configure staging-only domain and API origin.
4. Create the first administrator through the interactive command, then configure and verify TOTP MFA.
5. Verify backup encryption and restore.
6. Run end-to-end tests using synthetic enquiries only.
7. Configure mail notification with a verified sender.
8. Obtain authorized management sign-off before any production DNS or Cloudflare change.

## Production release gate

Do not merge this branch into master or deploy it to Cloudflare/production until:
- latest CI workflows all pass;
- staging end-to-end form → API → PostgreSQL → CRM workflow passes;
- TOTP MFA and recovery codes are verified;
- security review finds no cross-client or staff-role access bypass;
- backup/restore succeeds;
- business owner/legal/compliance sign-off is recorded.
