from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    internal_service_token: str
    openai_api_key: str
    openai_model: str
    allowed_public_source_domains: tuple[str, ...]
    app_env: str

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
        )


settings = Settings.from_environment()
