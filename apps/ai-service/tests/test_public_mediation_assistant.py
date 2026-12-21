from __future__ import annotations

from fastapi.testclient import TestClient

from app.config import settings
from app.main import app


client = TestClient(app)


def valid_payload() -> dict:
    return {
        "message": "How does the mediation process generally work?",
        "locale": "en",
        "provider": {
            "base_url": "https://api.openai.com/v1",
            "api_key": "test-provider-key",
            "model": "test-model",
        },
        "history": [],
        "knowledge": [
            {
                "id": "S1",
                "title": "Mediation overview",
                "content_type": "resource",
                "url": "/en/resources",
                "excerpt": "The published resource explains the general mediation process and the need for written consent.",
            }
        ],
    }


def test_public_assistant_requires_internal_authentication() -> None:
    previous = settings.internal_service_token
    settings.internal_service_token = "unit-test-token"
    try:
        response = client.post(
            "/internal/v1/public/mediation-assistant",
            json=valid_payload(),
        )
        assert response.status_code == 401
    finally:
        settings.internal_service_token = previous


def test_public_assistant_is_disabled_by_default() -> None:
    previous_token = settings.internal_service_token
    previous_enabled = settings.public_assistant_enabled
    settings.internal_service_token = "unit-test-token"
    settings.public_assistant_enabled = False
    try:
        response = client.post(
            "/internal/v1/public/mediation-assistant",
            headers={"Authorization": "Bearer unit-test-token"},
            json=valid_payload(),
        )
        assert response.status_code == 503
    finally:
        settings.internal_service_token = previous_token
        settings.public_assistant_enabled = previous_enabled


def test_public_assistant_returns_answer_and_only_supplied_sources(monkeypatch) -> None:
    previous_token = settings.internal_service_token
    previous_enabled = settings.public_assistant_enabled
    settings.internal_service_token = "unit-test-token"
    settings.public_assistant_enabled = True

    async def fake_answer(_payload):
        return "Mediation is a voluntary process. [S1]", {
            "prompt_tokens": 10,
            "completion_tokens": 8,
            "total_tokens": 18,
        }

    monkeypatch.setattr("app.main.create_public_mediation_answer", fake_answer)
    try:
        response = client.post(
            "/internal/v1/public/mediation-assistant",
            headers={"Authorization": "Bearer unit-test-token"},
            json=valid_payload(),
        )
        assert response.status_code == 200
        body = response.json()
        assert body["answer"] == "Mediation is a voluntary process. [S1]"
        assert body["provider_model"] == "test-model"
        assert body["usage"]["total_tokens"] == 18
        assert body["sources"] == [
            {
                "id": "S1",
                "title": "Mediation overview",
                "content_type": "resource",
                "url": "/en/resources",
            }
        ]
        assert body["disclaimer"]
    finally:
        settings.internal_service_token = previous_token
        settings.public_assistant_enabled = previous_enabled


def test_public_assistant_rejects_untrusted_extra_fields() -> None:
    payload = valid_payload()
    payload["case_id"] = 123
    previous_token = settings.internal_service_token
    settings.internal_service_token = "unit-test-token"
    try:
        response = client.post(
            "/internal/v1/public/mediation-assistant",
            headers={"Authorization": "Bearer unit-test-token"},
            json=payload,
        )
        assert response.status_code == 422
    finally:
        settings.internal_service_token = previous_token


def test_provider_test_endpoint_requires_internal_authentication() -> None:
    previous = settings.internal_service_token
    settings.internal_service_token = "unit-test-token"
    try:
        response = client.post(
            "/internal/v1/provider/test",
            json={"provider": valid_payload()["provider"]},
        )
        assert response.status_code == 401
    finally:
        settings.internal_service_token = previous


def test_provider_test_endpoint_uses_mocked_provider(monkeypatch) -> None:
    previous = settings.internal_service_token
    settings.internal_service_token = "unit-test-token"

    async def fake_test(_provider):
        return {"ok": True, "selected_model_available": True, "model_count": 1}

    monkeypatch.setattr("app.main.test_provider_connection", fake_test)
    try:
        response = client.post(
            "/internal/v1/provider/test",
            headers={"Authorization": "Bearer unit-test-token"},
            json={"provider": valid_payload()["provider"]},
        )
        assert response.status_code == 200
        assert response.json()["selected_model_available"] is True
    finally:
        settings.internal_service_token = previous
