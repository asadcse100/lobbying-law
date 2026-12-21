from __future__ import annotations

from datetime import UTC, datetime
from urllib.parse import urlparse

from fastapi import Depends, FastAPI, HTTPException, status

from app.config import settings
from app.schemas import (
    PolicyDraftRequest,
    PolicyDraftResponse,
    PublicAssistantRequest,
    PublicAssistantResponse,
    PublicAssistantSource,
)
from app.security import require_internal_service_token
from app.services.policy_monitor import create_policy_draft
from app.services.public_mediation_assistant import create_public_mediation_answer

app = FastAPI(
    title="Lobbying and The Law — Private AI Service",
    version="0.2.0",
    docs_url=None if settings.app_env == "production" else "/docs",
    redoc_url=None,
)


def validate_public_source_domains(payload: PolicyDraftRequest) -> None:
    allowed = settings.allowed_public_source_domains

    for source in payload.sources:
        parsed = urlparse(str(source.url))
        hostname = (parsed.hostname or "").lower()

        is_allowed = any(
            hostname == domain or hostname.endswith(f".{domain}")
            for domain in allowed
        )

        if parsed.scheme != "https" or not is_allowed:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Source domain is not in the approved public-source allowlist: {hostname}",
            )


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "private-ai-service"}


@app.post(
    "/internal/v1/policy-monitor/draft",
    response_model=PolicyDraftResponse,
    dependencies=[Depends(require_internal_service_token)],
)
async def draft_policy_monitor_report(payload: PolicyDraftRequest) -> PolicyDraftResponse:
    validate_public_source_domains(payload)

    try:
        draft = await create_policy_draft(payload)
    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(error),
        ) from error
    except Exception as error:
        # Do not expose provider errors, request content or credentials to the caller.
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The policy drafting service could not complete this request.",
        ) from error

    return PolicyDraftResponse(
        draft_markdown=draft,
        sources=payload.sources,
        warnings=[
            "Internal research draft only; a human researcher and qualified legal reviewer must verify every claim.",
            "Only supplied public-source excerpts were processed. No legal advice or external communication was generated.",
        ],
        generated_at=datetime.now(UTC),
    )


@app.post(
    "/internal/v1/public/mediation-assistant",
    response_model=PublicAssistantResponse,
    dependencies=[Depends(require_internal_service_token)],
)
async def public_mediation_assistant(payload: PublicAssistantRequest) -> PublicAssistantResponse:
    if not settings.public_assistant_enabled:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The public mediation assistant is not enabled.",
        )

    try:
        answer = await create_public_mediation_answer(payload)
    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The approved AI model is not configured.",
        ) from error
    except Exception as error:
        # Never expose provider details, prompts, user messages or credentials.
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The assistant could not complete this request.",
        ) from error

    return PublicAssistantResponse(
        answer=answer,
        sources=[
            PublicAssistantSource(
                id=item.id,
                title=item.title,
                content_type=item.content_type,
                url=item.url,
            )
            for item in payload.knowledge
        ],
        disclaimer=(
            "সাধারণ প্রকাশিত তথ্যের জন্য AI-সহায়তা; এটি আইনি পরামর্শ নয়।"
            if payload.locale == "bn"
            else "AI-assisted general public information only. This is not legal advice."
        ),
    )
