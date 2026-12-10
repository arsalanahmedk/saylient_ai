import { useEffect, useRef } from 'react';
import { initLoginPanel } from '../lib/auth.js';

export default function LoginView({ hidden, authMode, modeNonce }) {
  const panelRef = useRef(null);
  useEffect(() => {
    panelRef.current = initLoginPanel(authMode);
    return () => panelRef.current?.destroy();
    // Mount-only: the panel owns its listeners for the page lifetime,
    // exactly like the live build. Mode requests arrive via modeNonce.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    panelRef.current?.setAuthMode(authMode);
  }, [authMode, modeNonce]);
  return (
  <div className="view" id="view-login" hidden={hidden}>
    <section className="login-split">
      <div className="login-left">
        <h2 className="login-brand">Saylient</h2>
        <p className="login-tag">Rough drafts in, polished replies out — in the tone you choose, on the apps you already use.</p>
        <div className="orbit-stage" aria-hidden="true">
          <div id="orbitChips"></div>
          <div className="rewrite-card" id="rewriteCard">
            <div className="rw-head">
              <span className="rw-live">
                <i></i>
                Live rewrite
              </span>
              <span className="rw-meta" id="rwMeta">Gmail · Professional</span>
            </div>
            <div className="rw-block rw-before">
              <small>Before</small>
              <p id="rwBefore"></p>
            </div>
            <div className="rw-block rw-after">
              <small>
                After ·
                <span id="rwToneLabel">Professional</span>
              </small>
              <p>
                <span id="rwAfter"></span>
                <span className="caret" id="rwCaret"></span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-form-col">
          <h2 id="authTitle">Welcome back</h2>
          <p className="sub" id="authSub">Sign in to your account</p>
          <button type="button" className="btn btn-ghost neu-sm login-google" id="googleBtn">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.58v2.97h3.87c2.26-2.09 3.57-5.16 3.57-8.74z"></path>
              <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-2.97c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.07A11.99 11.99 0 0 0 12 24z"></path>
              <path fill="#FBBC05" d="M5.27 14.31A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.58.38-2.31V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.07z"></path>
              <path fill="#EA4335" d="M12 4.73c1.76 0 3.35.61 4.6 1.8l3.44-3.44A11.98 11.98 0 0 0 12 0 11.99 11.99 0 0 0 1.29 6.62l3.98 3.07C6.22 6.84 8.87 4.73 12 4.73z"></path>
            </svg>
                            Continue with Google
          </button>
          <div className="login-divider" aria-hidden="true">or</div>
          <form id="authForm" novalidate>
            <div className="auth-field" id="nameField" hidden>
              <label htmlFor="authName">Full name</label>
              <div className="input-wrap">
                <input className="auth-input" id="authName" type="text" autocomplete="name" placeholder="Your name" />
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="authEmail">
                Email
                <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap">
                <input className="auth-input" id="authEmail" type="email" autocomplete="email" placeholder="you@example.com" required />
              </div>
              <p className="field-msg" id="emailMsg" role="status"></p>
            </div>
            <div className="auth-field">
              <label htmlFor="authPass">
                Password
                <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap">
                <input className="auth-input" id="authPass" type="password" autocomplete="current-password" placeholder="Your password" required />
                <button type="button" className="eye-btn" id="eyeBtn" aria-label="Show password" aria-pressed="false">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
              </div>
              <p className="field-msg" id="passMsg" role="status"></p>
            </div>
            <div className="pw-meter neu-inset" id="pwMeter" hidden>
              <div className="pw-bar-wrap" aria-hidden="true">
                <div className="pw-bar" id="pwBar"></div>
              </div>
              <div className="pw-meta">
                <b id="pwLabel">Start typing a password</b>
                <span id="pwEntropy"></span>
              </div>
              <p className="pw-tip" id="pwTip">NLP tip: a passphrase of 4+ real words — like a tiny sentence — is both stronger and easier to remember than random symbols.</p>
              <ul className="pw-checks" id="pwChecks">
                <li data-check="len">12+ characters</li>
                <li data-check="words">3+ words / passphrase</li>
                <li data-check="mix">Upper, lower, number & symbol</li>
                <li data-check="clean">No common or repeated pattern</li>
              </ul>
              <div className="pw-gen-row">
                <button type="button" className="pw-gen-btn" id="genPassBtn">Generate a strong passphrase</button>
                <span className="pw-gen-note">4 random words + number + symbol</span>
              </div>
              <div className="pw-suggestion neu-sm" id="pwSuggestion">
                <code id="pwSuggestionText"></code>
                <p>Built from natural words, so you can picture it as a little story and remember it. Only you see this — it is generated in your browser and never sent anywhere.</p>
                <button type="button" className="pw-use-btn" id="usePassBtn">Use this passphrase</button>
              </div>
            </div>
            <div className="auth-field" id="confirmField" hidden>
              <label htmlFor="authPassConfirm">
                Re-enter password
                <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap">
                <input className="auth-input" id="authPassConfirm" type="password" autocomplete="new-password" placeholder="Type your password again" />
                <button type="button" className="eye-btn" id="eyeBtnConfirm" aria-label="Show re-entered password" aria-pressed="false">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
              </div>
              <p className="field-msg" id="confirmMsg" role="status"></p>
            </div>
            <div className="auth-row" id="authRow">
              <label className="remember">
                <input type="checkbox" id="rememberMe" />
                 Remember me
              </label>
              <a className="auth-link" href="#" id="forgotLink">Forgot password?</a>
            </div>
            <button type="submit" className="btn btn-primary auth-submit" id="authSubmit">Sign in</button>
          </form>
          <div className="preview-note" id="authNote" role="status"></div>
          <p className="auth-switch">
            <span id="switchText">Don't have an account?</span>
            <button type="button" id="switchMode">Create one</button>
          </p>
        </div>
      </div>
    </section>
  </div>
  );
}
