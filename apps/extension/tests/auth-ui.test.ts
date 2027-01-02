/* Login-gate UI contract tests (professional single-Continue
 * entry, official provider buttons, no shouting badges, no
 * entrance animation that can double text). */
import { test } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel: string) => fs.readFileSync(path.join(EXT_DIR, rel), 'utf8');
const PANEL_HTML = 'src/entrypoints/sidepanel/index.html';
const PANEL_CSS = 'src/entrypoints/sidepanel/style.css';

test('login starts with one Continue entry, options hidden behind it', () => {
  const html = read(PANEL_HTML);
  assert.match(html, /id="authWelcomeView"/);
  assert.match(html, /id="authContinueBtn"[^>]*>Continue</);
  assert.match(html, /id="authOptionsView" class="auth-view" hidden/);
  assert.match(html, /id="authEmailView" class="auth-view" hidden/);
  // Exactly one primary Continue button on the welcome view.
  assert.equal((html.match(/id="authContinueBtn"/g) || []).length, 1);
});

test('provider options use official buttons and no shouting badges', () => {
  const html = read(PANEL_HTML);
  for (const p of ['google', 'microsoft', 'apple', 'linkedin', 'facebook']) {
    assert.match(html, new RegExp(`provider-${p}" data-provider="${p}"`));
  }
  assert.match(html, /Continue with Google/);
  assert.match(html, /Continue with email/);
  assert.doesNotMatch(html, /Not configured yet/);
  assert.doesNotMatch(html, /data-provider-state/);
  // One calm note line instead of per-button badges.
  assert.match(html, /Sign-in setup is being completed — accounts open soon\./);
});

test('login gate has no entrance transform animation that can double text', () => {
  const css = read(PANEL_CSS);
  assert.match(css, /\.auth-card \{[^}]*animation: none;/s);
  assert.doesNotMatch(css, /\.auth-gate \{[^}]*animation:/s);
  // Brand appears once while locked (header brand hidden).
  assert.match(css, /body\.auth-locked \.brand-lock \{ display: none; \}/);
});

test('extension version is 0.3.1 and shown on the login screen', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.version, '0.3.1');
  assert.match(read(PANEL_HTML), /SaylientAI extension v0\.3\.1/);
  const manifest = JSON.parse(read('.output/chrome-mv3/manifest.json'));
  assert.equal(manifest.version, '0.3.1');
});
