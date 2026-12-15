# Product architecture

## Positioning
A structured, confidential route for banks, finance companies and borrowers to explore resolution of eligible loan-recovery disputes through mediation.

## Brand architecture
- Lobbying and The Law — parent company and institutional credibility.
- LLCA — ADR center and bank-recovery mediation service.
- LL-CURE — company turnover research / business recovery and restructuring ecosystem.
- Lobbying — lawful public-affairs, regulatory facilitation and policy intelligence.

## Public information architecture
- /[locale] — home
- /[locale]/adr/bank-recovery — bank / finance-company / borrower paths, scope, process and FAQs
- /[locale]/adr/apply — initial matter enquiry
- /[locale]/adr/fees — fee quote request
- /[locale]/adr/panels — approved mediator profiles only
- /[locale]/ll-cure and /[locale]/lobbying
- /[locale]/resources — circulars, rules, model clauses and downloads
- /[locale]/insights, /[locale]/news, /[locale]/about, /[locale]/team, /[locale]/contact
- /[locale]/portal/login — secure portal entry

## Case journey
1. Initial enquiry and basic matter information.
2. Preliminary completeness / suitability review.
3. Required mutual written consent / agreement of the disputing parties and mediation institution.
4. Neutral appointment under the applicable process.
5. Mediation sessions.
6. Mutually agreed settlement documentation or recorded closure.

The applicable Bangladesh Bank directions, institutional rules and written agreement govern each matter. The process description on the website must not replace those documents.

## Public data boundary
Collect only organisation / party name, contact person, business email, phone, applicant category, broad dispute type, approximate claim band, optional counterparty name, a short non-sensitive summary and consent. Do not collect NID numbers, bank account numbers, detailed loan statements, credentials, signed agreements or evidentiary attachments in public forms.

## Staff CRM
Inquiry and quote pipeline; application review; case creation; parties and organisations; mediator roster; conflict checks; assignments; hearings; workflow events; notices; resource library; bilingual CMS; user and permission administration; reporting and audit trail.

## Secure case portal
MFA-protected access; organisation-scoped accounts; case membership; restricted timeline; private document upload/download; malware scanning; hearing calendar; procedural notices; signed settlement and order access when permitted.

## Security baseline
- Sanctum cookie-based first-party authentication, CSRF protection, HttpOnly/Secure/SameSite cookies and explicit stateful-domain allowlists.
- MFA for staff and portal parties; step-up authentication for sensitive exports and role changes.
- Every case query scoped by verified organisation membership / party access.
- Documents in private object storage, never public assets; allowlisted file types, size limits, malware scanning, encryption at rest and short-lived signed links.
- TLS, rate limits, login throttling, secret management, append-only audit events and access alerts.
- MySQL and Redis private-network only; encrypted backups and restore tests.

## Deployment
Cloudflare DNS/CDN/WAF in front of Next.js public and portal apps. Laravel API on a hardened PHP 8.3+ service. MySQL 8.4 and Redis 7 on a private network. Private object storage for evidence. Select hosting region only after reviewing institutional contracts and applicable data-residency requirements.

## Gates
P1 public site and intake; P2 staff CRM and case workflow; P3 MFA portal, private documents, hearing tracker and security testing. Do not cut over production until stakeholder UAT, security review, backup restore and rollback rehearsal pass.
