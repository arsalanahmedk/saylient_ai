// Login / signup preview + orbit chips + live rewrite card — ported
// from the live build's app.js. Auth is preview-only (same notes as
// the original: nothing is submitted). Runs against the login view's
// rendered DOM (same IDs); LoginView calls initLoginPanel once and
// setAuthMode whenever a nav CTA requests signup/login.

import { analysePassword, generatePassphrase, PW_COLORS, PW_LABELS } from './password.js';
import { buildOrbitHtml, RW_EXAMPLES } from './orbit.js';

export function initLoginPanel(initialMode) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stopped = false;
  const timeouts = new Set();
  function later(fn, ms) {
    const id = window.setTimeout(() => {
      timeouts.delete(id);
      if (!stopped) fn();
    }, ms);
    timeouts.add(id);
    return id;
  }

  const authForm = document.getElementById('authForm');
  const authTitle = document.getElementById('authTitle');
  const authSub = document.getElementById('authSub');
  const authSubmit = document.getElementById('authSubmit');
  const nameField = document.getElementById('nameField');
  const confirmField = document.getElementById('confirmField');
  const pwMeter = document.getElementById('pwMeter');
  const authRow = document.getElementById('authRow');
  const authNote = document.getElementById('authNote');
  const switchText = document.getElementById('switchText');
  const switchModeBtn = document.getElementById('switchMode');
  const authPass = document.getElementById('authPass');
  const authPassConfirm = document.getElementById('authPassConfirm');
  const confirmMsg = document.getElementById('confirmMsg');
  const authEmail = document.getElementById('authEmail');
  const emailMsg = document.getElementById('emailMsg');
  const passMsg = document.getElementById('passMsg');
  const pwBar = document.getElementById('pwBar');
  const pwLabel = document.getElementById('pwLabel');
  const pwEntropy = document.getElementById('pwEntropy');
  const pwTip = document.getElementById('pwTip');
  const genPassBtn = document.getElementById('genPassBtn');
  const pwSuggestion = document.getElementById('pwSuggestion');
  const pwSuggestionText = document.getElementById('pwSuggestionText');
  const usePassBtn = document.getElementById('usePassBtn');

  let authMode = 'login';
  let pwScore = 0;

  function fieldMsg(el, msg) {
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'field-msg' + (msg ? ' show error' : '');
  }

  function updatePwMeter(pw) {
    const a = analysePassword(pw || '');
    pwScore = a.score;
    if (!pw) {
      if (pwBar) pwBar.style.transform = 'scaleX(0)';
      if (pwLabel) pwLabel.textContent = 'Start typing a password';
      if (pwEntropy) pwEntropy.textContent = '';
    } else {
      if (pwBar) {
        pwBar.style.transform = `scaleX(${Math.max(8, a.score * 25) / 100})`;
        pwBar.style.background = PW_COLORS[a.score];
      }
      if (pwLabel) pwLabel.textContent = PW_LABELS[a.score];
      if (pwEntropy) pwEntropy.textContent = `~${a.bits} bits · ${a.words}${a.words === 1 ? ' word' : ' words'}`;
    }
    if (pwTip) pwTip.textContent = a.tip;
    document.querySelectorAll('#pwChecks li').forEach((li) => {
      const key = li.getAttribute('data-check');
      li.classList.toggle('ok', !!a.checks[key]);
    });
  }

  function checkConfirm() {
    if (!confirmMsg || !authPass || !authPassConfirm) return true;
    if (authMode !== 'signup') {
      confirmMsg.className = 'field-msg';
      confirmMsg.textContent = '';
      authPassConfirm.classList.remove('match-ok', 'match-bad');
      return true;
    }
    const a = authPass.value, b = authPassConfirm.value;
    if (!b) {
      confirmMsg.className = 'field-msg';
      confirmMsg.textContent = '';
      authPassConfirm.classList.remove('match-ok', 'match-bad');
      return false;
    }
    if (a === b) {
      confirmMsg.className = 'field-msg show success';
      confirmMsg.textContent = 'Passwords match.';
      authPassConfirm.classList.add('match-ok');
      authPassConfirm.classList.remove('match-bad');
      return true;
    }
    confirmMsg.className = 'field-msg show error';
    confirmMsg.textContent = 'Passwords do not match yet — check for a typo.';
    authPassConfirm.classList.add('match-bad');
    authPassConfirm.classList.remove('match-ok');
    return false;
  }

  function setAuthMode(mode) {
    authMode = mode;
    const signup = mode === 'signup';
    if (authTitle) authTitle.textContent = signup ? 'Create your account' : 'Welcome back';
    if (authSub) authSub.textContent = signup ? 'Start free — set up in under a minute.' : 'Sign in to your account';
    if (authSubmit) authSubmit.textContent = signup ? 'Create account' : 'Sign in';
    if (nameField) nameField.hidden = !signup;
    if (confirmField) confirmField.hidden = !signup;
    if (pwMeter) pwMeter.hidden = !signup;
    if (authPass) authPass.setAttribute('autocomplete', signup ? 'new-password' : 'current-password');
    if (authPassConfirm) authPassConfirm.required = signup;
    if (authRow) authRow.style.display = signup ? 'none' : '';
    if (switchText) switchText.textContent = signup ? 'Already have an account?' : "Don't have an account?";
    if (switchModeBtn) switchModeBtn.textContent = signup ? 'Sign in' : 'Create one';
    if (authNote) authNote.classList.remove('show');
    fieldMsg(emailMsg, '');
    fieldMsg(passMsg, '');
    checkConfirm();
    if (authPass) updatePwMeter(authPass.value);
  }

  function showAuthNote(msg) {
    if (!authNote) return;
    authNote.textContent = msg;
    authNote.classList.add('show');
  }

  if (switchModeBtn) {
    switchModeBtn.addEventListener('click', () => {
      setAuthMode(authMode === 'login' ? 'signup' : 'login');
    });
  }
  if (authPass) {
    authPass.addEventListener('input', () => {
      updatePwMeter(authPass.value);
      checkConfirm();
      fieldMsg(passMsg, '');
    });
  }
  if (authPassConfirm) {
    authPassConfirm.addEventListener('input', checkConfirm);
  }

  let suggestedPass = '';
  if (genPassBtn) {
    genPassBtn.addEventListener('click', () => {
      suggestedPass = generatePassphrase();
      if (pwSuggestionText) pwSuggestionText.textContent = suggestedPass;
      if (pwSuggestion) pwSuggestion.classList.add('show');
    });
  }
  if (usePassBtn) {
    usePassBtn.addEventListener('click', () => {
      if (!suggestedPass) return;
      authPass.value = suggestedPass;
      if (authPassConfirm) authPassConfirm.value = suggestedPass;
      authPass.type = 'text';
      if (authPassConfirm) authPassConfirm.type = 'text';
      const eb = document.getElementById('eyeBtn');
      if (eb) { eb.setAttribute('aria-pressed', 'true'); eb.setAttribute('aria-label', 'Hide password'); }
      const ebc = document.getElementById('eyeBtnConfirm');
      if (ebc) { ebc.setAttribute('aria-pressed', 'true'); ebc.setAttribute('aria-label', 'Hide re-entered password'); }
      updatePwMeter(suggestedPass);
      checkConfirm();
    });
  }

  if (authEmail) {
    authEmail.addEventListener('input', () => fieldMsg(emailMsg, ''));
  }

  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = authEmail.value.trim();
      const pass = authPass.value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fieldMsg(emailMsg, email ? 'That email address does not look complete — check it and try again.' : 'Enter your email address.');
        authEmail.focus();
        return;
      }
      if (!pass) {
        fieldMsg(passMsg, 'Enter your password.');
        authPass.focus();
        return;
      }
      if (authMode === 'signup') {
        if (!checkConfirm() || pass !== authPassConfirm.value) {
          showAuthNote('Your two passwords do not match — please re-enter the same password in both fields.');
          if (authPassConfirm) authPassConfirm.focus();
          return;
        }
        if (pwScore < 2) {
          fieldMsg(passMsg, 'That password is too weak. Try the passphrase generator above — 4 words + a number + a symbol.');
          authPass.focus();
          return;
        }
      }
      showAuthNote('This is a design preview — sign-in runs on the live Saylient app, so nothing was submitted here.');
    });
  }
  const googleBtn = document.getElementById('googleBtn');
  if (googleBtn) {
    googleBtn.addEventListener('click', () => {
      showAuthNote('This is a design preview — Google sign-in runs on the live Saylient app.');
    });
  }
  const forgotLink = document.getElementById('forgotLink');
  if (forgotLink) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthNote('Password reset lives on the live Saylient app — this preview does not send email.');
    });
  }
  function wireEye(btnId, input, hideLabel, showLabel) {
    const btn = document.getElementById(btnId);
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const showPw = input.type === 'password';
      input.type = showPw ? 'text' : 'password';
      btn.setAttribute('aria-pressed', showPw ? 'true' : 'false');
      btn.setAttribute('aria-label', showPw ? hideLabel : showLabel);
    });
  }
  wireEye('eyeBtn', authPass, 'Hide password', 'Show password');
  wireEye('eyeBtnConfirm', authPassConfirm, 'Hide re-entered password', 'Show re-entered password');

  // Orbit chips + live rewrite card.
  const orbitChipsEl = document.getElementById('orbitChips');
  if (orbitChipsEl) orbitChipsEl.innerHTML = buildOrbitHtml();

  const rwCard = document.getElementById('rewriteCard');
  const rwBefore = document.getElementById('rwBefore');
  const rwAfter = document.getElementById('rwAfter');
  const rwMeta = document.getElementById('rwMeta');
  const rwToneLabel = document.getElementById('rwToneLabel');
  const rwCaret = document.getElementById('rwCaret');
  function rwSetHot(ex) {
    document.querySelectorAll('.orbit-chip').forEach((chip) => {
      const hot =
        chip.getAttribute('data-platform') === ex.key ||
        chip.getAttribute('data-tone-chip') === ex.toneKey;
      chip.classList.toggle('is-hot', hot);
    });
  }
  function rwLoad(i) {
    if (stopped) return;
    const ex = RW_EXAMPLES[i];
    rwMeta.textContent = ex.meta;
    rwToneLabel.textContent = ex.tone;
    rwBefore.textContent = ex.before;
    rwSetHot(ex);
    if (reduced) {
      rwAfter.textContent = ex.after;
      if (rwCaret) rwCaret.style.display = 'none';
      return;
    }
    rwAfter.textContent = '';
    if (rwCaret) rwCaret.style.display = '';
    let n = 0;
    (function type() {
      if (stopped) return;
      n += 1;
      rwAfter.textContent = ex.after.slice(0, n);
      if (n < ex.after.length) {
        later(type, 16);
      } else {
        later(() => {
          rwCard.classList.add('swap');
          later(() => {
            rwCard.classList.remove('swap');
            rwLoad((i + 1) % RW_EXAMPLES.length);
          }, 380);
        }, 1900);
      }
    })();
  }
  if (rwCard && rwBefore && rwAfter) rwLoad(0);

  setAuthMode(initialMode === 'signup' ? 'signup' : 'login');

  return {
    setAuthMode,
    destroy() {
      stopped = true;
      timeouts.forEach((id) => window.clearTimeout(id));
      timeouts.clear();
    },
  };
}
