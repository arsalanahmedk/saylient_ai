import { useCallback, useEffect, useRef, useState } from 'react';
import Nav from './components/Nav.jsx';
import HomeView from './components/HomeView.jsx';
import FeaturesView from './components/FeaturesView.jsx';
import TheoryView from './components/TheoryView.jsx';
import AboutView from './components/AboutView.jsx';
import DashboardView from './components/DashboardView.jsx';
import LoginView from './components/LoginView.jsx';
import Footer from './components/Footer.jsx';

const VIEWS = ['home', 'features', 'theory', 'about', 'dashboard', 'login'];
const THEME_KEY = 'saylient-theme';

const ENTER_SEL =
  '.page-head, .section-head, .feat, .panel, .step, .faq, .stat, .cta-band, .demo, .chip-row, .login-left, .login-right, .dash-head, .dash-subrow, .dash-kpi, .dash-chart-card, .dash-table-card';
const ENTER_DELAYS = [0, 70, 150, 210, 290, 350, 420, 470];

function initialView() {
  const h = (window.location.hash || '').replace('#/', '').replace('#', '');
  return VIEWS.indexOf(h) !== -1 ? h : 'home';
}

function initialTheme() {
  const t = document.documentElement.getAttribute('data-theme');
  if (t === 'dark' || t === 'light') return t;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [view, setView] = useState(initialView);
  const [theme, setTheme] = useState(initialTheme);
  const [authMode, setAuthMode] = useState('login');
  const [modeNonce, setModeNonce] = useState(0);
  const viewRef = useRef(view);
  viewRef.current = view;
  const revealIO = useRef(null);
  const countIO = useRef(null);

  const navigate = useCallback((name, opts = {}) => {
    if (VIEWS.indexOf(name) === -1) name = 'home';
    if (opts.authMode) {
      setAuthMode(opts.authMode);
      setModeNonce((n) => n + 1);
    }
    setView(name);
    try {
      history.replaceState(null, '', `#/${name}`);
    } catch (e) { /* hash update is cosmetic */ }
    window.scrollTo(0, 0);
  }, []);

  const scrollToId = useCallback(
    (id) => {
      navigate('home');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'auto'
              : 'smooth',
            block: 'start',
          });
        }
      }, 40);
    },
    [navigate],
  );

  // Document-level navigation delegation — same contract as the live
  // build: any [data-nav] / [data-scroll] control in any view works,
  // including footer links and CTAs rendered by the ported markup.
  useEffect(() => {
    function onClick(e) {
      const navEl = e.target.closest ? e.target.closest('[data-nav]') : null;
      if (navEl) {
        e.preventDefault();
        const mode = navEl.getAttribute('data-auth-mode');
        navigate(navEl.getAttribute('data-nav'), mode ? { authMode: mode } : {});
        return;
      }
      const scEl = e.target.closest ? e.target.closest('[data-scroll]') : null;
      if (scEl) {
        e.preventDefault();
        scrollToId(scEl.getAttribute('data-scroll'));
      }
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate, scrollToId]);

  // Theme: apply + persist; follow the OS only while nothing is saved.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* private mode */ }
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    function onChange(e) {
      let saved = null;
      try {
        saved = window.localStorage.getItem(THEME_KEY);
      } catch (err) { /* ignore */ }
      if (!saved) setTheme(e.matches ? 'dark' : 'light');
    }
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else if (mq.removeListener) mq.removeListener(onChange);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  // Scroll reveals, count-up + per-view entrance — ported from app.js.
  // Runs on every view switch (and once on mount), like show() did.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pending = document.querySelectorAll('.reveal:not(.in)');
    if (reduced || !('IntersectionObserver' in window)) {
      pending.forEach((el) => el.classList.add('in'));
    } else {
      if (!revealIO.current) {
        revealIO.current = new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting) {
                en.target.classList.add('in');
                revealIO.current.unobserve(en.target);
              }
            });
          },
          { threshold: 0.12 },
        );
      }
      pending.forEach((el) => revealIO.current.observe(el));
    }

    const counters = document.querySelectorAll('[data-count]:not([data-done])');
    counters.forEach((el) => el.setAttribute('data-done', '1'));
    if (reduced || !('IntersectionObserver' in window)) {
      counters.forEach((el) => {
        el.textContent = Number(el.getAttribute('data-count')).toLocaleString('en-US');
      });
    } else {
      if (!countIO.current) {
        countIO.current = new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              if (!en.isIntersecting) return;
              countIO.current.unobserve(en.target);
              const target = Number(en.target.getAttribute('data-count'));
              let t0 = null;
              function tick(ts) {
                if (!t0) t0 = ts;
                const p = Math.min((ts - t0) / 1300, 1);
                en.target.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
                if (p < 1) requestAnimationFrame(tick);
              }
              requestAnimationFrame(tick);
            });
          },
          { threshold: 0.4 },
        );
      }
      counters.forEach((el) => countIO.current.observe(el));
    }

    // Entrance stagger for non-home views.
    if (!reduced && view !== 'home') {
      const viewEl = document.getElementById(`view-${view}`);
      // Views keep their live-build ids via wrapper below.
      const scoped = viewEl || document;
      const items = scoped.querySelectorAll(ENTER_SEL);
      items.forEach((el) => {
        el.classList.remove('enter-item');
        el.style.removeProperty('--enter-delay');
      });
      void scoped.offsetWidth;
      items.forEach((el, i) => {
        const d = i < ENTER_DELAYS.length ? ENTER_DELAYS[i] : 500;
        el.style.setProperty('--enter-delay', `${d}ms`);
        el.classList.add('enter-item');
      });
    }
  }, [view]);

  return (
    <>
      <Nav view={view} theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <HomeView hidden={view !== 'home'} />
        <FeaturesView hidden={view !== 'features'} />
        <TheoryView hidden={view !== 'theory'} />
        <AboutView hidden={view !== 'about'} />
        <DashboardView hidden={view !== 'dashboard'} />
        <LoginView hidden={view !== 'login'} authMode={authMode} modeNonce={modeNonce} />
      </main>
      <Footer />
    </>
  );
}
