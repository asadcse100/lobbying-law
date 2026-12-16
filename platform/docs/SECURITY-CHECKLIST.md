# Phase 3 Secure ADR Case Portal — security and release checklist

This checklist distinguishes controls implemented and covered by code/tests from production activities that still require operators, counsel or independent testing.

## Implemented in code / automated checks
- [x] No public staff registration; first administrator is provisioned through the interactive CLI.
- [x] Inactive accounts are rejected at login and protected endpoints.
- [x] MFA is required on staff and case-portal APIs.
- [x] Login, public intake and invitation endpoints are rate-limited.
- [x] Invitation tokens are delivered in a URL fragment, previewed through POST with no-store response headers, and removed from the browser URL after acceptance.
- [x] SMTP delivery failure revokes the pending invitation and membership.
- [x] Case reads/writes require an accepted, non-revoked case membership for the authenticated user.
- [x] Staff can revoke case membership; pending invitation tokens are revoked at the same time.
- [x] Revoking an appointed mediator ends the appointment and returns the case to mediator selection.
- [x] A party can record consent only for its own linked case-party account.
- [x] Registration requires each required party's latest consent to be granted.
- [x] Registration requires an institutional consent reference and clean-scanned staff-only evidence.
- [x] Mediator conflict declarations are recorded; a declared conflict revokes that case membership.
- [x] Mediator appointment requires no-conflict declaration and can be accepted or declined; a decline revokes that case membership.
- [x] Exact bilingual consent wording snapshot/version/hash is retained with the authenticated party's consent.
- [x] Hearing scheduling requires an accepted mediator appointment.
- [x] Final hearing completion/cancellation reconciles the case state without falsely marking mediation as commenced.
- [x] Formal commencement requires an accepted mediator appointment and records a timestamp.
- [x] Settled/partially settled outcomes require a clean-scanned settlement agreement and reference.
- [x] Private document uploads are allowlisted, size-limited, SHA-256 hashed and fail-closed on scanner error/infection.
- [x] Downloads check membership, visibility and scan status; download events are audited.
- [x] Case creation, consent, invitation acceptance, mediator actions, hearings, documents, registration and outcomes are audited.
- [x] CI tests MySQL 8.4 migrations, Laravel feature workflows, TypeScript, ESLint and Next.js production build.
- [x] Staff UI supports organisation register and linking organisations to case parties.

## Required before staging with real data
- [ ] Install/operate ClamAV on every API host; verify PHP access and test with a recognised test signature.
- [ ] Use an encrypted private volume or private encrypted object storage; configure ACLs, key management and retention.
- [ ] Configure production SMTP; test invitation delivery, expiry, bounce handling and token redaction.
- [ ] Configure end-to-end HTTPS, Secure cookies, exact CORS origins, Sanctum stateful domains and Cloudflare WAF.
- [ ] Obtain legal approval for bilingual consent wording, evidence standards, consent/withdrawal process and retention policy; keep electronic consent disabled until approval.
- [ ] Approve institutional consent evidence policy and independent verification responsibility.
- [ ] Finalise staff/mediator/party role matrix, organisation onboarding, recovery and support procedures.
- [ ] Monitor scanner failure, invitation events, sign-in anomalies, privileged changes and document downloads.
- [ ] Configure encrypted database/document backups and perform a restore test.

## Independent validation and production cutover
- [ ] Perform role-by-role UAT with synthetic bank, borrower, representative and mediator accounts, including cross-case access attempts.
- [ ] Penetration-test authentication, MFA, invitation replay/concurrency, IDOR, CSRF/CORS, upload/download, malware scanning and audit controls.
- [ ] Review privacy notice, retention schedule, legal consent wording, signature validity, mediation Rules and case-handling policy with counsel.
- [ ] Confirm audit-log retention, restricted access and tamper-resistance for the institution's requirements.
- [ ] Complete staging restore/rollback rehearsal and incident-response exercise.
- [ ] Receive written operational, security and legal go-live approval.

The branch is not deployed, has not been independently penetration-tested and is not production certification. The private local disk is not application-level encrypted. Keep real documents and live electronic consent disabled until production prerequisites are met.
