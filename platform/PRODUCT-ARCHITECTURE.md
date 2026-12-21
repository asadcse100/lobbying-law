# Product Architecture — Lobbying and The Law

## Product goal
One institutional platform with three permission-separated parts:
1. A bilingual public website.
2. LLCA / Bank Recovery ADR intake, administration and CRM.
3. A secure case portal for financial institutions, parties, authorised representatives, mediators and case staff.

LL-CURE and lawful public-affairs services remain separate programmes. They must not be confused with the ADR procedure.

## Verified regulatory positioning
Bangladesh Bank BRPD-2 Circular Letter No. 19, dated 29 November 2026, lists Lobbying and the Law (Bangladesh) Company Limited (RJSC C-79496/09; 1 September 2009) among five intermediary institutions enlisted for ADR for defaulted loans of banks and finance companies. The circular describes a three-year term unless suspended or removed, renewal application at least 90 days before expiry, and annual reporting in the prescribed format.

Official circular: https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf

Approved public wording: “Listed by Bangladesh Bank as an ADR intermediary institution under BRPD-2 Circular Letter No. 19 dated 29 November 2026.” Do not describe LLCA as a Bangladesh Bank department, exclusive provider, regulator or court. Do not imply endorsement, guarantee recovery or guarantee settlement. Do not use Bangladesh Bank's logo.

The circular requires compliance with applicable Bangladesh Bank directions and mutual written consent of the disputing parties and the enlisted intermediary institution. A one-sided enquiry is not a commenced mediation. Review the full BRPD-2 Circular No. 04 (20 August 2026), all later directions and the approved LLCA Rules with the legal/compliance lead before hard-coding eligibility, timelines, panel criteria, fees or legal outcomes.

## Reference-site direction
- BIAC: separate Arbitration and Mediation areas, rules, process, model clauses, panels, fees, facilities, payment and resources.
- SIMC: prominent Apply for Mediation, Model Clauses, Protocols, Mediators and current Insights.
- Charter HCP: its currently accessible homepage presents corporate-finance advisory, due diligence, transaction preparation and an evidence-led five-step client journey, not an ADR-centred service. Borrow journey clarity, not its finance positioning.
- Existing Lobbying and The Law: retain the company identity, LLCA / LL-CURE / Lobbying programme structure and verified assets; make ADR actionable rather than only descriptive.

Do not copy competitor copy, logos, rules, fees or visual assets.

## Public sitemap
- Home
- ADR Centre (LLCA): overview, Bank Recovery ADR, process, Rules and model clauses, verified mediator panels, fees and quote request, apply/file a case, secure portal
- LL-CURE
- Lobbying
- Resources: legal framework/circulars, Rules/forms, downloads, insights/news/events, FAQ
- About: vision/mission/values, board/team, verified partners, gallery
- Contact; BN/EN switch; search

## Home page structure
1. Institutional header, BN/EN switch, primary Apply for ADR action.
2. Hero: neutral, confidential mediation for banks, finance companies, businesses and parties in Bangladesh.
3. Verified regulatory trust strip with official circular link.
4. Three programme cards: LLCA, LL-CURE, Lobbying.
5. Bank Recovery ADR journey.
6. Neutrality, confidentiality, conflict-of-interest and mutual-consent principles.
7. Verified mediator/panel preview; hide unconfirmed rosters.
8. Rules, model clause, fees/quote request and forms.
9. Approved insights and notices.
10. Separate calls to action for parties and institutional clients.
11. Footer with privacy, terms, disclaimer and verified contacts.

## Bank Recovery ADR workflow
1. Initial enquiry / expression of interest.
2. Eligibility, document and conflict screening.
3. Required mutual written consent from disputing parties and intermediary institution.
4. Formal case registration with a unique reference and strict access scopes.
5. Mediator eligibility check, conflict disclosure and appointment acceptance.
6. Secure document exchange, notices and session scheduling.
7. Mediation; store administrative milestones separately from confidential mediator notes.
8. Record settlement, partial settlement, non-settlement, withdrawal or another approved closure status.
9. Restricted outcome documents, reporting and retention/disposal under approved policy.

No fixed timeline or legal consequence is promised until approved Rules and applicable directions have been reviewed.

## Roles and access boundaries
- Public visitor: public content and submission forms.
- Applicant / borrower / representative: own submission and authorised case records only.
- Bank organisation administrator: own organisation's submissions and matters only.
- Bank case officer: specifically assigned cases only.
- LLCA intake officer: triage and missing-information requests.
- Case manager: assigned case administration, notices and sessions.
- Mediator: appointed cases and mediator workspace only.
- Panel administrator: verified roster, qualifications, declarations and availability.
- Compliance officer: conflict checks, complaints, reporting and audit.
- Content editor: public content only; no case files.
- System administrator: technical configuration; privileged access time-bound, logged and reviewed.

Enforce organisation and case scope in the API. Deny access by default.

## Core data domains
Organisations, users, memberships, roles/permissions, enquiries, fee quotes, ADR requests, cases, parties, written consents, mediator profiles, panels, qualifications, declarations, conflict checks, appointments, documents and versions, access grants, download audits, sessions, notices, attendance, case events, settlements/closures, content pages, translations, Rules, model clauses, circulars, FAQs, reports, security events and append-only audit records.

Use UUIDs or non-sequential public references for case-facing identifiers. Never expose database IDs, borrower names or loan account numbers in public URLs.

## Security and confidentiality
- TLS; private database network; no public MySQL access.
- Private object storage and short-lived authorised download links.
- Encryption at rest for database volumes, backups and documents; keys outside source control.
- MFA for portal and privileged accounts; rate limits, session revocation and login anomaly alerts.
- Malware scan and file-type/size validation before files become available.
- Per-case ACLs, versioning and download audit.
- Separate mediator-confidential notes from administrative case records.
- Encrypted backups, restore drills and incident response.
- No borrower/case documents in public AI APIs. Hybrid AI uses private processing by default; external providers receive only approved, minimised/redacted data after compliance review and required consent. The public Mediation Assistant is limited to published CMS material and must not accept personal or case-specific information.
- AI may assist with approved extraction, translation, redaction suggestions and search. It must not decide eligibility, autonomously appoint mediators, give final legal determinations, negotiate, decide settlements or close cases.
- Limited automation: acknowledgements, reminders, completeness checks, malware scanning, scheduling assistance and approved reports. Humans control case acceptance, consent, appointments and outcome recording.

## AI assistant scope
- The first public AI feature is a bilingual Mediation Information Assistant for general website questions.
- Laravel selects only published FAQ, resource, publication and announcement entries; the AI runtime cannot query cases, client records, private documents or portal data.
- The private FastAPI service supports an OpenAI-compatible endpoint so an approved cloud model or private vLLM endpoint can be configured without changing the Laravel or Next.js application.
- The public assistant is disabled by default, does not persist conversations, and must not accept personal or case-specific information.
- Later intake, case-management and mediator assistants require separate role-scoped access, private processing, audit records and human approvals before implementation.

## Technical architecture
- Next.js 16 App Router + TypeScript.
- Laravel 13, PHP >= 8.3, versioned JSON API under /api/v1.
- MySQL 8; Redis-compatible queue/cache recommended.
- Laravel Sanctum for browser/API sessions; implement and test MFA for portal accounts.
- Laravel Policies with explicit organisation and case scopes.
- Private S3-compatible object storage.
- Cloudflare DNS/CDN/WAF/TLS in front of dedicated Linux app runtime; MySQL on a private network.
- CI, staging, centralised logs, error monitoring, encrypted backups and tested restore.

Laravel 13 requires PHP 8.3+: https://laravel.com/php/docs/deployment
Next.js App Router: https://nextjs.org/docs/app
Cloudflare's current recommendation for new Next.js Worker deployments is vinext (currently beta); OpenNext supports many Next.js features. Test the complete portal feature set before selecting an adapter. Until then, use a Node.js runtime behind Cloudflare:
https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/
https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/

## Delivery gates
### Phase 1 — Public launch and API foundation
Bilingual website; ADR, Bank Recovery ADR, LL-CURE, Lobbying, About, Resources, Contact; public enquiry/fee quote/ADR request API; admin auth, CMS and enquiry CRM. Forms must persist to MySQL and return a reference, not merely open a mail client. Gate: compliance approval of copy, fees, names and public claims.

### Phase 2 — ADR operations
Bank/party onboarding, triage, document checklist, mutual consent, conflict checks, mediator appointment, case workflow, sessions, notices, fees and dashboards. Gate: process sign-off, access-control tests, security tests and UAT with sample data.

### Phase 3 — Secure portal
MFA, secure document exchange, session tracking, notices, outcome documents and audit; separate bank/party/mediator workspaces. Gate: independent penetration test, backup restore drill, incident exercise and written production approval.

## Explicitly excluded until approved
Unverified mediator names, incomplete panel rosters, copied fees, public disclosure of case/bank/borrower/loan/settlement data, guaranteed outcomes, implied Bangladesh Bank endorsement, automatic mediator appointment or AI decision-making.
