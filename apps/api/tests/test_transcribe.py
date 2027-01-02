"""POST /v1/transcribe contract tests (model mocked; the real
faster-whisper run is verified manually, not in CI, because it
downloads ~500 MB of weights)."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app
from app.services import transcribe as transcribe_service
from app.services.transcribe import TranscriptionResult, normalise_language

client = TestClient(app, raise_server_exceptions=False)


def test_normalise_language() -> None:
    assert normalise_language("en-US") == "en"
    assert normalise_language("ur-PK") == "ur"
    assert normalise_language("ur") == "ur"
    assert normalise_language("") is None
    assert normalise_language(None) is None
    assert normalise_language("not a language!") is None


def test_transcribe_returns_text_field_extension_reads(monkeypatch) -> None:
    def fake(data, *, language=None, model_name=""):
        assert data  # bytes reached the service
        assert language == "ur-PK"
        return TranscriptionResult(
            text="Assalam o alaikum, payment kab milegi?",
            language="ur",
            language_probability=0.98,
            duration_seconds=6.0,
            segments=({"start": 0.0, "end": 6.0, "text": "Assalam o alaikum"},),
            model=model_name,
        )

    monkeypatch.setattr(transcribe_service, "transcribe_audio", fake)
    response = client.post(
        "/v1/transcribe",
        files={"audio": ("clip.webm", b"fake-webm-bytes", "audio/webm")},
        data={"language": "ur-PK"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["text"] == "Assalam o alaikum, payment kab milegi?"
    assert body["language"] == "ur"
    assert body["model"] == "Systran/faster-whisper-small"


def test_transcribe_empty_upload_rejected() -> None:
    response = client.post(
        "/v1/transcribe",
        files={"audio": ("clip.webm", b"", "audio/webm")},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_transcribe_model_unavailable_is_honest_503(monkeypatch) -> None:
    def boom(data, *, language=None, model_name=""):
        raise transcribe_service.TranscriptionUnavailable(
            "faster-whisper is not installed on the backend."
        )

    monkeypatch.setattr(transcribe_service, "transcribe_audio", boom)
    response = client.post(
        "/v1/transcribe",
        files={"audio": ("clip.webm", b"fake", "audio/webm")},
    )
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "STT_UNAVAILABLE"
