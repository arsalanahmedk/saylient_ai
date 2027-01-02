# SaylientAI Extension — Security Design

Status as of 29 December 2026. This document separates what is
**implemented in the extension today** from what is **designed for the
backend and not yet built**. Nothing here overclaims: where a
protection depends on a backend that does not exist yet, it says so.

## Current state, honestly

- The extension now has a **login gate**: Chat mode and Call mode are
  locked until sign-in, and no page text is read or analysed while
  locked.
- **No real OAuth client IDs and no auth backend exist yet.**
  `src/lib/auth-config.ts` contains clearly-marked empty placeholders.
  Until they are filled in, every provider button and the
  email/password form show a calm "sign-in setup is being completed" state.
  There is no fake login and no bypass.
- The planned backend is **AWS Amplify + Amazon Cognito** (owner's
  preference, free tier). It needs the owner's AWS account and has
  **not** been created or deployed.

## Message sender validation

- Runtime messages broadcast to every extension context, so the
  service worker **sender-checks privileged requests** (Chat API
  relay, config read/write, tab-capture start/stop): they are only
  accepted from the extension's own pages (side panel, options),
  never from a content script running in a web page. The typed
  protocol lives in `src/utils/messaging.ts` and is unit-tested.

## Transport security (TLS everywhere)

- All production network calls must be **HTTPS only**. The extension
  enforces this in code for the auth backend and for the
  user-configured speech-to-text endpoint: plain `http://` is
  rejected except for `localhost` / `127.0.0.1` during development,
  which is clearly separated from production configuration.
- The Chat mode API base URL still defaults to
  `http://localhost:8000` for local development, and the manifest
  host permissions list localhost plus the placeholder production
  origin `https://api.saylient.example/*`, which must be replaced
  with the real HTTPS API origin before release.
- Optional host permissions (`https://*/*`, localhost) are requested
  **at runtime, per origin**, only when the user saves a
  speech-to-text endpoint. Nothing is granted silently.

## Passwords and hashing

- The extension **never stores passwords**. The password field is
  cleared immediately after submit; nothing is written to
  `chrome.storage` except a session token (below).
- Backend requirement (not yet built): passwords must be hashed with
  **Argon2id** (preferred) or **bcrypt** with a per-user salt and
  current cost parameters. Plaintext or reversibly-encrypted
  passwords are never acceptable. Amazon Cognito, if used, handles
  password storage internally with its own salted hashing; the
  application never sees stored hashes.
- Session and refresh tokens must be **hashed at rest on the
  backend** (e.g. SHA-256 of a high-entropy token) so a database
  leak does not leak usable tokens. Tokens must be revocable and
  expire; refresh tokens rotate on use.

## Encoding is not encryption

- Base64url and similar encodings are used only as a **transport
  format** (for example PKCE challenges, OAuth state values, JWT
  segments). Encoding provides **no confidentiality** and is never
  presented as a security control.
- Sensitive data is protected by **encryption in transit** (TLS, see
  above) and, on the backend, **encryption at rest** (managed
  database/KMS encryption, e.g. AWS KMS-backed storage). Anything
  that must be secret is either hashed (passwords, tokens) or
  encrypted with managed keys — never merely encoded.

## API keys: public vs private

- A **publishable/public key** may live in the extension
  (`publishableKey` in `src/lib/auth-config.ts`), but anyone who unpacks
  the extension can read it. It must therefore be **scoped to public
  operations only and rate-limited** on the backend, and it must
  grant no privileged access.
- **Private/secret keys** (OAuth client secrets, LLM provider keys,
  speech-to-text provider secrets, database credentials) live **only**
  in backend environment variables or a secret manager (e.g. AWS
  Secrets Manager / Amplify environment variables). They must
  **never** be placed in the extension, in this repository, or in
  GitHub.
- OAuth authorization-code exchange happens **on the backend** for
  exactly this reason: the extension sends the code (with PKCE), the
  backend adds the client secret server-side.
- The repository `.gitignore` covers `.env`, `.env.*` (except
  `.env.example`), `*.pem`, `*.key`, `*.p12`, `credentials*.json`,
  `service-account*.json` and `*secret*.json`.
- The extension folder was scanned for secret-looking strings
  (private-key blocks, common API-key prefixes, `client_secret`,
  bearer tokens, password literals) as part of this change; the
  result is reported with the build. The only key-shaped fields in
  the code are empty placeholders and the user-entered
  speech-to-text key, which is stored only in the user's own
  `chrome.storage.local` and sent only to the endpoint the user
  configured.

## Sign-in methods

### Social / OAuth providers

Google, LinkedIn, Microsoft, Apple and Facebook buttons start an
OAuth 2.0 authorization-code flow with PKCE via
`chrome.identity.launchWebAuthFlow`, using **public** client IDs from
`src/lib/auth-config.ts`. State is generated per attempt and verified on
return. Until a provider's client ID and the backend are configured,
choosing it shows a calm "isn't set up yet" message.

What providers actually verify — and the limits:

- Providers return an identity token / profile and, depending on the
  provider and scopes, an email address with a **verified flag**
  (e.g. Google's `email_verified`, Microsoft's claims, Facebook's
  email field which is not always present or verified, Apple's
  private-relay addresses, LinkedIn's email endpoint). The backend
  must check the verified flag where provided and must not treat an
  unverified provider email as proof of ownership.
- **"Fake account" detection is limited by provider APIs.** A social
  login proves control of that provider account at sign-in time; it
  does not prove the account is genuine, old, or belongs to a real
  distinct person. Providers do not expose reliable fake-account
  signals to third-party apps. SaylientAI therefore does not claim
  to detect fake social accounts; abuse control must come from
  rate limits, email verification, and backend monitoring.

### Email + password, verification, two-step authentication

- Email/password sign-up and sign-in are wired to backend endpoints
  (`/auth/register`, `/auth/login`); with no backend configured the
  UI says so and stores nothing.
- **Email verification**: after registration (or when the backend
  reports `email_not_verified`), the panel shows a 6-digit code
  entry step (`/auth/verify-email`). Codes must be single-use,
  short-lived, and rate-limited on the backend.
- **Two-step authentication (2FA)**: TOTP authenticator-app codes
  are the primary design (`/auth/totp` challenge step after
  password). Email OTP is the fallback for users without an
  authenticator. TOTP secrets are stored only on the backend,
  encrypted at rest; the extension only ever submits the 6-digit
  code.
- **Disposable/temporary email rejection** (backend design, not yet
  built): before account creation the backend checks the email
  domain against a maintained disposable-domain list and verifies
  the domain has valid MX records. Rejection returns a
  `disposable_email` code, which the extension already renders as a
  clear message asking for a permanent address. This reduces
  throwaway sign-ups; it cannot eliminate them, and it is not
  presented as doing so.

## Session handling in the extension

- Only a **session token** (plus display email/provider) is stored,
  in `chrome.storage.session`, which is cleared when the browser
  closes. Passwords are never stored.
- **Sign out** (Settings → Account) calls the backend logout endpoint
  when configured, clears the stored session, and immediately
  re-locks the panel. Locking also stops any live call listening and
  disconnects the chat content-script port, so a locked panel reads
  nothing and listens to nothing.
- While locked, Chat mode does not extract or analyse page text and
  Call mode cannot start. The gate is a client-side lock; real
  authorization is enforced by the backend on every API call once it
  exists.

## Call Analyzer privacy

- Microphone transcription uses Chrome's built-in speech service:
  voice audio is sent to Google to become text. SaylientAI stores no
  audio, and suggestions are generated **locally** by a rule engine
  in the panel — no transcript leaves the device for suggestions.
- Client tab audio is captured only after an explicit Start press,
  only when a speech-to-text endpoint is configured, and stops when
  the panel closes or the mode switches. Short clips go only to the
  endpoint the user configured (HTTPS enforced). There is no fake
  transcript when no endpoint exists.
- The intended endpoint is the Saylient backend's `POST /v1/transcribe`,
  which runs the free Whisper small model
  (`Systran/faster-whisper-small`, Hugging Face) locally on the
  backend — no third-party speech provider, no API key, Urdu +
  English. The backend processes audio in memory and never stores
  or logs it; only transcript text is returned.
- The panel shows a consent note: tell the other party a live
  assistant is in use. Recording/consent law varies by jurisdiction;
  the user is responsible for complying with it.
- Transcript text is PII-redacted (email, phone, card, IBAN, CNIC)
  before analysis, and rendered with `textContent` only.

## Permissions and why each exists

| Permission | Why |
|---|---|
| `sidePanel` | The UI lives in Chrome's side panel. |
| `storage` | Settings, theme, session token, feedback — local only. |
| `identity` | OAuth sign-in via `launchWebAuthFlow`. |
| `tabCapture` | Capture the call tab's audio when the user presses Start in Call mode. |
| `offscreen` | Offscreen document that receives the tab audio stream (MV3 requirement). |
| `activeTab` | Temporary, per-invocation access to the current tab; required by Chrome for tab capture. No standing access to any site. |

No `<all_urls>`, no `scripting`, no `cookies`, no `tabs` history
access. Content scripts remain statically declared for the known
chat platforms and stay listener-only while the panel is open and
unlocked.

## Planned backend (not built)

AWS Amplify + Cognito user pool (email verification, TOTP MFA,
social identity providers), API behind HTTPS, secrets in Amplify
environment variables / Secrets Manager, tokens hashed at rest,
disposable-email checks in a pre-sign-up trigger, rate limiting on
auth endpoints. This needs the owner's AWS account and OAuth app
registrations with each provider. Nothing has been created or
deployed as part of this change.
