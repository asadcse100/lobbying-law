# Phase 1 — Platform Foundation & First Operational Workflows

**Branch:** phase-1/platform-foundation  
**Release goal:** safely turn the existing brochure website into the entry point for a bilingual, auditable corporate platform without disrupting the live site.

## Workstream A — Baseline and safeguards
- Preserve the current React/Vite website and logo.
- Capture a production backup and record current DNS/hosting/build/deployment settings before any release.
- Add CI checks for install, build and dependency audit.
- Establish separate staging and production environments.
- Record a rollback procedure and verify a restore from backup.

**Acceptance:** current public routes and assets continue to work; staging can be deployed and rolled back without changing production.

## Workstream B — Business API and data foundation

Create a Laravel 13 API service in a separately deployable application directory or repository (final location after deployment review).

Initial domain modules:
- staff users, roles and permissions
- public enquiries and enquiry status history
- service categories and routing rules
- client/organization records (created only after staff review)
- approval requests
- agent tasks and run metadata
- audit events
- source registry for policy monitoring

Initial API contracts:
- POST /api/v1/public/enquiries — validate, rate-limit, spam-check and persist an enquiry.
- GET /api/v1/admin/enquiries — staff-only, permission-filtered listing.
- GET /api/v1/admin/enquiries/{id} — staff-only detail with audit record.
- PATCH /api/v1/admin/enquiries/{id}/status — authorized status transition, audit event required.
- POST /api/v1/admin/approvals/{id}/decision — reviewer decision with actor, timestamp and reason.
- GET /api/v1/admin/agent-runs — authorized operational activity view.

Public enquiry fields should be limited to name, work email, phone (optional), organization (optional), country (optional), service category, preferred language and a short non-sensitive summary. Display a warning not to submit privileged or sensitive documents through the public form.

## Workstream C — Bilingual website foundation
- English is default; Bangla is secondary.
- Add explicit language switcher and localized navigation, CTA, validation and form messages.
- Preserve stable language-specific URLs, preferably /en/ and /bn/ or an agreed equivalent.
- Add correct lang/hreflang metadata and localized titles/descriptions.
- Ensure the language choice does not mix English/Bangla in the same content blocks.
- Do not machine-publish translated legal/regulated content without editorial review.

**Acceptance:** all Phase 1 public pages have complete EN/BN core copy; route, metadata and language switch tests pass.

## Workstream D — CRM enquiry workflow
1. Visitor submits public enquiry.
2. Backend validates and stores it; confirmation is shown without exposing whether an email account is configured.
3. Rule-based routing assigns a service queue.
4. AI may classify the enquiry and draft a short internal summary using only the non-sensitive summary field.
5. Staff reviews classification and creates/links the client or engagement.
6. Follow-up reminders are created for the assigned owner.
7. Every access and status change is logged.

**Acceptance:** duplicate/spam controls, rate limit, consent capture, data retention rule, staff permissions and audit trail are tested.

## Workstream E — First AI capabilities
Enable only two limited workflows in Phase 1:
- **Public-source Policy Monitor (read-only):** monitors an allowlist of official public sources, stores URL/title/date/publisher, compares changes, drafts EN/BN summaries with citations, and creates an approval item. No outreach or policy conclusions are sent automatically.
- **Content Draft Assistant:** prepares blog/newsletter/LinkedIn drafts from approved public sources and internal non-confidential briefs. Drafts remain unpublished until editorial approval.

All other agents are designed and tested in staging before enablement.

## Workstream F — Approval and audit
- Staff MFA and role-based permissions.
- Approval queue for publishing, outbound messages, legal materials and official correspondence.
- Agent tools default to read-only.
- No autonomous posting, sending, filing, purchasing, payment or government-facing communication.
- Log every agent tool call and approval decision; redact secrets and personal data from general logs.

## Suggested release sequence

| Sprint | Deliverables |
|---|---|
| 1 | Audit baseline, staging, CI, API skeleton, PostgreSQL schema |
| 2 | Auth/RBAC, public enquiry endpoint, CRM list/detail/status |
| 3 | EN/BN frontend, contact form integration, email notification drafts |
| 4 | Approval centre, Policy Monitor and Content Draft workflow |
| 5 | Security, accessibility, regression, backup/restore and controlled launch |

## Definition of done
- All critical user journeys tested on desktop and mobile.
- EN/BN pages and form validation work.
- No secrets committed; dependency and vulnerability checks pass.
- Public enquiry endpoint is rate-limited and spam-protected.
- No cross-client data leakage in authorization tests.
- AI outputs include sources, timestamps and review state.
- Human approval is required for every external side effect.
- Staging sign-off and production rollback plan are documented.
