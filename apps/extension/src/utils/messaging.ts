/* SaylientAI extension — typed message protocol.
 *
 * Single source of truth for every runtime message type and port
 * name exchanged between the side panel, service worker, content
 * script and offscreen document. The wire strings are unchanged
 * from v0.2.1. Runtime messages broadcast to every extension
 * context, so receivers always filter by `type`, and the service
 * worker additionally sender-checks privileged requests.
 */

export const MESSAGE_TYPES = {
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
} as const;

export type MessageType = (typeof MESSAGE_TYPES)[keyof typeof MESSAGE_TYPES];

export const PORT_NAMES = {
  /** Panel -> content script (chrome.tabs.connect). */
  panel: 'saylient-panel',
  /** Panel -> service worker; disconnect stops tab capture. */
  panelLife: 'saylient-panel-life',
} as const;

/** Document CustomEvents used inside the side panel page only. */
export const PANEL_EVENTS = {
  unlocked: 'saylient-unlocked',
  locked: 'saylient-locked',
  mode: 'saylient-mode',
} as const;

export interface RuntimeMessage {
  type: MessageType | string;
  [key: string]: unknown;
}

/** Message types only the extension's own pages may invoke. Content
 * scripts run in web pages and must never trigger these. */
export const PRIVILEGED_MESSAGE_TYPES: ReadonlySet<string> = new Set([
  MESSAGE_TYPES.api,
  MESSAGE_TYPES.relay,
  MESSAGE_TYPES.getConfig,
  MESSAGE_TYPES.setConfig,
  MESSAGE_TYPES.tabCaptureStart,
  MESSAGE_TYPES.tabCaptureStop,
]);

/** True when a runtime message sender is one of this extension's
 * own pages (side panel, options) rather than a content script in
 * a web page. Pure and unit-tested; the service worker enforces it
 * for PRIVILEGED_MESSAGE_TYPES. */
export function isExtensionPageSender(
  sender: { id?: string; url?: string; tab?: unknown } | null | undefined,
  extensionId: string,
): boolean {
  if (!sender || !extensionId) return false;
  if (sender.id !== extensionId) return false;
  if (sender.tab) return false;
  return (
    typeof sender.url === 'string' &&
    sender.url.startsWith(`chrome-extension://${extensionId}/`)
  );
}

/** Send a runtime message and resolve with the response, or null
 * when there is no receiver / an error occurred. Never throws. */
export function sendRuntimeMessage<T = unknown>(
  message: RuntimeMessage,
): Promise<T | null> {
  return new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage(message, (response: T) => {
        if (chrome.runtime.lastError) resolve(null);
        else resolve(response ?? null);
      });
    } catch {
      resolve(null);
    }
  });
}
