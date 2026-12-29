/* SaylientAI service worker (Manifest V3, type: module).
 *
 * Relays panel -> API fetches and panel <-> content-script messages.
 * It never reads page text itself and never logs message text: logs
 * carry only the endpoint name and the HTTP status.
 *
 * No sign-in: no Authorization header is ever sent. The API in this
 * build does not require auth; a 401 (not expected) is reported to
 * the panel, which shows a generic "sign-in is not available in this
 * build" state — never a fake login button.
 *
 * Fetch policy: 20 s timeout, one retry on a network timeout only.
 * HTTP errors (including 429) are never retried.
 */

import { defineBackground } from 'wxt/utils/define-background';
import {
  MESSAGE_TYPES,
  PORT_NAMES,
  PRIVILEGED_MESSAGE_TYPES,
  isExtensionPageSender,
} from '../../utils/messaging';
import { STORAGE_KEYS } from '../../utils/storage';
import { createLogger } from '../../utils/logger';

const log = createLogger('background');

export default defineBackground(() => {
  const DEFAULT_API_BASE_URL = 'http://localhost:8000';
  const FETCH_TIMEOUT_MS = 20000;
  const CONFIG_KEY = STORAGE_KEYS.apiBaseUrl;
  const STT_ENDPOINT_KEY = STORAGE_KEYS.sttEndpoint;
  const STT_KEY_KEY = STORAGE_KEYS.sttKey;

  function normalizeBaseUrl(raw: any) {
    if (typeof raw !== 'string') return DEFAULT_API_BASE_URL;
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (!trimmed) return DEFAULT_API_BASE_URL;
    try {
      const url = new URL(trimmed);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return DEFAULT_API_BASE_URL;
      return url.origin + (url.pathname === '/' ? '' : url.pathname);
    } catch {
      return DEFAULT_API_BASE_URL;
    }
  }

  async function getApiBaseUrl() {
    try {
      const stored = await chrome.storage.local.get([CONFIG_KEY]);
      return normalizeBaseUrl(stored[CONFIG_KEY]);
    } catch {
      return DEFAULT_API_BASE_URL;
    }
  }

  function isTimeoutError(error: any) {
    return error && (error.name === 'AbortError' || error.name === 'TimeoutError');
  }

  // One fetch attempt with a timeout. Returns { status, bodyText } or
  // throws on a network failure (so the caller can decide on retry).
  async function fetchOnce(url: any, body: any) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const bodyText = await response.text();
      return { status: response.status, bodyText };
    } finally {
      clearTimeout(timer);
    }
  }

  function parseBody(bodyText: any) {
    if (!bodyText) return null;
    try {
      return JSON.parse(bodyText);
    } catch {
      return null;
    }
  }

  // Call POST /v1/analyze or POST /v1/suggest. The response shape is
  // always { ok, status, data } or { ok: false, kind, status, data }.
  // `kind` is 'network' | 'http'. Message text is never logged.
  async function callApi(endpoint: any, body: any) {
    const baseUrl = await getApiBaseUrl();
    const url = `${baseUrl}/v1/${endpoint}`;
    let attempt;
    try {
      attempt = await fetchOnce(url, body);
    } catch (error: any) {
      // Retry exactly once, only when the first attempt timed out.
      if (isTimeoutError(error)) {
        try {
          attempt = await fetchOnce(url, body);
        } catch (retryError) {
          log.warn('api timeout after retry', endpoint);
          return { ok: false, kind: 'network', status: 0, data: null };
        }
      } else {
        log.warn('api network error', endpoint);
        return { ok: false, kind: 'network', status: 0, data: null };
      }
    }
    log.info('api response ' + endpoint, attempt.status);
    const data = parseBody(attempt.bodyText);
    if (attempt.status >= 200 && attempt.status < 300) {
      return { ok: true, status: attempt.status, data };
    }
    return { ok: false, kind: 'http', status: attempt.status, data };
  }

  async function openPanelForTab(tabId: any) {
    try {
      await chrome.sidePanel.open({ tabId });
    } catch (error: any) {
      log.warn('sidePanel.open failed', error && error.message);
    }
  }

  async function getActiveTabId() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    return tabs && tabs[0] ? tabs[0].id : null;
  }


  // --- Client tab audio (Call Analyzer) -------------------------------------
  // tabCapture + offscreen document. Capture only ever starts from an
  // explicit panel button press, only when a speech-to-text endpoint is
  // configured, and stops when the panel closes (panel-life port) or
  // the panel asks. Audio is never stored by the extension.

  async function getSttConfig() {
    try {
      const stored = await chrome.storage.local.get([STT_ENDPOINT_KEY, STT_KEY_KEY]);
      return {
        endpoint: typeof stored[STT_ENDPOINT_KEY] === 'string' ? stored[STT_ENDPOINT_KEY].trim() : '',
        key: typeof stored[STT_KEY_KEY] === 'string' ? stored[STT_KEY_KEY].trim() : '',
      };
    } catch {
      return { endpoint: '', key: '' };
    }
  }

  async function ensureOffscreen() {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
    });
    if (contexts.length > 0) return;
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['USER_MEDIA'],
      justification:
        'Capture the call tab audio the user asked to transcribe, play it back so they still hear the call, and send short clips to their configured speech-to-text endpoint.',
    });
  }

  async function startTabCapture(tabId: any, language: any) {
    const stt = await getSttConfig();
    if (!stt.endpoint) return { ok: false, reason: 'not-configured' };
    let streamId;
    try {
      streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId });
    } catch (error: any) {
      const message = error && error.message ? error.message : '';
      log.warn('tabCapture failed', message);
      if (/invoked|activeTab|permission/i.test(message)) {
        return { ok: false, reason: 'not-invoked' };
      }
      return { ok: false, reason: 'capture-failed' };
    }
    try {
      await ensureOffscreen();
      await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.offscreenStart,
        streamId,
        endpoint: stt.endpoint,
        key: stt.key,
        language: typeof language === 'string' ? language : '',
      });
    } catch (error: any) {
      log.warn('offscreen start failed', error && error.message);
      return { ok: false, reason: 'offscreen-failed' };
    }
    return { ok: true };
  }

  async function stopTabCapture() {
    try {
      await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.offscreenStop });
    } catch {
      // No offscreen document: nothing was capturing.
    }
    try {
      await chrome.offscreen.closeDocument();
    } catch {
      // Already closed.
    }
  }

  // If the panel closes, tab capture must not outlive it.
  chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== PORT_NAMES.panelLife) return;
    port.onDisconnect.addListener(() => {
      stopTabCapture();
    });
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || typeof message.type !== 'string') return false;
    // Privileged requests (API relay, config, tab capture) are only
    // accepted from the extension's own pages, never from a content
    // script running in a web page.
    if (
      PRIVILEGED_MESSAGE_TYPES.has(message.type) &&
      !isExtensionPageSender(sender, chrome.runtime.id)
    ) {
      sendResponse({ ok: false, reason: 'forbidden-sender' });
      return false;
    }

    if (message.type === MESSAGE_TYPES.api) {
      const endpoint = message.endpoint === 'analyze' || message.endpoint === 'suggest'
        ? message.endpoint
        : null;
      if (!endpoint || !message.body || typeof message.body !== 'object') {
        sendResponse({ ok: false, kind: 'http', status: 400, data: null });
        return false;
      }
      callApi(endpoint, message.body).then(sendResponse);
      return true; // async response
    }

    if (message.type === MESSAGE_TYPES.relay) {
      // Panel -> content script, forwarded through the worker.
      const tabId = message.tabId;
      const inner = message.message;
      if (typeof tabId !== 'number' || !inner || typeof inner.type !== 'string') {
        sendResponse({ ok: false, reason: 'bad-relay' });
        return false;
      }
      chrome.tabs.sendMessage(tabId, inner, (response) => {
        if (chrome.runtime.lastError) {
          sendResponse({ ok: false, reason: 'no-content-script' });
          return;
        }
        sendResponse({ ok: true, response: response || null });
      });
      return true; // async response
    }

    if (message.type === MESSAGE_TYPES.getConfig) {
      getApiBaseUrl().then((apiBaseUrl) => sendResponse({ ok: true, apiBaseUrl }));
      return true;
    }

    if (message.type === MESSAGE_TYPES.setConfig) {
      const apiBaseUrl = normalizeBaseUrl(message.apiBaseUrl);
      chrome.storage.local.set({ [CONFIG_KEY]: apiBaseUrl }).then(
        () => sendResponse({ ok: true, apiBaseUrl }),
        () => sendResponse({ ok: false }),
      );
      return true;
    }

    if (message.type === MESSAGE_TYPES.tabCaptureStart) {
      if (typeof message.tabId !== 'number') {
        sendResponse({ ok: false, reason: 'bad-tab' });
        return false;
      }
      startTabCapture(message.tabId, message.language).then(sendResponse);
      return true;
    }

    if (message.type === MESSAGE_TYPES.tabCaptureStop) {
      stopTabCapture().then(() => sendResponse({ ok: true }));
      return true;
    }

    return false;
  });

  chrome.commands.onCommand.addListener(async (command) => {
    if (command !== 'open-saylient') return;
    const tabId = await getActiveTabId();
    if (tabId !== null) await openPanelForTab(tabId);
  });

  chrome.action.onClicked.addListener(async (tab) => {
    if (tab && typeof tab.id === 'number') await openPanelForTab(tab.id);
  });

  chrome.runtime.onInstalled.addListener(() => {
    // Toolbar click opens the panel; the command does the same.
    if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
      chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
    }
  });

  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
});
