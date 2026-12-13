# Lobbying and The Law — Technical Architecture

**Status:** Phase 1 foundation  
**Decisions:** Hybrid AI · Limited risk-based automation · English + বাংলা · Full platform in phases  
**Brand:** Keep the current company name, logo and primary domain unchanged.

## 1. Current repository baseline

Repository: asadcse100/lobbying-law  
Default branch: master  
Current frontend: React 19.1.1 + Vite 7.1.7 (JavaScript, Vite SPA build).

Findings from the initial source review:
- The current repository is a frontend-only Vite/React site; no Laravel/Python backend or CRM API was found in the inspected root files.
- The public contact form in src/App.jsx builds a mailto URL. It does not submit to a server, persist an enquiry, or create a traceable CRM lead.
- The app routes by reading window.location.pathname; hosting rewrite rules exist in .htaccess and public/_redirects.
- No established English/Bangla locale framework was identified in the inspected app entry and package files.
- Keep the existing site working. Do not replace the framework or deploy a redesign as part of the foundation commit.

## 2. Target topology

Use separate trust zones. DNS names below are proposals and must be checked before provisioning:

| Service | Proposed host | Responsibility | Exposure |
|---|---|---|---|
| Public website | lobbyingandlaw.com | Public pages, services, publications, enquiry UI | Public |
| Management console | admin.lobbyingandlaw.com | CRM, approvals, content and agent operations | Restricted; MFA |
| Client portal | portal.lobbyingandlaw.com | Authenticated client messages and documents | Restricted; client MFA |
| Business API | api.lobbyingandlaw.com | Enquiries, CRM, identity, audit, portal APIs | Public ingress with strict auth/rate limits |
| AI orchestration | private service | Specialist agents, retrieval and tool control | Private network only |
| Automation | private n8n instance | Schedules, webhooks and approved integrations | Private network only |
| Data | private PostgreSQL + object storage | Business records, audit and encrypted documents | Private network only |

## 3. Technology decisions

- **Existing frontend:** keep React 19 + Vite 7 for Phase 1; introduce a typed API client and a maintainable i18n layer. Keep the public static site on its existing compatible Cloudflare Pages/static-host setup until the actual deployment provider is confirmed. Evaluate SSR/prerendering separately after the SEO audit. Avoid an immediate framework migration.
- **Business backend:** Laravel 13 on PHP 8.3+; JSON API, request validation, queues, role/permission enforcement and audit events. Use Filament 5 for the staff administration console so CRM, approvals and operational dashboards remain in the Laravel authorization boundary.
- **Primary database:** PostgreSQL 18.x for CRM, identity, approvals, agent runs and source records. Use pgvector only for approved knowledge-base retrieval; it is not an authorization layer.
- **AI service:** Python 3.12 + FastAPI + OpenAI Agents SDK for cloud-eligible research and drafting workflows. Keep confidential-data workflows in a private model/runtime boundary. Laravel 13 also has a first-party AI SDK; we deliberately keep one central agent runtime in Python to avoid splitting orchestration and audit controls across two frameworks.
- **Workflow automation:** self-hosted n8n for scheduled jobs and deterministic integration flows. n8n does not own permissions or business truth; it calls authenticated Laravel endpoints. In production, isolate task runners (external runner mode), keep the editor behind VPN/Access or an authenticated admin route, and use TLS plus encrypted persistent storage.
- **Queue/cache:** Redis-compatible queue/cache service on the private network.
- **File storage:** private S3-compatible object storage with encryption, short-lived signed URLs, malware scanning and per-client access checks.
- **Edge/security:** Cloudflare DNS/WAF/CDN (or equivalent), TLS, rate limits and bot controls. Origin services must not be directly exposed unnecessarily.
- **Observability:** structured application logs, error monitoring, agent run traces with sensitive fields redacted, and central audit events.

## 4. Responsibility boundaries

**Laravel is the system of record.** It owns users, roles, enquiries, clients, engagements, document metadata, consent, approvals, audit events and notification state.

**Python owns AI execution only.** It receives a scoped task and minimum required context, calls only allowlisted tools, returns structured output with sources and limitations, and cannot bypass Laravel authorization.

**n8n owns orchestration only.** It schedules and routes jobs. It must not have direct unrestricted database access or broad access to client files.

**The frontend never receives provider secrets.** AI keys, database credentials and signing secrets stay server-side.

## 5. Hybrid AI data boundary

| Data class | Examples | Permitted processing |
|---|---|---|
| Public | Published laws, gazettes, public tender notices, public website content | Cloud research and AI processing allowed with source validation |
| Internal | Editorial calendar, general internal procedures | Approved cloud AI after policy checks; no client identifiers |
| Confidential | Client identity, engagement status, correspondence, proposals | Private runtime by default; redact before any approved external processing |
| Restricted | Legal strategy, privileged material, sensitive personal/financial documents, NDA-protected records | Private environment only; no public chatbot, no general web search, no broad vector indexing |

Never ingest all client files into a single shared vector index. Enforce client/matter scoping before retrieval, store source ACL metadata, and test cross-client isolation.

## 6. Agent design

Specialist agents are separate task types, not independent administrators:
1. Policy & Regulatory Monitor
2. Global Research Analyst
3. Tender & Opportunity Monitor
4. Content & SEO Drafting
5. CRM Enquiry Triage
6. Corporate Document Drafting
7. Meeting Preparation & Minutes Drafting
8. Website Health & Reputation Monitor

Every agent run must include: task ID, requester/service identity, data classification, allowed tools, source URLs, start/end time, model/runtime, output artifact, review status and audit correlation ID.

## 7. Permission model

Suggested roles: Super Admin, Director, Compliance Officer, Legal Reviewer, Research Analyst, Client Manager, Content Editor, Operations Manager and Client.

Use least privilege, mandatory authenticator-app TOTP MFA with recovery codes for the Filament staff panel, matter-level permissions for client records, and separate service identities for each agent. The password-only Sanctum staff login route is intentionally not exposed; a future API token flow must be explicitly MFA-bound. Client users can access only their own approved matter/document records.

## 8. Deployment environments

- **Local:** Docker Compose for PostgreSQL, Redis, API and agent service; frontend runs via Vite.
- **Staging:** separate database, object bucket, AI credentials and domains; synthetic data only.
- **Production:** dedicated Linux VPS/private cloud or managed equivalent; private subnet for database, n8n and AI services; encrypted off-site backups; tested restore procedure.
- **CI/CD:** GitHub Actions, dependency/security scanning, tests, staging deployment, manual production approval and rollback to last known-good release.

## 9. Non-goals and prohibited automation

Agents may monitor public information, classify, summarize, draft, remind and prepare internal reports. They may not independently give legal opinions, file tenders, contact public officials, represent the company, publish statements, send client advice, promise government outcomes, approve expenditure or move money.

Publication, external client communication, official correspondence, procurement submission, legal advice and financial actions require designated human approval. No agent may be configured to seek improper influence, confidential non-public information or preferential treatment.

## 10. Open infrastructure decisions

Before provisioning production, confirm: VPS/provider and region, DNS control, domain/subdomain availability, backup target, email provider, data residency/contractual requirements, and whether a private GPU/model server already exists. Do not put credentials in GitHub issues, docs or chat.
