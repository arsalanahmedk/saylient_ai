export default function TheoryView({ hidden }) {
  return (
  <div className="view" id="view-theory" hidden={hidden}>
    <div className="wrap">
      <div className="page-head">
        <h1>Politeness theory, in brief</h1>
        <p>A short overview of the research behind Saylient's rewrites — just the ideas that shape every suggestion.</p>
      </div>
      <section className="section">
        <div className="panel neu">
          <h3>The idea in one paragraph</h3>
          <p>Politeness theory (Brown & Levinson, 1987) says every request risks the reader's "face" — their wish to be liked, and to not be imposed on. Saylient keeps your ask intact and softens how it lands, choosing the warmth, hedging or directness that fits the tone you pick. Later work (Watts, 2003) treats politeness as ongoing relational work — which is why Saylient offers tones to choose from, not one fixed rewrite.</p>
        </div>
      </section>
      <section className="section">
        <div className="feat-grid">
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                <path d="M9 9h.01M15 9h.01"></path>
              </svg>
            </div>
            <h3>Face</h3>
            <p>Positive face wants approval; negative face wants freedom from pressure. A good rewrite protects both.</p>
          </article>
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 6H3"></path>
                <path d="M15 12H3"></path>
                <path d="M17 18H3"></path>
              </svg>
            </div>
            <h3>Five strategies</h3>
            <p>From bald-on-record directness to a gentle off-record hint — the theory's five ways to deliver an ask.</p>
          </article>
          <article className="feat neu">
            <div className="feat-icon neu-inset">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path>
              </svg>
            </div>
            <h3>Four tones</h3>
            <p>Professional hedges politely, Friendly adds warmth, Firm stays direct but face-saving, Short trims to the act itself.</p>
          </article>
        </div>
        <p className="demo-note">Overview based on Brown & Levinson (1987), Watts (2003), and Locher & Watts (2005).</p>
      </section>
      <section className="section">
        <div className="cta-band neu">
          <h2>Theory you can feel in one reply.</h2>
          <p>Watch a two-week-overdue invoice reminder turn face-saving in the demo.</p>
          <div className="hero-cta">
            <button type="button" className="btn btn-primary" data-scroll="demo">Try the demo</button>
          </div>
        </div>
      </section>
    </div>
  </div>
  );
}
