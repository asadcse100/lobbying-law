from __future__ import annotations

from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, StringConstraints


ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=240)]
ExcerptText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=30, max_length=3500)]
AssistantText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1200)]
KnowledgeText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2200)]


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


class PublicAssistantHistoryItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Literal["user", "assistant"]
    content: AssistantText


class PublicAssistantKnowledgeSource(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=12)]
    title: ShortText
    content_type: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)]
    url: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]
    excerpt: KnowledgeText


class PublicAssistantRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: AssistantText
    locale: Literal["en", "bn"]
    history: list[PublicAssistantHistoryItem] = Field(default_factory=list, max_length=6)
    knowledge: list[PublicAssistantKnowledgeSource] = Field(default_factory=list, max_length=8)


class PublicAssistantSource(BaseModel):
    id: str
    title: str
    content_type: str
    url: str


class PublicAssistantResponse(BaseModel):
    status: str = "answer_ready"
    answer: str
    sources: list[PublicAssistantSource]
    disclaimer: str
