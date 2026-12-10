export default function AboutView({ hidden }) {
  return (
  <div className="view" id="view-about" hidden={hidden}>
    <div className="wrap">
      <div className="page-head">
        <h1>About Saylient AI</h1>
        <p>A tone assistant for the messages people actually struggle with — built as a final-year project, designed like a product.</p>
      </div>
      <section className="section">
        <div className="split">
          <div className="panel neu">
            <h3>Why it exists</h3>
            <p>Most people know what they want to say. The hard part is how it lands — especially in text, where tone is easy to misread and hard to take back.</p>
            <p>Saylient sits between the rough draft and the send button: it rewrites your words in the tone you choose, and then steps aside. You always review. You always send.</p>
          </div>
          <div className="panel neu">
            <h3>How it's built</h3>
            <ul>
              <li>Rule engine for instant, everyday rewrites</li>
              <li>AI model for messages that need real nuance</li>
              <li>Browser extension with a floating panel on any HTTPS page</li>
              <li>Rewrites grounded in Brown & Levinson's politeness theory</li>
            </ul>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="cta-band neu">
          <h2>A calmer way to say it.</h2>
          <p>Try the rewrite demo, or create an account to take Saylient into your own chats.</p>
          <div className="hero-cta">
            <button type="button" className="btn btn-primary" data-nav="login" data-auth-mode="signup">Create free account</button>
            <button type="button" className="btn btn-ghost neu-sm" data-scroll="demo">Try the demo</button>
          </div>
        </div>
      </section>
    </div>
  </div>
  );
}
