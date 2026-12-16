from __future__ import annotations

from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.config import settings
from app.main import app


client = TestClient(app)


def valid_payload() -> dict:
    return {
        "topic": "Public procurement regulation update",
        "jurisdiction": "Bangladesh",
        "requested_language": ["en", "bn"],
        "sources": [
            {
                "title": "Public notice",
                "publisher": "Example Government",
                "url": "https://bppa.gov.bd/notices/example",
                "published_at": None,
                "retrieved_at": datetime.now(UTC).isoformat(),
                "excerpt": "This public notice describes an update to a procurement-related procedure and its publication date.",
            }
        ],
    }


def test_health_endpoint_is_public() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_policy_endpoint_rejects_missing_authentication() -> None:
    previous = settings.internal_service_token
    settings.internal_service_token = "unit-test-token"
    try:
        response = client.post(
            "/internal/v1/policy-monitor/draft",
            json=valid_payload(),
        )
        assert response.status_code == 401
    finally:
        settings.internal_service_token = previous


def test_policy_endpoint_rejects_unapproved_source_domain() -> None:
    previous_token = settings.internal_service_token
    previous_domains = settings.allowed_public_source_domains
    settings.internal_service_token = "unit-test-token"
    settings.allowed_public_source_domains = ("bppa.gov.bd",)

    payload = valid_payload()
    payload["sources"][0]["url"] = "https://example.com/fake-notice"

    try:
        response = client.post(
            "/internal/v1/policy-monitor/draft",
            headers={"Authorization": "Bearer unit-test-token"},
            json=payload,
        )
        assert response.status_code == 422
    finally:
        settings.internal_service_token = previous_token
        settings.allowed_public_source_domains = previous_domains


def test_policy_endpoint_requires_public_https_source() -> None:
    previous_token = settings.internal_service_token
    previous_domains = settings.allowed_public_source_domains
    settings.internal_service_token = "unit-test-token"
    settings.allowed_public_source_domains = ("bppa.gov.bd",)

    payload = valid_payload()
    payload["sources"][0]["url"] = "http://bppa.gov.bd/notices/example"

    try:
        response = client.post(
            "/internal/v1/policy-monitor/draft",
            headers={"Authorization": "Bearer unit-test-token"},
            json=payload,
        )
        assert response.status_code == 422
    finally:
        settings.internal_service_token = previous_token
        settings.allowed_public_source_domains = previous_domains
