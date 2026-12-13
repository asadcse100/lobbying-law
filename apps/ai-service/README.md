# Private AI Service — Phase 1

Python/FastAPI service for read-only public-source policy research drafts. It is not a public chatbot and has no client-file access.

## Requirements

- Python 3.12
- An approved internal service token
- An OpenAI API key and approved model name for cloud-public-source drafting

## Local setup

~~~bash
python -m venv .venv
~~~

Windows PowerShell:

~~~powershell
.\\.venv\\Scripts\\Activate.ps1
~~~

Linux/macOS:

~~~bash
source .venv/bin/activate
~~~

Install:

~~~bash
pip install -e ".[dev]"
~~~

Set environment variables using the local environment file or approved secret manager:

- INTERNAL_SERVICE_TOKEN: long random secret shared only with the authenticated Laravel/n8n service.
- OPENAI_API_KEY: server-side secret; never place it in the public website.
- OPENAI_MODEL: explicitly approved model deployment/name.
- ALLOWED_PUBLIC_SOURCE_DOMAINS: comma-separated official public domains.

Start locally:

~~~bash
uvicorn app.main:app --host 127.0.0.1 --port 8100
~~~

Run tests:

~~~bash
pytest
~~~

## Endpoint

- GET /health — non-sensitive health status.
- POST /internal/v1/policy-monitor/draft — authenticated internal drafting endpoint.

The endpoint accepts only title, publisher, publication/retrieval dates, exact HTTPS source URL and a public-source excerpt. It does not fetch URLs. Source collection must happen in a separate allowlisted read-only collector. The endpoint checks the hostname against ALLOWED_PUBLIC_SOURCE_DOMAINS.

## Security boundary

- Keep this service on a private network; never expose port 8100 publicly.
- Use a high-entropy internal token from a secret manager.
- Do not send client names, client matters, legal strategies, privileged messages, financial data or uploaded client documents.
- No tools are registered with the Agent; it cannot browse, message, publish, submit tenders or perform any external side effect.
- Generated output is a draft with sources and mandatory human-review warnings.
- The Laravel application remains the source of truth for user permissions, task state, approvals and audit events.
- Keep provider traces and application logs free of raw personal/sensitive information.
