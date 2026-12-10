export default function Nav({ view, theme, onToggleTheme }) {
  const current = (name) => (view === name ? 'page' : undefined);
  const isDark = theme === 'dark';
  return (
  <nav className="nav" aria-label="Main">
    <div className="nav-in">
      <a className="brand-lock" href="#/home" data-nav="home">
        <span className="brand-mark neu-sm" aria-hidden="true">S</span>
        <span className="brand">
          Saylient AI
          <small>TONE ASSISTANT FOR EVERY CHAT</small>
        </span>
      </a>
      <div className="nav-links">
        <button type="button" className="nav-link" data-nav="home" aria-current={current('home')}>Home</button>
        <button type="button" className="nav-link" data-nav="features" aria-current={current('features')}>Features</button>
        <button type="button" className="nav-link" data-nav="theory" aria-current={current('theory')}>Theory</button>
        <button type="button" className="nav-link" data-nav="about" aria-current={current('about')}>About</button>
        <button type="button" className="nav-link" data-nav="dashboard" aria-current={current('dashboard')}>Dashboard</button>
      </div>
      <button type="button" className="theme-toggle" id="themeToggle" onClick={onToggleTheme} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={isDark ? 'true' : 'false'} title="Switch between dark and light mode">
        <svg className="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
        <svg className="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4"></circle>
          <path d="M12 2v2"></path>
          <path d="M12 20v2"></path>
          <path d="m4.93 4.93 1.41 1.41"></path>
          <path d="m17.66 17.66 1.41 1.41"></path>
          <path d="M2 12h2"></path>
          <path d="M20 12h2"></path>
          <path d="m6.34 17.66-1.41 1.41"></path>
          <path d="m19.07 4.93-1.41 1.41"></path>
        </svg>
        <span className="theme-label label-dark">Dark</span>
        <span className="theme-label label-light">Light</span>
      </button>
      <button type="button" className="btn btn-primary nav-cta" data-nav="login">Log in</button>
    </div>
  </nav>
  );
}
