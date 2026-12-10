export default function FeaturesView({ hidden }) {
  return (
  <div className="view" id="view-features" hidden={hidden}>
    <div className="wrap">
      <div className="page-head">
        <h1>Everything Saylient does</h1>
        <p>One small panel, four tones, and a model that understands what your message is trying to do — before it fixes how it sounds.</p>
      </div>
      <section className="section">
        <div className="section-head">
          <h2>The four tones</h2>
          <p>Every rewrite keeps your facts and changes only the delivery.</p>
        </div>
        <div className="feat-grid">
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="7" width="20" height="14" rx="2"></rect>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
              </svg>
            </div>
            <h3>Professional</h3>
            <p>Clear, courteous and complete. For clients, managers and anyone you invoice.</p>
          </article>
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                <path d="M9 9h.01M15 9h.01"></path>
              </svg>
            </div>
            <h3>Friendly</h3>
            <p>Warm and easy-going, with the ask still unmistakable. For teammates and regulars.</p>
          </article>
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="5" r="3"></circle>
                <path d="M12 22V8"></path>
                <path d="M5 12H2a10 10 0 0 0 20 0h-3"></path>
              </svg>
            </div>
            <h3>Firm</h3>
            <p>Direct about deadlines and consequences, without crossing into rude. For the second reminder.</p>
          </article>
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
            </div>
            <h3>Short</h3>
            <p>The same message, half the words. For busy chats where long replies get skipped.</p>
          </article>
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="6"></circle>
                <circle cx="12" cy="12" r="2"></circle>
              </svg>
            </div>
            <h3>Understands intent</h3>
            <p>Reminders, apologies, follow-ups, requests and more — the rewrite fits what the message is for.</p>
          </article>
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 6H3"></path>
                <path d="M15 12H3"></path>
                <path d="M17 18H3"></path>
              </svg>
            </div>
            <h3>2,000 characters</h3>
            <p>Room for a full email, not just a one-liner. The counter keeps you inside the limit as you type.</p>
          </article>
        </div>
      </section>
      <section className="section" id="extension">
        <div className="section-head">
          <h2>Works where you already talk</h2>
          <p>The browser extension floats one small panel over 14 apps — social chats in the morning, client work in the afternoon.</p>
        </div>
        <div className="chip-row" id="appsRow"></div>
      </section>
      <section className="section">
        <div className="split">
          <div className="panel neu">
            <h3>Two engines, one answer</h3>
            <p>Most drafts are handled by a fast rule engine — slang expanded, casing fixed, greetings and sign-offs added. It answers instantly and needs no connection.</p>
            <p>When a message carries real tension — a complaint, a negotiation, a delicate apology — the AI model takes over, choosing face-saving wording from politeness theory.</p>
          </div>
          <div className="panel neu">
            <h3>Control is the feature</h3>
            <ul>
              <li>Suggestions only — Saylient never sends for you</li>
              <li>Edit the polished reply before you use it</li>
              <li>Switch tone and re-polish as many times as you like</li>
              <li>Works on drafts up to 2,000 characters</li>
            </ul>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="cta-band neu">
          <h2>See it on your own words.</h2>
          <p>The demo runs the same four tones on any draft you type.</p>
          <div className="hero-cta">
            <button type="button" className="btn btn-primary" data-scroll="demo">Open the demo</button>
            <button type="button" className="btn btn-ghost neu-sm" data-nav="theory">Read the theory</button>
          </div>
        </div>
      </section>
    </div>
  </div>
  );
}
