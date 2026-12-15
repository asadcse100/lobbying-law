# Security and release checklist

## Identity and sessions
- [ ] No public staff registration endpoint.
- [ ] Provision first admin only through `php artisan llca:create-admin`.
- [ ] Inactive staff cannot log in or continue using an existing session.
- [ ] MFA is enrolled, confirmed and required on every admin API.
- [ ] Enforce strong unique passwords, login throttling and secure reset workflow.
- [ ] Production cookies are Secure, HttpOnly, SameSite=Lax/Strict as validated, and scoped to the required application domains.
- [ ] CORS has exact HTTPS origins only; credentialed wildcard origins are prohibited.

## Authorization and case confidentiality
- [ ] Staff roles are mapped to least-privilege permissions and tested.
- [ ] Every formal case belongs to an organisation and parties are linked explicitly.
- [ ] Every portal read/write checks case membership on the server.
- [ ] Never trust case IDs, organisation IDs or role claims supplied by the browser.
- [ ] Separate staff, bank, borrower, representative and mediator access scopes.
- [ ] Conflict checks and declarations are recorded before a mediator appointment.
- [ ] Required mutual written consent is verified and retained before mediation is commenced.

## Documents and audit
- [ ] Documents are stored outside the public web root in private encrypted object storage.
- [ ] MIME/type allowlist, size limits, malware scanning and quarantine are enabled.
- [ ] Downloads use short-lived signed links after case-level authorization.
- [ ] Document access, downloads, changes, exports and status transitions are audited.
- [ ] Audit records are append-only for ordinary admins and retained according to policy.
- [ ] Logs redact credentials, tokens, full bank information and confidential document contents.

## Infrastructure and operations
- [ ] TLS is enforced end-to-end; API/database ports are not publicly exposed.
- [ ] Secrets are injected from a secret manager, not committed to Git.
- [ ] Database and object storage backups are encrypted and restore-tested.
- [ ] Queue failures, login anomalies and privileged changes alert an operator.
- [ ] Dependency, container and source scans are clean or documented.
- [ ] Penetration test / independent security review has been completed.

## Production cutover
- [ ] Client-approved public copy, regulatory references and institutional marks.
- [ ] Data protection notice, retention schedule and consent copy approved by counsel.
- [ ] Staff acceptance tests and role-matrix signoff completed.
- [ ] Staging restore drill and rollback rehearsal passed.
- [ ] Named operational owner, incident process and support contact are ready.
- [ ] Written go-live approval received.

The current branch delivers a protected public-intake and initial staff-intake workflow. It does not yet deliver a complete formal case portal or private evidence exchange. Keep those capabilities disabled until all relevant checks above are complete.
