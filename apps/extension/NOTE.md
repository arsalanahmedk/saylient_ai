# Browser extension — Chat mode + Call Analyzer + login gate (v0.2.1)

See `README.md` in this folder and `docs/SECURITY.md`. Chrome
Manifest V3 side panel with two modes: Chat reply suggestions and a
live Call Analyzer (microphone transcription with no key; client
tab audio once a speech-to-text endpoint is configured). The panel
is locked behind a login gate — but no OAuth client IDs or auth
backend exist yet, so the login screen (one "Continue" entry,
official provider buttons) calmly says sign-in setup is being
completed until the planned AWS Amplify + Cognito backend is set up. Nothing
is ever auto-sent, auto-inserted or auto-spoken. Load unpacked from
this folder, or use `dist/saylient-extension.zip`.
