/* Cross-context contract tests: wire strings and storage keys are
 * unchanged from v0.2.1 (existing installs keep settings/session),
 * and privileged messages are only accepted from extension pages. */
import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  MESSAGE_TYPES,
  PANEL_EVENTS,
  PORT_NAMES,
  PRIVILEGED_MESSAGE_TYPES,
  isExtensionPageSender,
} from '../src/utils/messaging';
import { STORAGE_KEYS } from '../src/utils/storage';

test('message wire strings are unchanged', () => {
  assert.deepEqual({ ...MESSAGE_TYPES }, {
    api: 'saylient-api',
    relay: 'saylient-relay',
    getConfig: 'saylient-get-config',
    setConfig: 'saylient-set-config',
    tabCaptureStart: 'saylient-tab-capture-start',
    tabCaptureStop: 'saylient-tab-capture-stop',
    offscreenStart: 'saylient-offscreen-start',
    offscreenStop: 'saylient-offscreen-stop',
    clientTranscript: 'saylient-client-transcript',
    clientLevel: 'saylient-client-level',
    clientAudioStatus: 'saylient-client-audio-status',
    extract: 'saylient-extract',
    insert: 'saylient-insert',
    activate: 'saylient-activate',
    deactivate: 'saylient-deactivate',
    contentChanged: 'saylient-content-changed',
    extractResult: 'saylient-extract-result',
  });
  assert.deepEqual({ ...PORT_NAMES }, {
    panel: 'saylient-panel',
    panelLife: 'saylient-panel-life',
  });
  assert.deepEqual({ ...PANEL_EVENTS }, {
    unlocked: 'saylient-unlocked',
    locked: 'saylient-locked',
    mode: 'saylient-mode',
  });
});

test('storage keys are unchanged', () => {
  assert.deepEqual({ ...STORAGE_KEYS }, {
    apiBaseUrl: 'saylientApiBaseUrl',
    sttEndpoint: 'saylientSttEndpoint',
    sttKey: 'saylientSttKey',
    feedback: 'saylientFeedback',
    theme: 'saylientTheme',
    mode: 'saylientMode',
    callLanguage: 'saylientCallLanguage',
    paused: 'saylientPaused',
    session: 'saylientSession',
  });
});

test('privileged types cover API, relay, config and tab capture', () => {
  for (const t of [
    'saylient-api',
    'saylient-relay',
    'saylient-get-config',
    'saylient-set-config',
    'saylient-tab-capture-start',
    'saylient-tab-capture-stop',
  ]) {
    assert.ok(PRIVILEGED_MESSAGE_TYPES.has(t), t);
  }
  assert.ok(!PRIVILEGED_MESSAGE_TYPES.has('saylient-client-transcript'));
  assert.ok(!PRIVILEGED_MESSAGE_TYPES.has('saylient-extract'));
});

test('extension page sender is accepted', () => {
  assert.equal(
    isExtensionPageSender(
      { id: 'abc', url: 'chrome-extension://abc/sidepanel.html' },
      'abc',
    ),
    true,
  );
  assert.equal(
    isExtensionPageSender(
      { id: 'abc', url: 'chrome-extension://abc/options.html' },
      'abc',
    ),
    true,
  );
});

test('content script sender is rejected', () => {
  // Content scripts carry a tab and a web-page URL.
  assert.equal(
    isExtensionPageSender(
      { id: 'abc', url: 'https://mail.google.com/', tab: { id: 1 } },
      'abc',
    ),
    false,
  );
  assert.equal(
    isExtensionPageSender({ id: 'abc', url: 'https://example.com/' }, 'abc'),
    false,
  );
});

test('foreign or missing sender is rejected', () => {
  assert.equal(
    isExtensionPageSender(
      { id: 'other', url: 'chrome-extension://other/sidepanel.html' },
      'abc',
    ),
    false,
  );
  assert.equal(isExtensionPageSender(null, 'abc'), false);
  assert.equal(isExtensionPageSender(undefined, 'abc'), false);
  assert.equal(isExtensionPageSender({ id: 'abc' }, 'abc'), false);
  assert.equal(
    isExtensionPageSender(
      { id: 'abc', url: 'chrome-extension://abc/sidepanel.html' },
      '',
    ),
    false,
  );
});
