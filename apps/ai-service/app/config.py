from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass
class Settings:
    internal_service_token: str
    openai_api_key: str
    openai_model: str
    allowed_public_source_domains: tuple[str, ...]
    app_env: str
    public_assistant_enabled: bool
    llm_base_url: str
    llm_api_key: str
    llm_model: str

    @classmethod
    def from_environment(cls) -> "Settings":
        domains = tuple(
            item.strip().lower().lstrip(".")
            for item in os.getenv(
                "ALLOWED_PUBLIC_SOURCE_DOMAINS",
                "gov.bd,bppa.gov.bd,legislation.gov.uk,europa.eu,ec.europa.eu,gov.uk",
            ).split(",")
            if item.strip()
        )

        return cls(
            internal_service_token=os.getenv("INTERNAL_SERVICE_TOKEN", ""),
            openai_api_key=os.getenv("OPENAI_API_KEY", ""),
            openai_model=os.getenv("OPENAI_MODEL", ""),
            allowed_public_source_domains=domains,
            app_env=os.getenv("APP_ENV", "local"),
            public_assistant_enabled=os.getenv("PUBLIC_ASSISTANT_ENABLED", "false").lower()
            in {"1", "true", "yes", "on"},
            llm_base_url=os.getenv("LLM_BASE_URL", "https://api.openai.com/v1").rstrip("/"),
            llm_api_key=os.getenv("LLM_API_KEY") or os.getenv("OPENAI_API_KEY", ""),
            llm_model=os.getenv("LLM_MODEL") or os.getenv("OPENAI_MODEL", ""),
        )


settings = Settings.from_environment()
