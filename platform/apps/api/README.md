# Laravel 13 ADR API and Secure Case Portal

## Requirements and local installation

Requirements: PHP 8.3+, Composer 2, MySQL 8.4+, required Laravel PHP extensions, Node 22 / pnpm 12 for the web app, and ClamAV `clamdscan` on any API host that accepts case documents.

From `platform/` start the database services:

```bash
docker compose up -d mysql redis
```

Then from `platform/apps/api`:

```bash
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
php artisan llca:create-admin
composer test
```

The supplied `.env.example` targets Compose MySQL at `127.0.0.1:3307`. Configure the Next.js frontend from `platform/` using `apps/web/.env.local.example`, then run `pnpm install` and `pnpm dev`.

The Compose stack contains MySQL and Redis only. It does not install ClamAV. Document uploads fail closed until the API host has a working `clamdscan` executable and daemon. Do not disable scanning to make uploads work.

## Public intake

All public submissions are rate-limited to 10 requests per minute per IP.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/public/enquiries` | General contact enquiry |
| POST | `/api/v1/public/fee-quote-requests` | Fee quotation request |
| POST | `/api/v1/public/adr-requests` | Initial ADR expression of interest |

An ADR request is only initial intake. Contact consent is separate from mediation consent. Screening, institutional consent, the required party consents and registration controls must be completed before mediation can commence.


### General enquiry payload
The public enquiry endpoint also accepts `country`, `service_category`, `preferred_language` (`en` or `bn`), `privacy_consent` (required and accepted), and `source_path`. The optional `website` honeypot must remain empty and is never stored. The response returns the enquiry reference at both `reference` and `data.reference` for frontend compatibility. The public form is for basic enquiry metadata only; do not submit privileged or confidential documents.

### Public Mediation Assistant

The public endpoint `POST /api/v1/public/ai/mediation-assistant` is rate-limited and uses a server-side Laravel-to-FastAPI bearer token. Laravel sends only published FAQ, resource, publication and announcement entries. It does not pass case tables, portal records or private documents to the public assistant. Common personal identifiers and case-reference patterns are blocked before model processing. Conversation turns are kept in browser memory only; they are not saved to the database by this feature.

The AI service is started through `docker compose up -d ai-service` from `platform/`. Configure the same `AI_INTERNAL_SERVICE_TOKEN` in the API and `INTERNAL_SERVICE_TOKEN` in the AI runtime. The feature is disabled by default; enable it only after legal/compliance approval by setting `AI_PUBLIC_ASSISTANT_ENABLED=true` in the platform Compose environment. Configure `LLM_BASE_URL`, `LLM_API_KEY` and `LLM_MODEL` in secret storage. The browser must never receive a model key.

## Identity, roles and invitations

Fortify handles sign-in, login/MFA throttling, authenticator enrolment and two-factor challenges. Sanctum provides the stateful session used by Next.js.

- `POST /api/v1/auth/login`, `POST /api/v1/auth/two-factor-challenge`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`.
- MFA endpoints: `POST /api/v1/auth/user/confirm-password`, `POST /api/v1/auth/user/two-factor-authentication`, `GET /api/v1/auth/user/two-factor-qr-code`, `GET /api/v1/auth/user/two-factor-recovery-codes`, `POST /api/v1/auth/confirmed-two-factor-authentication`.
- Invitation endpoints: `POST /api/v1/portal/invitations/preview` (token in the JSON body), `POST /api/v1/portal/invitations/accept`.
- The emailed invitation token is placed in the browser URL fragment (`#token=...`), not the query string or page path. The page reads it client-side and removes the fragment after acceptance; preview responses are no-store.
- If SMTP delivery throws an error, the invitation and pending case membership are revoked and a delivery-failure audit event is written.

There is no public staff registration. Provision the first administrator using `php artisan llca:create-admin`. Invited case users include bank representatives, finance-company representatives, borrowers, authorised representatives and mediators. Invitations use random tokens hashed at rest, expire after 72 hours and are single-use. Re-inviting a revoked member revokes unused prior tokens; token state is checked again under a database row lock during acceptance. Acceptance does not itself enable case access: the user must sign in and complete MFA.

Each portal request requires an active account, supported portal role, confirmed MFA and an accepted, non-revoked `case_members` record for that exact case. Organisation membership is stored separately and does not replace the per-case access check.

## Staff case-management API

Staff case-management requires an active account, MFA and a `super_admin`, `admin` or `case_manager` role. Intake roles retain access to intake management but do not receive formal case-management endpoints.

| Method | Endpoint | Purpose |
|---|---|---|
| GET / POST | `/api/v1/admin/organizations` | List or create organisations |
| GET / POST | `/api/v1/admin/cases` | List cases or create a draft from eligible ADR intake |
| GET | `/api/v1/admin/cases/{case}` | Case detail including parties, consents, members, mediator, hearings, documents and outcome |
| POST | `/api/v1/admin/cases/{case}/invitations` | Invite a party or mediator |
| DELETE | `/api/v1/admin/cases/{case}/members/{member}` | Revoke a member's access and any unused invitation token |
| POST | `/api/v1/admin/cases/{case}/institution-consent` | Record the institutional written-consent reference |
| POST | `/api/v1/admin/cases/{case}/register` | Register after all evidence and consent gates pass |
| POST | `/api/v1/admin/cases/{case}/mediator-appointments` | Propose a mediator after a no-conflict declaration |
| POST | `/api/v1/admin/cases/{case}/commence` | Record commencement after accepted mediator appointment |
| POST | `/api/v1/admin/cases/{case}/hearings` | Schedule after mediator acceptance |
| PATCH | `/api/v1/admin/cases/{case}/hearings/{hearing}/status` | Complete or cancel a scheduled hearing; reconcile case status after the last scheduled hearing |
| POST | `/api/v1/admin/cases/{case}/documents` | Upload a scanned private document |
| GET | `/api/v1/admin/cases/{case}/documents/{document}/download` | Authenticated staff download |
| GET | `/api/v1/admin/cases/{case}/audit` | Latest 100 audit events |
| POST | `/api/v1/admin/cases/{case}/outcome` | Record the formal outcome and close the case |

A case can be created only from an ADR intake in `awaiting_mutual_consent`; one intake can be converted once. Registration requires (1) an institution consent reference, (2) a clean-scanned staff-only institutional consent evidence file, (3) at least two consent-required parties, and (4) each required party's latest authenticated mediation consent to be `granted`. Registration does not commence mediation.

A case manager can revoke any case membership. Revoking a pending member invalidates unused invitation tokens immediately; revoking an appointed mediator ends that appointment and returns the case to mediator selection. A mediator must accept a case invitation, submit an immutable no-conflict declaration, be proposed by a case manager and accept the appointment. A declared conflict revokes that mediator's case membership. Hearing scheduling requires an accepted mediator appointment.

A `settled` or `partially_settled` outcome requires a clean-scanned settlement-agreement document and reference. Other outcomes can record `not_settled`, `withdrawn` or `other`. Outcome and status changes are audited; closed cases cannot be reopened through the current API.

## Portal API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/portal/cases` | Only the authenticated user's accepted cases |
| GET | `/api/v1/portal/cases/{case}` | Authorised case details, consent, hearings and outcome |
| POST | `/api/v1/portal/cases/{case}/consent` | The signed-in party records its own consent decision |
| POST | `/api/v1/portal/cases/{case}/conflict-declaration` | Mediator no-conflict/conflict declaration |
| POST | `/api/v1/portal/cases/{case}/appointment/accept` | Mediator accepts proposed appointment |
| POST | `/api/v1/portal/cases/{case}/appointment/decline` | Mediator declines the proposal and ends this case membership |
| POST | `/api/v1/portal/cases/{case}/documents` | Upload scanned case document |
| GET | `/api/v1/portal/cases/{case}/documents/{document}/download` | Case-member download after access checks |

Each party's consent record stores the exact bilingual wording snapshot, version, SHA-256 hash and signature metadata. Both the case manager and the signed-in party can view the recorded snapshot for evidence. A settled/partially settled case requires a clean-scanned settlement agreement stored with case-member visibility. Mediators may accept or decline a proposed appointment; declining ends the proposal and revokes that mediator's case membership.

Electronic mediation consent is deliberately disabled by default. It only becomes available when counsel-approved bilingual terms are configured and `ADR_CONSENT_TERMS_APPROVED=true` is set on the API host. Configure `ADR_CONSENT_TERMS_VERSION`, `ADR_CONSENT_TERMS_EN` and `ADR_CONSENT_TERMS_BN` with the approved text. Each consent records signer, decision, terms version/hash, timestamp, IP and user agent. The application record is not a substitute for legal approval of the process or wording.

## Client case-event notifications

Selected case workflow events generate a generic notification after the case audit transaction commits. Events include party consent being recorded, institutional consent, case registration, mediator declarations and appointment changes, hearing scheduling/status changes, mediation commencement and case outcome recording.

- Only active users with an accepted, non-revoked membership in that exact case are eligible. The user who triggered the event is excluded.
- Email requires a verified email address and the user's **Email updates** preference to be enabled in Profile & Settings.
- SMS requires the user's **SMS updates** preference, a valid phone number, and an HTTPS SMS gateway configured with `SMS_GATEWAY_URL`, `SMS_GATEWAY_TOKEN` and `SMS_GATEWAY_SENDER_ID`.
- Configure `WEB_APP_URL=https://lobbyingandlaw.com` (or the approved production host) and a real SMTP mailer. In production, notifications are suppressed if the portal URL is not HTTPS or the mailer is the `log` / `array` driver.
- Messages contain only a generic secure-portal update and the portal entry link. They do not include case references, party names, case summaries, hearing details, settlement information or documents.
- Delivery attempts are recorded in the internal audit log with the event, membership, channel and delivery status. Recipient email addresses and phone numbers are not copied into that delivery audit record.

Users can change these optional service-update preferences at any time from **Profile & Settings**. Disabling a channel prevents future case-event messages through that channel; it does not revoke portal access or alter case membership.

## AI Management

The staff Admin Panel exposes **AI Management** at `/{locale}/admin/ai`. Access requires the existing staff session, confirmed MFA and the `ai.manage` permission (assigned to `admin` and `super_admin` by migration).

Available controls:
- Model Providers: create, edit, disable, delete and test OpenAI-compatible providers. API keys use Laravel's encrypted cast and are never returned in full.
- Agents: assign an enabled provider and enable/disable the Public Mediation Assistant.
- Knowledge Base: view published FAQ, resource, publication and announcement entries. The existing CMS remains the source of truth.
- Usage & Activity: inspect token totals, execution status and latency. Prompts and generated answers are not stored.
- AI Security: view runtime gates and public-data boundaries.

Configure `AI_ALLOWED_PROVIDER_HOSTS` in this API environment before registering a provider host other than `api.openai.com`. Use exact hostnames, comma-separated. In local development, localhost, 127.0.0.1 and host.docker.internal are permitted for private model testing. The base URL must use HTTPS in non-local environments and end in `/v1`.

A provider must have a saved API key and be enabled before it can be assigned to the public assistant. The agent must also be enabled in Admin, and the FastAPI `PUBLIC_ASSISTANT_ENABLED` environment gate must be enabled separately. This two-part gate prevents a database setting alone from opening the public AI feature.

The public assistant reads only published CMS material and has no case, client-document, portal or privileged-note access. Do not place sensitive information in its prompts. Estimated monetary cost remains unavailable until verified provider rate cards are configured.

## Private documents and scanning

Documents are stored on Laravel's private `local` disk at `storage/app/private`, not the public disk or web root. There is no public document URL and no `storage:link` for case documents.

Uploads are limited to 20 MB and PDF, DOCX, XLSX, JPG or PNG. `clamdscan` runs before storage. Clean files receive a random storage name, SHA-256 hash and audit event. Infected files are rejected; scanner outages return HTTP 503 and fail closed. Downloads re-check case membership, visibility and scan status and return an attachment with `nosniff` and `private, no-store` headers.

CI mocks the scanner to test fail-closed behaviour; that does not prove ClamAV is installed or running on a production host. Before accepting documents, install and operate ClamAV on every API node, set `CLAMDSCAN_BINARY` to the executable and verify PHP can scan uploaded temporary files. Production private storage must be on an encrypted, access-restricted volume or private encrypted object storage. The local private disk is not application-level encrypted; never switch case documents to the public disk.

## Production and release gates

- `APP_ENV=production`, `APP_DEBUG=false`, strong generated `APP_KEY`, production DB credentials.
- Exact HTTPS CORS origins, Secure session cookies, correct parent cookie domain and Sanctum stateful domains.
- HTTPS end-to-end, Cloudflare WAF/rate limits, private MySQL port.
- Production SMTP and invitation delivery/bounce tests; protect tokens in logs.
- Counsel-approved bilingual consent terms and evidence policy before enabling electronic consent.
- Verified ClamAV operation and encrypted private document storage before real files.
- Managed secrets, encrypted backups and tested restore procedures.
- Role-matrix UAT, penetration testing, rollback rehearsal and written go-live approval.

This branch contains Phase 3 code, UI and automated checks; it has not been deployed to staging, independently penetration-tested or legally approved for live mediation. Do not use real case documents until all release gates pass.


## Central File Manager

Staff can open the bilingual central file inventory at `/{locale}/admin/files`. Its API is `GET /api/v1/admin/files` and `GET /api/v1/admin/files/{kind}/{id}/download`. The manager indexes case documents, client vault documents (only for authorised compliance/administration roles), public mediation application forms, submitted mediation application PDFs and CMS cover images. Search and pagination are supported.

The manager is a permission-filtered index, not a bypass around the source module. Case files still require case-document permissions, client vault access is restricted to `files.client_documents.view`, application submissions require `intake.view`, mediation form downloads require `settings.general.manage`, and CMS media requires an existing CMS permission. Staff authentication and MFA are required. Downloads are audited; unscanned or archived private files cannot be downloaded from this manager. There are deliberately no delete/archive controls in the central inventory.

Private file workflows use `ADR_DOCUMENT_DISK` (default `local`); CMS cover images remain on the public disk. Before changing to S3, install the Flysystem S3 adapter, configure the private bucket, back up the database and private files, run the existing `llca:copy-private-documents` command, verify checksums/downloads, and only then change the environment setting.
