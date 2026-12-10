# Saylient AI — React + Vite (+ Tailwind) migration

Faithful framework port of the live static frontend. **Pixel-identical
goal:** same markup, same `styles.css` (imported verbatim), same
animations, hero, cards, colours, buttons, and copy as the live build
(`saylient_ai` repo, `apps/web/`, head `fcef716`, 11 Dec 2026).

**Not live.** The live site, its GitHub repo, and the Vercel deployment
were not touched. Nothing here has been pushed anywhere.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
npm run preview  # serve the production build locally
```

No API key, backend, or environment variables are needed to run it: the
Try It demo uses the same built-in browser logic as the live site.

## Stack

- React 19 + Vite 6
- Tailwind CSS v4 via `@tailwindcss/vite`, **without preflight** and
  with the `tw-` prefix, so it can never reset or collide with the
  ported stylesheet. Brand tokens (Glacier Blue, Safety Orange, Inter)
  are declared in `src/index.css` `@theme` for future components.
- The design foundation is `src/styles.css`, copied byte-for-byte from
  the live build. Adapt nothing in it without comparing screenshots.

## Structure

| Path | What it is |
| --- | --- |
| `src/App.jsx` | Hash router (`#/home`, `#/features`, `#/theory`, `#/about`, `#/dashboard`, `#/login`), theme state, scroll reveals + count-up + per-view entrance, document-level `[data-nav]` / `[data-scroll]` delegation (same contract as the live build). |
| `src/components/Nav.jsx` | Top nav + theme toggle. |
| `src/components/HomeView.jsx` | Hero, demo, features preview, how-it-works, FAQ, CTA band. Hero switch + card stack run through `src/lib/hero.js`. |
| `src/components/DemoChat.jsx` | Chat-style Try It demo as React state. Same built-in reply logic and reply text as the live build (`src/lib/demo.js`); Enter polishes, Shift+Enter is a newline, tone chips, Copy button. No API calls. |
| `src/components/FeaturesView.jsx`, `TheoryView.jsx`, `AboutView.jsx` | Converted verbatim from the live markup. |
| `src/components/DashboardView.jsx` | Dashboard with the existing demo data and the visible "Demo data" badge. No live data is wired in. |
| `src/components/LoginView.jsx` + `src/lib/auth.js`, `src/lib/orbit.js`, `src/lib/password.js` | Split-screen login/create-account, orbit chips + live-rewrite card, NLP password meter + passphrase generator. Preview-only, exactly like the live build: nothing is submitted. |
| `src/components/Footer.jsx` + `src/lib/tear.js` | Pushpin tear footer, ported 1:1 (tear maths, pin, flaps, PKT clock). |
| `src/lib/api.js` | **Placeholder data/API client, not wired up.** `VITE_SAYLIENT_API_BASE` configures it; with nothing configured every call throws instead of silently fetching. Wire it only once the backend contract is confirmed. Nothing imports it yet. |

## Porting notes

- View markup was converted mechanically from the live `index.html`
  (class → className, SVG attributes, style objects) and then hand-wired.
  The complex imperative pieces (hero stack, footer tear, login orbit)
  run in effects against the same element IDs/classes, so their
  behaviour matches the original frame for frame.
- `src/lib/*` logic (demo replies, password analysis, tear maths,
  orbit data) is ported verbatim from `app.js`, not rewritten.
- No new copy, no newsletter/social/contact elements, no internal
  stats on the landing page.

## Verification (11 Dec 2026, local production build)

`npm run build` passes clean. Headless-Chrome screenshots of the local
build (`shots/` in this directory) were compared against reference
captures of the live site: hero (light + dark pure-black), performed
Try It chat, features grid, dashboard, login/orbit, tear footer — all
matching, including the hero verified-flip, marquee, and PKT clock.
Orbit chip geometry was compared numerically against the original
build: identical positions. No page errors across all six views.

Still to verify before this replaces the live site: mobile 390px
layout, and a side-by-side check of the remaining views (Features /
Theory / About full-page) in a real browser.

## Replacing the live site (NOT done)

1. Reviewer approves this directory.
2. Push `saylient-react-migration/` contents to the `saylient_ai` repo
   (new Vite root — the current Vercel project serves `apps/web/`).
3. In Vercel, change the project root directory / build settings to the
   Vite app (`npm run build`, output `dist/`), or restructure the repo
   so the Vite app lives at the deployment root.
4. Re-verify the deployment (hero, demo, dashboard, dark mode, mobile)
   before announcing it live.
