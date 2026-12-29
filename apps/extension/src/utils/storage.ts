/* SaylientAI extension — storage keys and typed helpers.
 *
 * Single source of truth for every chrome.storage key. The key
 * strings and value shapes are unchanged from v0.2.1 so existing
 * installs keep their settings, theme, mode and session.
 * No localStorage, cookies or IndexedDB are used anywhere.
 */

export const STORAGE_KEYS = {
  apiBaseUrl: 'saylientApiBaseUrl',
  sttEndpoint: 'saylientSttEndpoint',
  sttKey: 'saylientSttKey',
  feedback: 'saylientFeedback',
  theme: 'saylientTheme',
  mode: 'saylientMode',
  callLanguage: 'saylientCallLanguage',
  paused: 'saylientPaused',
  session: 'saylientSession',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

type Area = 'local' | 'session';

function area(name: Area): chrome.storage.StorageArea | null {
  try {
    if (typeof chrome === 'undefined' || !chrome.storage) return null;
    return name === 'session' ? chrome.storage.session : chrome.storage.local;
  } catch {
    return null;
  }
}

export async function storageGet<T>(
  areaName: Area,
  key: StorageKey,
): Promise<T | undefined> {
  const store = area(areaName);
  if (!store) return undefined;
  try {
    const stored = await store.get([key]);
    return stored[key] as T | undefined;
  } catch {
    return undefined;
  }
}

export async function storageSet(
  areaName: Area,
  key: StorageKey,
  value: unknown,
): Promise<boolean> {
  const store = area(areaName);
  if (!store) return false;
  try {
    await store.set({ [key]: value });
    return true;
  } catch {
    return false;
  }
}

export async function storageRemove(
  areaName: Area,
  key: StorageKey,
): Promise<boolean> {
  const store = area(areaName);
  if (!store) return false;
  try {
    await store.remove([key]);
    return true;
  } catch {
    return false;
  }
}
