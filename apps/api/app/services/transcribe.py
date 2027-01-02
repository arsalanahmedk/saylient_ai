"""Speech-to-text for the Call Analyzer (client tab audio).

Model: ``Systran/faster-whisper-small`` — the free, open Whisper
"small" model published on Hugging Face, run locally through
faster-whisper (CTranslate2, CPU int8). Whisper was chosen over
higher-ranked English-only ASR models (Parakeet/Canary family)
because Saylient users speak Urdu as well as English, and Whisper
small is multilingual (Urdu + English included). No API key, no
per-minute billing, and the audio never leaves this backend.

Privacy: audio is processed from memory (``io.BytesIO``) and is
never written to disk or logged. Only the transcript text is
returned to the caller.

The model is lazy-loaded on the first transcription request so the
API still starts instantly (and /health, /v1/analyze, /v1/suggest
keep working) on machines where the model has not been downloaded
yet. First load downloads roughly 500 MB from Hugging Face.
"""

from __future__ import annotations

import io
import logging
import re
import threading
from dataclasses import dataclass

logger = logging.getLogger("saylient")

DEFAULT_MODEL = "Systran/faster-whisper-small"

# Extension language selector values look like "en-US" / "ur-PK";
# Whisper wants the bare ISO code ("en" / "ur").
_LANGUAGE_RE = re.compile(r"^([a-z]{2,3})(?:[-_][a-z]{2,4})?$", re.IGNORECASE)


class TranscriptionUnavailable(RuntimeError):
    """Raised when faster-whisper or the model cannot be loaded."""


@dataclass(frozen=True)
class TranscriptionResult:
    text: str
    language: str
    language_probability: float
    duration_seconds: float
    segments: tuple[dict, ...]
    model: str


_lock = threading.Lock()
_model = None
_model_name = ""
_load_error: str | None = None


def normalise_language(raw: str | None) -> str | None:
    """``en-US`` -> ``en``; anything unrecognised -> None (auto-detect)."""
    if not raw:
        return None
    match = _LANGUAGE_RE.match(raw.strip())
    return match.group(1).lower() if match else None


def model_loaded() -> bool:
    return _model is not None


def _get_model(model_name: str):
    """Lazy singleton. Raises TranscriptionUnavailable on any failure."""
    global _model, _model_name, _load_error
    if _model is not None and _model_name == model_name:
        return _model
    with _lock:
        if _model is not None and _model_name == model_name:
            return _model
        try:
            from faster_whisper import WhisperModel
        except ImportError as exc:  # pragma: no cover - env dependent
            _load_error = "faster-whisper is not installed on the backend."
            raise TranscriptionUnavailable(_load_error) from exc
        try:
            logger.info("loading speech-to-text model %s (first use)", model_name)
            _model = WhisperModel(model_name, device="cpu", compute_type="int8")
            _model_name = model_name
            _load_error = None
        except Exception as exc:  # download / load failure
            _model = None
            _load_error = f"Could not load speech-to-text model {model_name}."
            raise TranscriptionUnavailable(_load_error) from exc
        return _model


def transcribe_audio(
    data: bytes,
    *,
    language: str | None = None,
    model_name: str = DEFAULT_MODEL,
) -> TranscriptionResult:
    """Transcribe one short clip (WebM/Opus or WAV) held in memory."""
    if not data:
        raise ValueError("Empty audio upload.")
    model = _get_model(model_name)
    # Serialise inference: one clip at a time keeps CPU latency
    # predictable on small hosts; clips are ~6 s from the extension.
    with _lock:
        segments_iter, info = model.transcribe(
            io.BytesIO(data),
            language=normalise_language(language),
            beam_size=1,  # greedy: fastest, good enough for 6 s clips
            vad_filter=True,  # skip silence instead of hallucinating on it
        )
        segments = tuple(
            {
                "start": round(seg.start, 2),
                "end": round(seg.end, 2),
                "text": seg.text.strip(),
            }
            for seg in segments_iter
            if seg.text.strip()
        )
    text = " ".join(seg["text"] for seg in segments).strip()
    return TranscriptionResult(
        text=text,
        language=info.language,
        language_probability=round(float(info.language_probability), 3),
        duration_seconds=round(float(info.duration), 2),
        segments=segments,
        model=model_name,
    )
