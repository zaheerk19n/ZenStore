from io import BytesIO

from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import app


client = TestClient(app)

settings = get_settings()
API_KEY = settings.ai_service_api_key


def test_analyze_text_file():
    content = b"""
    Invoice
    Invoice Number: INV-1001
    Bill To: ZenStore Customer
    Quantity: 2
    Subtotal: 1000
    Tax: 180
    Total Amount: 1180
    Due Date: 2026-10-10
    """

    response = client.post(
        "/api/v1/analyze",
        headers={
            "X-API-Key": API_KEY,
        },
        files={
            "file": (
                "test-invoice.txt",
                BytesIO(content),
                "text/plain",
            ),
        },
        data={
            "fileName": "test-invoice.txt",
            "mimeType": "text/plain",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["category"] == "Invoice"
    assert "keywords" in data
    assert len(data["keywords"]) <= 20


def test_analyze_invalid_api_key():
    response = client.post(
        "/api/v1/analyze",
        headers={
            "X-API-Key": "wrong-key",
        },
        files={
            "file": (
                "test.txt",
                BytesIO(b"Invoice document"),
                "text/plain",
            ),
        },
        data={
            "fileName": "test.txt",
            "mimeType": "text/plain",
        },
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid API key"


def test_analyze_unsupported_file():
    response = client.post(
        "/api/v1/analyze",
        headers={
            "X-API-Key": API_KEY,
        },
        files={
            "file": (
                "test.exe",
                BytesIO(b"fake executable"),
                "application/octet-stream",
            ),
        },
        data={
            "fileName": "test.exe",
            "mimeType": "application/octet-stream",
        },
    )

    assert response.status_code == 400


def test_analyze_empty_text_file():
    response = client.post(
        "/api/v1/analyze",
        headers={
            "X-API-Key": API_KEY,
        },
        files={
            "file": (
                "empty.txt",
                BytesIO(b""),
                "text/plain",
            ),
        },
        data={
            "fileName": "empty.txt",
            "mimeType": "text/plain",
        },
    )

    assert response.status_code == 400