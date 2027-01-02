# SaylientAI browser extension

Chrome extension, Manifest V3, TypeScript built with WXT + Vite.
Structure and the reasoning behind it: `docs/STRUCTURE.md`.
Two modes in one side panel:

- **Chat mode** — reads the conversation on the current page **only
  while the panel is open**, suggests polite replies automatically,
  and never sends or inserts anything on its own.
- **Call Analyzer mode** — during a live client call, shows a live
  transcript and a real-time "Say this" reply suggestion for each
  completed sentence. You always say the words yourself.

The panel is **locked behind a login gate**. Read the honest status
below before anything else.

## Honest status (27 Dec 2026)

- **Login gate exists; sign-in does not work yet.** No OAuth client
  IDs and no auth backend exist. `src/lib/auth-config.ts` holds
  clearly-marked empty placeholders. The login screen has one
  "Continue" entry opening the provider options; choosing an
  unconfigured method says calmly that sign-in setup is being
  completed instead of faking a login.
  Planned backend: AWS Amplify + Cognito (needs the owner's AWS
  account; nothing created or deployed). See `docs/SECURITY.md`.
- **Microphone transcription works with no key** (Chrome's built-in
  speech service). **Client tab transcription uses the Saylient
  backend's `POST /v1/transcribe` endpoint**, which runs the free
  Whisper small model (`Systran/faster-whisper-small`, Hugging Face)
  locally on the backend — multilingual (Urdu + English), no key,
  audio never stored. Set the endpoint URL in Settings
  (e.g. `https://your-saylient-backend.example/v1/transcribe`, or
  `http://localhost:8000/v1/transcribe` for local dev); without one,
  the UI says so and never fakes the client's words. The backend is
  not deployed live yet — run `apps/api` locally or deploy it first.
- Call suggestions come from a **local rule engine**
  (`src/lib/call-engine.ts`) — no backend, no network, no AI API. It is
  a baseline, not a trained model.
- The Chat mode production API origin
  `https://api.saylient.example/*` is still a placeholder.

## Login gate

- First screen shown; Chat and Call modes stay hidden and locked
  until sign-in. While locked, no page text is read or analysed and
  call listening cannot start.
- Provider buttons: **Google, LinkedIn, Microsoft, Apple,
  Facebook** — OAuth 2.0 authorization-code flow with PKCE via
  `chrome.identity.launchWebAuthFlow`, public client IDs from
  `src/lib/auth-config.ts`, code exchange on the backend (client secrets
  never live in the extension).
- **Email + password** form (sign in / create account), an **email
  verification code** step, and a **two-step authentication (TOTP)**
  step, wired to configurable backend endpoints (`/auth/login`,
  `/auth/register`, `/auth/verify-email`, `/auth/totp`,
  `/auth/oauth/exchange`, `/auth/logout`).
- Session: only a session token is stored, in
  `chrome.storage.session` (cleared when the browser closes).
  **Passwords are never stored** and the field is cleared after
  submit. Sign out lives in Settings → Account and re-locks the
  panel immediately (also stopping any live listening).
- Full design — TLS, Argon2id/bcrypt hashing, encoding vs
  encryption, public vs private keys, disposable-email rejection,
  social-verification limits, 2FA — is in
  [`docs/SECURITY.md`](docs/SECURITY.md).

## Chat mode

- Side panel via toolbar click or `Ctrl+Shift+S` (`Cmd+Shift+S` on
  Mac). Animated Chat / Call mode switch; last mode remembered
  (listening never auto-starts).
- Auto-extract in priority order: (1) your text selection, (2) the
  last messages in known chat containers, (3) visible main text.
  Capped at 2000 characters.
- Auto-analyze on open (`POST /v1/analyze` then `POST /v1/suggest`),
  auto re-analyze on new messages while open and unlocked
  (debounced, text-changed only, one round per 3 s). Editing the
  textarea is never overwritten; a "New messages detected" button
  appears instead. Pause toggle in `chrome.storage.session`.
- Tone chips polite / friendly / firm / formal; 3 reply cards with
  Copy, two-step Insert (first click arms for 5 s, second writes
  into the compose box only), Regenerate, local-only feedback.
- Redaction before sending: emails, phone numbers, card numbers,
  IBANs and Pakistani CNICs are masked in the browser; the textarea
  shows exactly what is sent.
- Honest error states (offline, 401, 429 with auto-pause, 503,
  validation, empty extraction). No mock suggestions anywhere.
- Per-site extractors: Gmail, LinkedIn, Upwork, Fiverr, WhatsApp
  Web. Generic fallback (selection → visible text): Instagram,
  Messenger, Telegram, Snapchat, TikTok, Discord, X, Slack, Teams.
  Password/payment/hidden fields are never read.

## Call Analyzer mode

Consent first: the panel tells you to inform the other party that a
live assistant is in use. Audio is never stored by SaylientAI.

### Your microphone (works now, no key)

- Web Speech API (`webkitSpeechRecognition`), continuous, with
  interim words shown live as you speak and auto-restart when
  Chrome pauses recognition.
- Language selector: English (US/UK), Urdu, Hindi, Arabic
  (Saudi/UAE), Spanish, French, German, Turkish. Default English.
- Recording indicator with pulse animation, session timer, and a
  live microphone level meter (WebAudio `AnalyserNode`).
- Permission-denied, no-microphone and unsupported-browser states
  each get a clear message.
- Honest limit: Chrome's speech service sends mic audio to Google
  to become text (it is not on-device). The transcript is then
  processed locally. Accuracy depends on your mic, noise, accent
  and connection. Chrome only.

### Client tab audio (Whisper on the Saylient backend)

- `chrome.tabCapture` + an offscreen document capture the call tab
  (Google Meet, Zoom web, WhatsApp Web), play it back so you still
  hear the call, and show a level meter.
- Turning that audio into text needs an endpoint you configure in
  Settings (HTTPS enforced; http only for localhost development).
  Contract: the extension POSTs short (~6 s) WebM/Opus clips as
  multipart form data — field `audio`, plus `language` — with an
  optional `Authorization: Bearer <key>` header, and expects JSON
  `{"text": "…"}` (or `{"transcript": "…"}`).
- With no endpoint configured, Start shows exactly that and nothing
  is captured. **No transcript is ever faked.**
- Capture stops when you press Stop, switch mode, sign out, or
  close the panel (panel-lifetime port to the service worker).

### Real-time suggestions

- Every completed sentence (yours or the client's) is PII-redacted
  and run through the local engine instantly — the suggestion is
  the priority even when transcription is imperfect.
- Scenarios: late payment, deadline pressure, scope creep, revision
  limit, low budget offer, client back after silence, rude/unhappy
  client, refund demand, boundary crossing, negotiation, thanks and
  closing — plus an honest general fallback. English and common
  Roman Urdu phrasings are recognised.
- Each suggestion shows the scenario, the Brown & Levinson (1987)
  politeness strategy, one line on why, and a large "Say this"
  reply in Professional / Friendly / Firm / Short tones, with Copy.
  Earlier suggestions stay listed below. Replies reuse only facts
  the client actually said (e.g. an amount); nothing is invented.
- Nothing is auto-sent or spoken. Ever.

## UI

Saylient identity: Glacier Blue `#9CBDE0`, Glacier-ink `#2E5A85`,
Safety Orange `#FF5F00`; no gradients, no purple. Inter Tight
headings, Inter body (system-font fallback). Dark + light mode,
animated mode switch, card entrances, live pulse, level meter,
hover states, `prefers-reduced-motion` respected, all dynamic text
rendered with `textContent` (never `innerHTML`).

## Permissions — each one justified

| Permission | Why |
|---|---|
| `sidePanel` | The UI lives in Chrome's side panel. |
| `storage` | Settings, theme, mode, session token, feedback — local only. |
| `identity` | OAuth sign-in via `launchWebAuthFlow`. |
| `tabCapture` | Capture the call tab's audio when you press Start in Call mode. |
| `offscreen` | Offscreen document receiving the tab audio stream (MV3 requirement). |
| `activeTab` | Temporary per-invocation tab access Chrome requires for tab capture. No standing site access. |

Host permissions: API origins only (localhost dev + placeholder
production origin). Optional host permissions (`https://*/*`,
localhost) are requested at runtime, per origin, only when you save
a speech-to-text endpoint. No `<all_urls>`, no `scripting`, no
`cookies`.

## Privacy summary

- **Read:** chat text only while the panel is open and unlocked;
  call audio only after you press Start.
- **Sent:** redacted chat text to the configured Chat API; mic audio
  to Chrome's speech service; client-tab clips only to your
  configured speech-to-text endpoint; auth requests only to the
  configured auth backend over HTTPS.
- **Stored:** settings, theme, mode, feedback
  (`chrome.storage.local`); session token and pause state
  (`chrome.storage.session`). No passwords, no audio, no transcript
  history, no message history.
- **Never:** auto-send, auto-insert, auto-speak, fake transcripts,
  fake logins, secret keys in the extension.

## Install (load unpacked)

1. Open `chrome://extensions`, turn on **Developer mode**.
2. **Load unpacked** → choose the build output folder
   (`apps/extension/.output/chrome-mv3/` after `npm run build`), or
   unzip the packaged zip first and choose the unzipped folder.
3. Pin SaylientAI. Open a conversation or call tab and press
   `Ctrl+Shift+S` (or click the toolbar icon).
4. The login gate appears first (it shows the extension version,
   v0.3.0). Until the auth backend and OAuth client IDs are
   configured (see `docs/SECURITY.md`), sign-in cannot complete —
   this is deliberate and honest, not a bug.
5. After sign-in (once configured): Chat mode needs the API base URL
   in Settings (default `http://localhost:8000`); Call mode
   microphone needs nothing; client tab audio needs the
   speech-to-text endpoint in Settings. Settings also live on the
   extension options page (right-click the toolbar icon →
   Options), sharing the same storage.

## Layout

```
wxt.config.ts            Manifest surface (permissions, CSP, shortcut)
src/entrypoints/         One folder per execution context
  background/            Service worker: API relay, config, tab capture
  sidepanel/             Panel UI (index.html, style.css, views/)
    views/chat.ts        Chat mode + mode switching
    views/call.ts        Call Analyzer (mic, tab audio, suggestions)
    views/login.ts       Login gate (OAuth, email, verification, TOTP)
  options/               Settings page (same storage as the panel)
  offscreen/             Tab-audio capture document (no UI)
  content.ts             Listener-only content script + Insert
src/lib/                 Pure core, no chrome APIs, unit-tested
  redact.ts              PII redactor (email/phone/card/IBAN/CNIC)
  extract.ts             Conversation extraction + site adapters
  call-engine.ts         Local call suggestion engine (11 scenarios)
  auth-config.ts         Auth placeholders — NO real IDs/secrets yet
  timing.ts              Debounce / throttle helpers
src/utils/               Typed messaging, storage keys, logger
src/assets/tokens.css    Design tokens (panel + options)
public/                  Icons and _locales, copied into the build
tests/                   Vitest suite (lib, manifest, auth UI, protocol)
tools/package.mjs        Deterministic dist/saylient-extension.zip
docs/                    SECURITY.md, STRUCTURE.md
```

## Tests and packaging

```sh
npm install                   # pinned WXT/Vite/TypeScript/Vitest
npm run typecheck             # tsc --noEmit (strict)
npm run build                 # .output/chrome-mv3 (loadable extension)
npm test                      # Vitest suite (needs the build for manifest tests)
npm run package               # build + dist/saylient-extension.zip
```

Browser behaviour that needs a real microphone, a real call tab, or
real OAuth apps cannot be verified in a headless VM and is not
claimed here; it must be checked in Chrome on a real machine.
