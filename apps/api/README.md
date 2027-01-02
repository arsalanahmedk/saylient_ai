# Saylient AI API (Phase 0–2)

FastAPI service: rule-based politeness baseline (`prototype-0.1`, ported
from the live repo `arsalanahmedk/saylient-ai`) + an LLM provider adapter
(Gemini primary, Groq fallback) that always degrades gracefully to the
rule engine. Stateless in this phase — no database, no auth; those come
from the live repo's design in a later phase.

## Endpoints

| Route | What it does |
|---|---|
| `GET /health` | Liveness + whether an LLM is configured (never the key). |
| `POST /v1/transcribe` | Call Analyzer speech-to-text. Multipart form: `audio` (short WebM/Opus or WAV clip, max 10 MB) + optional `language` (`en-US`, `ur-PK`, …). Returns `{"text", "language", "segments", "model", …}`. Runs the free Whisper small model (`Systran/faster-whisper-small` from Hugging Face) locally via faster-whisper, CPU int8 — multilingual (Urdu + English), no API key. Audio is processed in memory, never stored or logged. First request downloads ~500 MB of weights; model lazy-loads so other endpoints start instantly. Override with `WHISPER_MODEL`. |
| `POST /v1/analyze` | Rule-engine-only analysis: spec fields (`scenario`, `face_threat`, `detected_strategy`, `issues`) + engine detail. Request: `{"text": "...", "goal": "...?"}`. |
| `POST /v1/suggest` | LLM-first suggestion (`source: llm`); on any LLM failure — no key, 429, timeout, invalid JSON, blocked injection — the rule engine answers instead (`source: rule_based`, `llm_status` says why). Request field is `text` (max 4,000), `goal` a free string; replies are `{tone, text}` objects + `suggestion_id` + integer `score` (see `docs/openapi.yaml`). Auth/history/settings/feedback/export/account are planned for a later phase, not implemented. |

## Run locally

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp ../../.env.example ../../.env   # optional: set AI_PROVIDER / AI_API_KEY
uvicorn app.main:app --reload --port 8000
```

Without `AI_API_KEY` the API still runs and every suggestion is
rule-based. With a key, set `AI_PROVIDER=gemini` (Google AI Studio,
free tier) or `AI_PROVIDER=groq`. See `../../docs/LLM_CHOICE.md`.

Extension setup: in the extension Settings, set the speech-to-text
endpoint to `<backend-url>/v1/transcribe` (HTTPS in production;
`http://localhost:8000/v1/transcribe` works for local dev). No key.

```bash
curl -s localhost:8000/health
curl -s -X POST localhost:8000/v1/transcribe \
  -F audio=@clip.webm -F language=ur-PK
curl -s -X POST localhost:8000/v1/suggest \
  -H 'Content-Type: application/json' \
  -d '{"text": "The invoice #1048 is two weeks overdue. When will I be paid?", "goal": "ask for my payment"}'
```

## Tests

```bash
pip install -e .[dev]   # or: pip install pytest httpx
pytest -v
```

Tests cover the golden set (12/12 intent + strategy, ported from the
live repo's `eval/golden.json`), the LLM fallback paths (no key, 429,
invalid JSON retry, injection guardrail) and the HTTP endpoints.
