'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const EXT_DIR = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(EXT_DIR, rel), 'utf8');

test('login starts with one Continue entry, options hidden behind it', () => {
  const html = read('sidepanel.html');
  assert.match(html, /id="authWelcomeView"/);
  assert.match(html, /id="authContinueBtn"[^>]*>Continue</);
  assert.match(html, /id="authOptionsView" class="auth-view" hidden/);
  assert.match(html, /id="authEmailView" class="auth-view" hidden/);
  // Exactly one primary Continue button on the welcome view.
  assert.equal((html.match(/id="authContinueBtn"/g) || []).length, 1);
});

test('provider options use official buttons and no shouting badges', () => {
  const html = read('sidepanel.html');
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
  const css = read('sidepanel.css');
  assert.match(css, /\.auth-card \{[^}]*animation: none;/s);
  assert.doesNotMatch(css, /\.auth-gate \{[^}]*animation:/s);
  // Brand appears once while locked (header brand hidden).
  assert.match(css, /body\.auth-locked \.brand-lock \{ display: none; \}/);
});

test('extension version is 0.2.1 and shown on the login screen', () => {
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.version, '0.2.1');
  assert.match(read('sidepanel.html'), /SaylientAI extension v0\.2\.1/);
});
