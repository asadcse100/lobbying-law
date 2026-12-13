from __future__ import annotations

from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, StringConstraints


ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=240)]
ExcerptText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=30, max_length=3500)]


class PolicySourceInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: ShortText
    publisher: ShortText
    url: HttpUrl
    published_at: datetime | None = None
    retrieved_at: datetime
    excerpt: ExcerptText


class PolicyDraftRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    topic: ShortText
    jurisdiction: ShortText
    sources: Annotated[list[PolicySourceInput], Field(min_length=1, max_length=12)]
    requested_language: Annotated[list[str], Field(min_length=1, max_length=2)] = ["en", "bn"]


class PolicyDraftResponse(BaseModel):
    status: str = "draft_pending_review"
    draft_markdown: str
    sources: list[PolicySourceInput]
    warnings: list[str]
    generated_at: datetime
