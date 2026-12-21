# AI Data Access, Automation and Human Approval Policy

**Applies to:** website assistant, internal agents, automation workflows, staff tools and integrations.

## Data classifications

### Public
Information already lawfully published to the public, such as official gazettes, legislation, procurement notices and public website pages. Agents may monitor and summarize it, but must keep the original source URL, publication/effective date and retrieval time.

### Internal
Non-client operating information. Use only for approved internal workflows. Do not expose it through the public assistant.

### Confidential
Client identities, engagement information, draft proposals, client communications and non-public commercial information. Store and process privately by default. Use only the minimum necessary fields.

### Restricted
Privileged legal communications, legal strategy, sensitive personal information, financial records, NDA-protected documents and high-risk matter documents. Private runtime only; no public chatbot, no general-purpose cloud AI, no broad vector indexing.

## Hybrid processing rule
- Cloud AI: public-source research and generic drafts that contain no confidential or restricted data.
- Private AI: client/matter data and internal retrieval where confidential context is necessary.
- If classification is uncertain, treat the content as Restricted and stop external processing pending Compliance Officer review.
- Redaction must happen before content leaves the private boundary; do not rely on a model to self-redact after receiving the original material.



## Public Mediation Assistant
- The public assistant is limited to general mediation information from published FAQ, resource, publication and announcement CMS entries selected by Laravel.
- It is not connected to case, client, bank, borrower, mediator-workspace or private-document data.
- It must not provide case-specific legal advice, settlement recommendations, legal conclusions or predictions, or make operational decisions.
- Visitors are warned not to enter names, contact details, loan/account numbers, case references, confidential dispute facts or documents.
- Laravel rejects common email, telephone, long-number, identity-document and case-reference patterns before the request reaches the AI provider. This is a best-effort filter, not a guarantee; the public assistant must not be promoted as a secure channel for submitting case information.
- Messages and conversation history are not written to the application database by this feature. Operational logs must not contain raw prompts, excerpts, credentials or provider payloads.
- The feature remains disabled until the approved provider, privacy notice, published knowledge material and legal/compliance release gate are confirmed.

## AI Management control plane
- AI provider profiles are managed only through the authenticated staff Admin Panel and require the `ai.manage` permission plus confirmed MFA.
- Provider API keys are encrypted at rest by Laravel and are never returned in full by provider read APIs. Provider hostnames must be allowlisted by server configuration; arbitrary user-controlled URLs are prohibited.
- Agent enablement is an application-level switch. The FastAPI runtime has a separate environment gate; both must be enabled before the public assistant can execute.
- Activity records contain model/provider identifiers, status, latency, token counts, locale, a correlation ID and a keyed hash of the IP address. Do not store raw prompts, completions, uploaded content or provider request bodies in these records.
- Knowledge source administration reuses the existing CMS. Only published FAQ, resource, publication and announcement records are visible to the public assistant. Do not upload client files or restricted matter documents to this public knowledge area.
- Monetary cost is not displayed until provider-specific rates have been verified and configured; token totals alone must not be presented as a monetary estimate.

## Agent permissions
- Default: read-only, allowlisted sources and tools.
- Public-source monitor: GET/read access only to approved public domains; no login credentials or government portal submission.
- CRM triage: only the minimal public enquiry fields; cannot view client documents or legal matter notes.
- Content agent: reads approved source registry and approved briefs; can create drafts but cannot publish.
- Document agent: templates and non-sensitive metadata by default; matter-specific documents require an authorized reviewer and private runtime.
- Meeting agent: only meetings where recording/transcription consent has been recorded.
- Website monitor: read-only checks and alert creation.

## Human approval required
- Publishing or changing public website content.
- Sending email, WhatsApp, client messages or external proposals.
- Legal opinions, legal advice, pleadings or court-related submissions.
- Government correspondence, official representations or meetings on behalf of a client.
- Procurement/tender submissions, bid changes or attestations.
- Changes to client permissions or disclosure of client identity.
- Payments, purchases, refunds and financial approvals.

## Never permitted
- Improper influence, bribery, facilitation payments or buying access to public officials.
- Promising or claiming guaranteed government decisions, licenses, contracts, loans or case outcomes.
- Using leaked, stolen or improperly obtained non-public information.
- Autonomous contact with public officials or tender authorities.
- Autonomous legal advice or final legal conclusions.

## Audit requirements
Every workflow records requester/service identity, task ID, data class, authorized sources, tools, inputs/outputs references, timestamps, model/runtime, approval actor and decision, errors and correlation ID. Do not log raw sensitive documents, API keys, passwords or full personal data.

## Retention and access
Define retention periods by record category and applicable law/contract. Apply least privilege, MFA, periodic access review, encrypted storage, encrypted backups and tested restoration. Deletion and legal hold must be handled through an approved records policy, not by an AI agent.
