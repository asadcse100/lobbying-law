# Private AI Service — Public Mediation Assistant and Policy Drafting

Python/FastAPI is a private internal service. Laravel remains the source of truth for user permissions, public content publication, workflow state and audit records.

## Included endpoints

- `GET /health`: non-sensitive health status.
- `POST /internal/v1/policy-monitor/draft`: existing public-source policy research draft. This endpoint remains unchanged.
- `POST /internal/v1/public/mediation-assistant`: general public mediation information assistant. Requires the Laravel-to-AI bearer token.

The assistant accepts only a short visitor question, a bounded conversation history and up to eight public knowledge excerpts selected by Laravel from published CMS entries. It does not query case tables, client documents, private portal records, or external URLs. Conversation messages are not persisted by this service.

## Local setup

Requirements: Python 3.12 and an approved internal service token.

Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
```

Set environment variables from this directory's `.env.example` or an approved secret manager:

- `INTERNAL_SERVICE_TOKEN`: long random secret shared only with Laravel.
- `PUBLIC_ASSISTANT_ENABLED=true`: only after the business/compliance approval gate.
- `OPENAI_API_KEY`, `OPENAI_MODEL`: existing public-source policy drafting configuration.
- Public assistant provider profiles are stored encrypted by Laravel and passed to this private runtime only for an authenticated request. Configure and test them from Admin → AI Management → Model Providers.
- `AI_ALLOWED_PROVIDER_HOSTS` in the Laravel API environment is the server-side hostname allowlist. Private vLLM endpoints must be reachable through a private network or authenticated HTTPS reverse proxy.

The FastAPI runtime does not store provider credentials. Never expose port 8100 to the public internet.

Start and test:

```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8100
pytest
```

## Data and safety boundary

- The public assistant uses only published FAQ, resource, publication and announcement entries supplied by Laravel.
- Laravel blocks common personal identifiers and case-specific reference patterns before forwarding a visitor message.
- Do not enter personal, confidential, financial, privileged or case-specific information into the public assistant.
- No file upload, case lookup, account lookup, public browsing, email, messaging, publishing or other external side effect is registered.
- The assistant provides general information, not legal advice or a determination about a person's matter.
- Fees, deadlines, eligibility and legal consequences must not be invented; unknown items are referred to LLCA staff.
- The AI service does not persist conversations. Avoid logging prompts, excerpts, provider payloads or credentials.
- The existing policy-monitor endpoint continues to accept supplied public-source excerpts only and still requires human review.
