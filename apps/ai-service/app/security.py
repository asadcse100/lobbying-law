from __future__ import annotations

import hmac

from fastapi import Header, HTTPException, status

from app.config import settings


async def require_internal_service_token(
    authorization: str | None = Header(default=None),
) -> None:
    if not settings.internal_service_token:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Internal service authentication is not configured.",
        )

    expected = f"Bearer {settings.internal_service_token}"
    if authorization is None or not hmac.compare_digest(authorization, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized internal service request.",
            headers={"WWW-Authenticate": "Bearer"},
        )
