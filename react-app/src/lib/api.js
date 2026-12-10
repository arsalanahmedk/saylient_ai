/**
 * Saylient data / API client — PLACEHOLDER, NOT WIRED UP.
 *
 * Purpose: when the backend starts sending data continuously (live
 * suggestions, dashboard stats, extension/agent events), views should
 * call these functions instead of inventing fetch() calls inline.
 *
 * Current state: NO endpoint is configured and NOTHING calls this
 * module. The dashboard keeps its existing demo data with the visible
 * "Demo data" badge, and the Try It demo keeps its built-in browser
 * logic. Do not point this at a real URL until the backend contract
 * (docs/openapi.yaml in the repo) is confirmed.
 *
 * Configure with: VITE_SAYLIENT_API_BASE=http://localhost:8000
 * (the FastAPI dev server; same origin rules as config.js in the
 * live build). Leave it unset to keep every call disabled.
 */

export const API_BASE_URL =
  (import.meta.env.VITE_SAYLIENT_API_BASE || '').replace(/\/$/, '');

export function isApiConfigured() {
  return API_BASE_URL.length > 0;
}

async function request(path, { method = 'GET', body, signal, timeoutMs = 5000 } = {}) {
  if (!isApiConfigured()) {
    throw new Error(
      'Saylient API is not configured (set VITE_SAYLIENT_API_BASE). No request was made.',
    );
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal: signal || controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Saylient API ${res.status} on ${path}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Future endpoints — signatures follow the repo's OpenAPI contract.
 *  None of these is called anywhere yet. */
export const api = {
  /** POST /v1/suggest — polish a draft (future; demo uses local logic). */
  suggest: (payload, opts) => request('/v1/suggest', { method: 'POST', body: payload, ...opts }),
  /** POST /v1/analyze — analyse a conversation (future). */
  analyze: (payload, opts) => request('/v1/analyze', { method: 'POST', body: payload, ...opts }),
  /** GET /health — backend liveness probe (future). */
  health: (opts) => request('/health', opts),
};
