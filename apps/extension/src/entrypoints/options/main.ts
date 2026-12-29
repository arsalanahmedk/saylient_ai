/* SaylientAI options page.
 * Mirrors the side panel Settings section against the exact same
 * storage keys and runtime messages, so both surfaces stay in
 * sync. Validation rules match the panel: API URL must be
 * http(s); the speech-to-text endpoint must be HTTPS (http only
 * for localhost during development). */
import { MESSAGE_TYPES, sendRuntimeMessage } from '../../utils/messaging';
import { STORAGE_KEYS, storageGet, storageSet } from '../../utils/storage';

const $ = (id: string): any => document.getElementById(id);

async function load(): Promise<void> {
  const res = await sendRuntimeMessage<{ ok: boolean; apiBaseUrl?: string }>({
    type: MESSAGE_TYPES.getConfig,
  });
  if (res && res.ok && res.apiBaseUrl) $('apiBaseInput').value = res.apiBaseUrl;
  const endpoint = await storageGet<string>('local', STORAGE_KEYS.sttEndpoint);
  const key = await storageGet<string>('local', STORAGE_KEYS.sttKey);
  if (endpoint) $('sttEndpointInput').value = endpoint;
  if (key) $('sttKeyInput').value = key;
}

function wire(): void {
  $('saveApiBtn').addEventListener('click', async () => {
    const raw = String($('apiBaseInput').value || '').trim();
    try {
      const url = new URL(raw);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('protocol');
      }
    } catch {
      $('apiSavedNote').textContent = 'Enter a valid http(s) URL.';
      return;
    }
    const res = await sendRuntimeMessage<{ ok: boolean; apiBaseUrl?: string }>({
      type: MESSAGE_TYPES.setConfig,
      apiBaseUrl: raw,
    });
    if (res && res.ok) {
      $('apiBaseInput').value = res.apiBaseUrl;
      $('apiSavedNote').textContent = 'Saved.';
    } else {
      $('apiSavedNote').textContent = 'Could not save the API URL.';
    }
  });

  $('saveSttBtn').addEventListener('click', async () => {
    const endpoint = String($('sttEndpointInput').value || '').trim();
    const key = String($('sttKeyInput').value || '').trim();
    if (endpoint) {
      let url: URL;
      try {
        url = new URL(endpoint);
      } catch {
        $('sttSavedNote').textContent = 'Enter a valid speech-to-text endpoint URL.';
        return;
      }
      const local =
        url.hostname === 'localhost' || url.hostname === '127.0.0.1';
      if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
        $('sttSavedNote').textContent =
          'The speech-to-text endpoint must use HTTPS (http is allowed only for localhost).';
        return;
      }
      // Ask for host access to exactly this origin, inside the
      // click gesture, mirroring the side panel behaviour.
      try {
        chrome.permissions.request({ origins: [url.origin + '/*'] }, () => {
          void chrome.runtime.lastError;
        });
      } catch {
        /* denial surfaces honestly at capture time */
      }
    }
    await storageSet('local', STORAGE_KEYS.sttEndpoint, endpoint);
    await storageSet('local', STORAGE_KEYS.sttKey, key);
    $('sttSavedNote').textContent = endpoint
      ? 'Saved. Client tab transcription is configured.'
      : 'Saved. Client tab transcription is off until an endpoint is set.';
  });
}

wire();
void load();
