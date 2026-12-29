# Extension structure — what professional looks like, and ours

Written 29 Dec 2026, before the v0.3.0 restructure, after studying
real extensions and frameworks. The product concept and features did
not change in this restructure — only structure, code organisation,
build tooling and polish.

## What we studied

- **GoogleChrome/chrome-extensions-samples** (official side-panel
  samples: `cookbook.sidepanel-global`, `cookbook.sidepanel-open`).
  Deliberately flat, no-build, one folder per extension:
  `manifest.json` + `service-worker.js` + `sidepanel.html/js/css`.
  They teach the API surface — `"sidePanel"` permission,
  `side_panel.default_path`, `chrome.sidePanel.setPanelBehavior({
  openPanelOnActionClick: true })` from the worker, panel as an
  ordinary extension page, messages + `chrome.storage` as the only
  wire between contexts — not project structure. Anything beyond a
  few hundred lines needs modules and a build step the samples do
  not provide.
- **WXT** (Vite-based, actively maintained). File-based
  `entrypoints/` (background, sidepanel, options, popup, content
  scripts, unlisted pages such as an offscreen document), manifest
  generated from entrypoints + `wxt.config.ts`, `public/` for icons
  and `_locales`, typed storage, `wxt build` → `.output/chrome-mv3`,
  `wxt zip` for packaging. Pre-1.0, so the version is pinned and
  the generated manifest is snapshot-tested.
- **Plasmo** (Parcel-based). Similar file conventions, but the last
  release was May 2025 and it has no offscreen-document convention.
  Starting a rebuild on it in late 2026 is not justifiable.
- **Refined GitHub** (mature open-source extension). Thin
  entrypoints, fat self-contained feature modules, one
  options-storage module defining defaults, hand-written manifest,
  Vitest tests, CI where typecheck + lint + test + build are all
  gates, release workflow that builds once and zips the artifact.
- **Dark Reader** (mature, multi-browser). Strict context
  separation by folder (`background/`, `inject/`, `ui/`), a typed
  Connector/messaging layer between UI and background, a pure core
  isolated from extension APIs so it is unit-testable, locales as
  source compiled to `_locales/*/messages.json`, task-based build
  producing per-browser zips. Its hand-rolled build system is
  itself a product — we do not copy that part.

## What the old flat structure lacked

v0.2.1 was ~4,500 lines of plain JavaScript with no build step:
eight classic scripts loaded in a hand-maintained order in the side
panel, UMD libraries communicating through `window.Saylient*`
globals, silent fallbacks if a library failed to load (redaction
falling back to identity would send PII unredacted), untyped message
strings and storage keys repeated across contexts, no sender
validation on runtime messages, no options page, no locales, tests
that regex-matched source text and file paths, and a Python packager
with a hand-maintained shipped-file list. It worked, but every
change risked breaking load order or a string contract somewhere
else.

## Target structure (v0.3.0)

WXT + TypeScript, explicit imports (auto-imports disabled — no
magic), version pinned. WXT fits because the side panel is a
first-class entrypoint, the offscreen document is a trivial
unlisted page, content scripts bundle correctly as single files,
and the manifest is generated from one config instead of drifting
by hand. Hand-rolled Vite would mean re-implementing manifest
wiring, content-script bundling rules and packaging that WXT
already solved; the cost is framework conventions, contained by
pinning the version and snapshot-testing the generated manifest.

```
apps/extension/
├── package.json            # version = manifest version; build/test/package scripts
├── wxt.config.ts           # manifest surface: permissions, hosts, CSP, commands
├── tsconfig.json           # extends .wxt/tsconfig.json (generated, gitignored)
├── vitest.config.ts
├── public/                 # copied as-is into the build
│   ├── icon/{16,48,128}.png
│   └── _locales/en/messages.json
├── src/
│   ├── entrypoints/        # one folder per execution context (thin)
│   │   ├── background/index.ts     # service worker: router/orchestrator
│   │   ├── sidepanel/              # index.html + main.ts + style.css
│   │   │   └── views/              # login.ts, chat.ts, call.ts
│   │   ├── options/                # settings page (same storage keys)
│   │   ├── offscreen/              # tab-audio capture document (no UI)
│   │   └── content.ts              # declarative content script (adapters)
│   ├── lib/                # pure core, no chrome APIs, unit-tested
│   │   ├── redact.ts  extract.ts  call-engine.ts
│   │   ├── auth-config.ts  timing.ts
│   ├── utils/              # cross-context contracts, single source of truth
│   │   ├── messaging.ts    # typed message protocol + port names
│   │   ├── storage.ts      # storage keys + typed get/set helpers
│   │   └── logger.ts
│   └── assets/tokens.css   # design tokens shared by panel + options
├── tests/                  # Vitest: lib behaviour + manifest/auth-UI contracts
├── tools/package.mjs       # deterministic release zip from .output
└── docs/                   # SECURITY.md, STRUCTURE.md (this file)
```

Build output is `.output/chrome-mv3/` — the loadable extension.
`node_modules/`, `.output/`, `.wxt/` and `dist/` are gitignored and
never committed.

## Rules the structure enforces

- **Contexts never leak into each other.** Background has no DOM,
  content script holds no tokens and reads the page only on an
  explicit panel message, offscreen owns media streams, the panel
  is UI only. Shared code lives in `lib/` (pure) or `utils/`
  (contracts).
- **Messages and storage keys are typed once** in `utils/`; the
  wire strings and storage keys themselves are unchanged from
  v0.2.1, so existing installs keep settings and sessions.
- **Privileged runtime messages are sender-checked** in the
  background: API relay, config and tab-capture requests are only
  accepted from the extension's own pages, not from content
  scripts.
- **Hard imports, no silent fallbacks.** If redaction or the call
  engine cannot load, the build fails — the panel never quietly
  degrades to sending unredacted text.
- **Manifest is generated and snapshot-tested.** Permission creep
  shows up as a failing test, not a surprise at review time.
- **Concept and features are unchanged**: login gate first, chat
  adapters, call analyzer, on-device redaction before any network
  call, never auto-send/insert/speak, zero network calls while the
  panel is closed. See `README.md` and `docs/SECURITY.md`.
