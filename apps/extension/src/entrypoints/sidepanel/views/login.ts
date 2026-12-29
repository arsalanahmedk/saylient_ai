/* SaylientAI side panel — login gate.
 *
 * The panel is locked until sign-in: Chat mode and Call mode stay
 * hidden, and no page text is read or analysed while locked.
 *
 * Providers (Google, LinkedIn, Microsoft, Apple, Facebook) use
 * chrome.identity.launchWebAuthFlow with PKCE against the public
 * client IDs in lib/auth-config.js. The authorization code is
 * exchanged on the backend — client secrets never live in the
 * extension. Email + password, email verification codes and TOTP
 * two-step authentication are wired to the same configurable
 * backend.
 *
 * No real client IDs or backend exist yet, so every unconfigured
 * path says so calmly and honestly instead of faking a login. Passwords are never stored; only a session token is kept,
 * in chrome.storage.session (cleared when the browser closes).
 * See docs/SECURITY.md.
 */

import {
  config,
  isBackendConfigured,
  isConfiguredProvider,
  type ProviderKey,
} from '../../../lib/auth-config';
import { PANEL_EVENTS } from '../../../utils/messaging';
import { STORAGE_KEYS } from '../../../utils/storage';

export function initLogin(): void {
  const SESSION_KEY = STORAGE_KEYS.session;

  function $(id: string): any { return document.getElementById(id); }
  const els: Record<string, any> = {};
  ['authGate', 'modeSwitch', 'appMain', 'authWelcomeView', 'authOptionsView',
   'authEmailView', 'authVerifyView', 'authTotpView', 'authContinueBtn',
   'authEmailOptionBtn', 'authAlert', 'authNote', 'authEmailForm', 'authEmail',
   'authPassword', 'authEmailSubmit', 'authToggleMode', 'authVerifyForm',
   'authVerifyEmail', 'authVerifyCode', 'authTotpForm', 'authTotpCode',
   'accountLine', 'signOutBtn'].forEach(function (id: string) { els[id] = $(id); });

  const state: any = {
    mode: 'signin', // 'signin' | 'signup'
    pendingEmail: '',
    challengeId: null,
    session: null,
  };

  function showAlert(message: any) {
    els.authAlert.textContent = message;
    els.authAlert.hidden = false;
  }
  function hideAlert() { els.authAlert.hidden = true; els.authAlert.textContent = ''; }

  function showView(view: any) {
    els.authWelcomeView.hidden = view !== 'welcome';
    els.authOptionsView.hidden = view !== 'options';
    els.authEmailView.hidden = view !== 'email';
    els.authVerifyView.hidden = view !== 'verify';
    els.authTotpView.hidden = view !== 'totp';
    hideAlert();
  }

  /* ---------- lock / unlock ---------- */

  function unlock(session: any) {
    state.session = session;
    document.body.classList.remove('auth-locked');
    els.authGate.hidden = true;
    els.modeSwitch.hidden = false;
    els.appMain.hidden = false;
    els.accountLine.textContent = session && session.email
      ? 'Signed in as ' + session.email + (session.provider ? ' (via ' + session.provider + ')' : '') + '.'
      : 'Signed in.';
    document.dispatchEvent(new CustomEvent(PANEL_EVENTS.unlocked, { detail: { email: session && session.email } }));
  }

  function lock() {
    state.session = null;
    state.challengeId = null;
    els.authPassword.value = '';
    els.authVerifyCode.value = '';
    els.authTotpCode.value = '';
    document.body.classList.add('auth-locked');
    showView('welcome');
    els.authGate.hidden = false;
    els.modeSwitch.hidden = true;
    els.appMain.hidden = true;
    document.dispatchEvent(new CustomEvent(PANEL_EVENTS.locked));
  }

  function storeSession(session: any) {
    return new Promise(function (resolve) {
      try {
        const toSet: Record<string, any> = {};
        toSet[SESSION_KEY] = session;
        chrome.storage.session.set(toSet, function () { resolve(true); });
      } catch (e: any) { resolve(false); }
    });
  }

  function clearSession() {
    return new Promise(function (resolve) {
      try {
        chrome.storage.session.remove([SESSION_KEY], function () { resolve(true); });
      } catch (e: any) { resolve(false); }
    });
  }

  function restoreSession() {
    try {
      chrome.storage.session.get([SESSION_KEY], function (stored: any) {
        const session: any = stored && stored[SESSION_KEY];
        if (session && session.token) unlock(session);
      });
    } catch (e: any) { /* stay locked */ }
  }

  /* ---------- backend calls (HTTPS only) ---------- */

  function backendUrl(path: any) {
    if (!isBackendConfigured()) return null;
    var base = config.backendBaseUrl.replace(/\/+$/, '');
    var url;
    try { url = new URL(base + path); } catch (e: any) { return null; }
    var isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (url.protocol !== 'https:' && !isLocal) return null; // TLS everywhere
    return url.toString();
  }

  function backendPost(path: any, body: any, sessionToken?: any) {
    var url = backendUrl(path);
    if (!url) return Promise.resolve({ ok: false, notConfigured: true });
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (config.publishableKey) {
      // Publishable keys are public by design: scoped + rate-limited
      // on the backend, never a secret. See docs/SECURITY.md.
      headers['X-Publishable-Key'] = config.publishableKey;
    }
    if (sessionToken) headers.Authorization = 'Bearer ' + sessionToken;
    return fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body) })
      .then(function (response: any) {
        return response.json().catch(function () { return null; }).then(function (data: any) {
          return { ok: response.ok, status: response.status, data: data };
        });
      })
      .catch(function () { return { ok: false, network: true }; });
  }

  function notConfiguredMessage(what: any) {
    return what + " isn't set up yet. Sign-in setup is being completed and accounts open soon. " +
      'Nothing you typed was stored.';
  }

  function handleAuthResult(result: any, fallbackEmail: any) {
    if (result.notConfigured) {
      showAlert(notConfiguredMessage('Sign-in'));
      return;
    }
    if (result.network) {
      showAlert('Could not reach the sign-in service. Check your connection and try again.');
      return;
    }
    var data = result.data || {};
    if (!result.ok) {
      if (data.code === 'disposable_email') {
        showAlert('That email domain looks like a disposable/temporary address, which cannot be used for an account. Please use a permanent email address.');
      } else if (data.code === 'email_not_verified') {
        state.pendingEmail = fallbackEmail || state.pendingEmail;
        els.authVerifyEmail.textContent = state.pendingEmail;
        showView('verify');
      } else if (data.code === 'invalid_code') {
        showAlert('That code is not correct or has expired. Check it and try again.');
      } else {
        showAlert(data.message || 'Sign-in failed. Check your details and try again.');
      }
      return;
    }
    if (data.next === 'email_verification') {
      state.pendingEmail = data.email || fallbackEmail || '';
      els.authVerifyEmail.textContent = state.pendingEmail;
      showView('verify');
      return;
    }
    if (data.next === 'totp') {
      state.challengeId = data.challengeId || null;
      showView('totp');
      return;
    }
    if (data.sessionToken) {
      var session = {
        token: data.sessionToken,
        email: data.email || fallbackEmail || '',
        provider: data.provider || '',
        at: Date.now(),
      };
      storeSession(session).then(function () { unlock(session); });
      return;
    }
    showAlert('The sign-in service returned an unexpected response. Please try again.');
  }

  /* ---------- OAuth providers ---------- */

  function base64Url(bytes: any) {
    var binary = '';
    bytes.forEach(function (b: any) { binary += String.fromCharCode(b); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function randomToken() {
    var bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return base64Url(bytes);
  }

  function pkceChallenge(verifier: any) {
    var encoded = new TextEncoder().encode(verifier);
    return crypto.subtle.digest('SHA-256', encoded).then(function (hash) {
      return base64Url(new Uint8Array(hash));
    });
  }

  function startProvider(key: any) {
    hideAlert();
    const provider = config.providers[key as ProviderKey];
    if (!provider || !isConfiguredProvider(key)) {
      showAlert(notConfiguredMessage((provider ? provider.label : key) + ' sign-in'));
      return;
    }
    if (typeof chrome === 'undefined' || !chrome.identity || !chrome.identity.launchWebAuthFlow) {
      showAlert('OAuth sign-in needs the extension context (chrome.identity is unavailable here).');
      return;
    }
    var verifier = randomToken();
    var oauthState = randomToken();
    var redirectUri = chrome.identity.getRedirectURL();
    pkceChallenge(verifier).then(function (challenge) {
      var params = new URLSearchParams({
        client_id: provider.clientId,
        response_type: 'code',
        redirect_uri: redirectUri,
        scope: provider.scope,
        state: oauthState,
        code_challenge: challenge,
        code_challenge_method: 'S256',
      });
      var authUrl = provider.authorizationEndpoint + '?' + params.toString();
      chrome.identity.launchWebAuthFlow({ url: authUrl, interactive: true }, function (redirectUrl) {
        if (chrome.runtime.lastError || !redirectUrl) {
          showAlert(provider.label + ' sign-in was cancelled or could not complete. Please try again.');
          return;
        }
        var returned = new URL(redirectUrl);
        if (returned.searchParams.get('state') !== oauthState) {
          showAlert('Sign-in response did not match this request (state check failed). Please try again.');
          return;
        }
        var code = returned.searchParams.get('code');
        if (!code) {
          showAlert(provider.label + ' did not return an authorization code. Please try again.');
          return;
        }
        // Code exchange happens on the backend: the client secret
        // never lives in the extension.
        backendPost('/auth/oauth/exchange', {
          provider: key,
          code: code,
          redirectUri: redirectUri,
          codeVerifier: verifier,
        }).then(function (result: any) { handleAuthResult(result, ''); });
      });
    });
  }

  /* ---------- email + password / verification / TOTP ---------- */

  function submitEmail(event: any) {
    event.preventDefault();
    hideAlert();
    var email = els.authEmail.value.trim();
    var password = els.authPassword.value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showAlert('Enter a valid email address.');
      return;
    }
    if (!password) {
      showAlert('Enter your password.');
      return;
    }
    state.pendingEmail = email;
    var path = state.mode === 'signup' ? '/auth/register' : '/auth/login';
    els.authEmailSubmit.disabled = true;
    backendPost(path, { email: email, password: password }).then(function (result: any) {
      els.authPassword.value = ''; // never keep or store the password
      els.authEmailSubmit.disabled = false;
      handleAuthResult(result, email);
    });
  }

  function submitVerify(event: any) {
    event.preventDefault();
    var code = els.authVerifyCode.value.trim();
    if (!/^\d{6}$/.test(code)) {
      showAlert('Enter the 6-digit code from your email.');
      return;
    }
    backendPost('/auth/verify-email', { email: state.pendingEmail, code: code })
      .then(function (result: any) {
        els.authVerifyCode.value = '';
        handleAuthResult(result, state.pendingEmail);
      });
  }

  function submitTotp(event: any) {
    event.preventDefault();
    var code = els.authTotpCode.value.trim();
    if (!/^\d{6}$/.test(code)) {
      showAlert('Enter the 6-digit code from your authenticator app.');
      return;
    }
    backendPost('/auth/totp', { challengeId: state.challengeId, code: code })
      .then(function (result: any) {
        els.authTotpCode.value = '';
        handleAuthResult(result, state.pendingEmail);
      });
  }

  function signOut() {
    var token = state.session && state.session.token;
    var done = function () { clearSession().then(lock); };
    if (token && isBackendConfigured()) {
      backendPost('/auth/logout', {}, token).then(done, done);
    } else {
      done();
    }
  }

  /* ---------- wiring ---------- */

  function init() {
    // Locked until a session is restored or sign-in completes.
    document.body.classList.add('auth-locked');
    showView('welcome');
    if (isBackendConfigured()) {
      els.authNote.textContent = 'Your password is sent over HTTPS to the sign-in service and is never stored by this extension.';
    }

    els.authContinueBtn.addEventListener('click', function () { showView('options'); });
    els.authEmailOptionBtn.addEventListener('click', function () { showView('email'); });
    document.querySelectorAll('[data-auth-back-welcome]').forEach(function (btn) {
      btn.addEventListener('click', function () { showView('welcome'); });
    });
    document.querySelectorAll('.provider-btn[data-provider]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        startProvider(btn.getAttribute('data-provider'));
      });
    });
    els.authEmailForm.addEventListener('submit', submitEmail);
    els.authVerifyForm.addEventListener('submit', submitVerify);
    els.authTotpForm.addEventListener('submit', submitTotp);
    els.authToggleMode.addEventListener('click', function () {
      state.mode = state.mode === 'signin' ? 'signup' : 'signin';
      els.authEmailSubmit.textContent = state.mode === 'signup' ? 'Create account' : 'Sign in';
      els.authToggleMode.textContent = state.mode === 'signup' ? 'Sign in instead' : 'Create an account';
      els.authPassword.setAttribute('autocomplete', state.mode === 'signup' ? 'new-password' : 'current-password');
      hideAlert();
    });
    document.querySelectorAll('[data-auth-back]').forEach(function (btn) {
      btn.addEventListener('click', function () { showView('options'); });
    });
    els.signOutBtn.addEventListener('click', signOut);

    restoreSession();
  }

  (window as any).SaylientAuth = {
    isLocked: function () { return !state.session; },
    lock: lock,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
