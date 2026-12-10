// Pushpin Tear Footer — ported 1:1 from the live build's vanilla
// implementation (app.js, second IIFE). Saylient props: seed 23, sheet
// #FF5F00, paper pale Glacier tint, Asia/Karachi clock. Runs against
// the footer's rendered DOM (same IDs); call once from Footer, and
// call the returned cleanup when the footer unmounts.

const RIDGE_N = 84;
const START = 1.06;
const FLAPS = 6;

function clamp01(v) {
  return Number.isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0;
}

function rng(seed) {
  let a = (Number.isFinite(seed) ? Math.floor(seed) : 0) >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const XS = (() => {
  const r = rng(911);
  const out = [];
  for (let i = 0; i < RIDGE_N; i++) {
    const u = i / (RIDGE_N - 1);
    const j = i > 0 && i < RIDGE_N - 1 ? (r() - 0.5) * (0.8 / RIDGE_N) : 0;
    out.push(-0.02 + u * 1.04 + j);
  }
  return out;
})();

function ridgeFloor(x) {
  const d = Math.abs(x - 0.5);
  if (d < 0.13) return 0.39;
  if (d < 0.25) return 0.43;
  return 0.5;
}

function makeTear(seed, n) {
  n = n || RIDGE_N;
  const r = rng(seed);
  const ph = [r() * 6.283, r() * 6.283, r() * 6.283];
  const ys = [], rim = [], lag = [];
  for (let i = 0; i < n; i++) {
    const x = XS[Math.min(i, XS.length - 1)];
    const d = Math.min(1, Math.abs(x - 0.5) * 2);
    const base = 0.43 + 0.3 * Math.pow(d, 1.35);
    const wander =
      (0.022 * Math.sin(x * 7 + ph[0]) +
        0.016 * Math.sin(x * 13 + ph[1]) +
        0.01 * Math.sin(x * 29 + ph[2])) *
      (0.45 + 0.55 * d);
    const spike = r() < 0.16 ? 2.3 : 1;
    const jag = (r() - 0.5) * 0.022 * spike;
    ys.push(Math.min(0.8, Math.max(ridgeFloor(x), base + wander + jag)));
    rim.push(1.2 + r() * 3.6);
    lag.push(Math.min(0.48, d * 0.4 + 0.04 + 0.03 * Math.sin(x * 23 + ph[1]) + r() * 0.012));
  }
  const slots = [0.05, 0.19, 0.33, 0.67, 0.81, 0.95];
  const up = r() < 0.5 ? [2, 4] : [1, 3];
  const flaps = slots.map((slot, k) => {
    const fx = slot + (r() - 0.5) * 0.05;
    const span = 3 + Math.floor(r() * 5);
    const at = Math.max(0, Math.min(n - 1 - span, Math.round(fx * (n - 1))));
    const dir = up.indexOf(k) !== -1 ? -1 : 1;
    const outer = k === 0 || k === slots.length - 1;
    const len = dir < 0 ? 0.022 + r() * 0.022 : outer ? 0.085 + r() * 0.04 : 0.045 + r() * 0.05;
    return { at, span, len, skew: (r() - 0.5) * 1.1, dir, jag: [r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5] };
  });
  return { ys, rim, lag, flaps };
}

function easeTear(t) {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  const c1 = 0.9;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeInOut(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function introYs(tear, t) {
  return tear.ys.map((y, i) => START + (y - START) * easeTear((t - tear.lag[i]) / 0.5));
}

function morphYs(from, to, t) {
  return to.ys.map((y, i) => {
    const a = from[i] != null ? from[i] : y;
    return a + (y - a) * easeInOut((t - to.lag[i] * 0.6) / 0.6);
  });
}

function flapOpen(tear, f, t) {
  return easeTear((t - tear.lag[f.at] - 0.18) / 0.32);
}

function flapPoly(ys, f, W, H, open) {
  const b = Math.min(ys.length - 1, f.at + f.span);
  const top = [];
  for (let k = f.at; k <= b; k++) top.push([XS[k] * W, ys[k] * H]);
  const A = top[0], B = top[top.length - 1];
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
  const L = f.len * H * Math.max(0, open);
  const tip = [mx + f.skew * L, my + f.dir * L];
  function side(P, Q, j0, j1) {
    const dx = Q[0] - P[0], dy = Q[1] - P[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    return [
      [P[0] + dx / 3 + nx * j0 * 0.22 * L, P[1] + dy / 3 + ny * j0 * 0.22 * L],
      [P[0] + (dx * 2) / 3 + nx * j1 * 0.22 * L, P[1] + (dy * 2) / 3 + ny * j1 * 0.22 * L],
    ];
  }
  return top.concat(side(B, tip, f.jag[0], f.jag[1]), [tip], side(tip, A, f.jag[2], f.jag[3]));
}

function n1(v) {
  return Math.round(v * 10) / 10;
}

function polyD(pts) {
  return pts.length ? 'M' + pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L') + 'Z' : '';
}

function sheetD(ys, W, H, off) {
  let d = `M-20 -20L${W + 20} -20`;
  for (let i = ys.length - 1; i >= 0; i--) {
    d += `L${n1(XS[i] * W)} ${n1(ys[i] * H - (off ? off[i] : 0))}`;
  }
  return d + 'Z';
}

export function initTearFooter(root) {
  if (!root) return () => {};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = document.getElementById('tpfStage');
  const sheetPath = document.getElementById('tpfs');
  const rimPath = document.getElementById('tpfRim');
  const flapsG = document.getElementById('tpfFlapsG');
  const pinBtn = document.getElementById('tpfPin');
  let timers = [];
  const cleanups = [];
  function later(fn, ms) {
    timers.push(window.setTimeout(fn, ms));
  }

  const flapEls = [], gradEls = [];
  (() => {
    const NS = 'http://www.w3.org/2000/svg';
    for (let k = 0; k < FLAPS * 2; k++) {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('fill', `url(#tpffg${k})`);
      flapsG.appendChild(path);
      flapEls.push(path);
      gradEls.push(document.getElementById(`tpffg${k}`));
    }
  })();

  (() => {
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 160;
      const g = c.getContext('2d');
      if (!g) return;
      const img = g.createImageData(160, 160);
      const r = rng(42);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = r() < 0.5 ? 0 : 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = Math.floor(r() * 46);
      }
      g.putImageData(img, 0, 0);
      const url = c.toDataURL();
      const image = document.getElementById('tpfGrainImg');
      if (image) image.setAttribute('href', url);
      const gp = document.getElementById('tpfGrainPaper');
      const gs = document.getElementById('tpfGrainSheet');
      if (gp) gp.style.display = '';
      if (gs) gs.style.display = '';
    } catch (e) { /* grain is decorative */ }
  })();

  const s = {
    W: 0, H: 0, tear: makeTear(23), prev: null, from: [], ys: [],
    mode: 'wait', t0: 0, dur: 1, raf: 0, px: -1e4, py: -1e4,
    lift: [0, 0, 0, 0, 0, 0], busy: false, seed: 23,
  };

  function frame(now) {
    s.raf = 0;
    const { W, H, tear } = s;
    if (!W || !H) return;
    let busy = false, ys;
    let open = [1, 1, 1, 1, 1, 1];
    const openOld = [0, 0, 0, 0, 0, 0];
    if (s.mode === 'wait') {
      ys = tear.ys.map(() => START);
      open = [0, 0, 0, 0, 0, 0];
    } else if (s.mode === 'intro') {
      const p1 = (now - s.t0) / s.dur;
      ys = introYs(tear, Math.min(1, p1));
      tear.flaps.forEach((f, idx) => { open[idx] = flapOpen(tear, f, Math.min(1, p1)); });
      if (p1 >= 1) s.mode = 'rest';
      else busy = true;
    } else if (s.mode === 'morph') {
      const p2 = (now - s.t0) / s.dur;
      ys = morphYs(s.from, tear, Math.min(1, p2));
      open = open.map(() => easeTear((p2 - 0.5) / 0.5));
      for (let i = 0; i < openOld.length; i++) openOld[i] = 1 - easeInOut(p2 / 0.35);
      if (p2 >= 1) s.mode = 'rest';
      else busy = true;
    } else {
      ys = tear.ys;
    }
    s.ys = ys;
    tear.flaps.forEach((f, idx) => {
      const b = Math.min(ys.length - 1, f.at + f.span);
      const mx = ((XS[f.at] + XS[b]) / 2) * W;
      const my = ((ys[f.at] + ys[b]) / 2) * H;
      const target = reduced ? 0 : clamp01(1 - Math.hypot(s.px - mx, s.py - my) / (0.2 * Math.max(W, 520)));
      s.lift[idx] += (target - s.lift[idx]) * 0.14;
      if (Math.abs(target - s.lift[idx]) > 0.003) busy = true;
      open[idx] *= 1 + 0.32 * s.lift[idx];
    });
    if (sheetPath) sheetPath.setAttribute('d', sheetD(ys, W, H, tear.rim));
    if (rimPath) rimPath.setAttribute('d', sheetD(ys, W, H));
    function draw(idx, f, o) {
      const el = flapEls[idx], g = gradEls[idx];
      if (!el || !g) return;
      if (!f || o < 0.01) { el.setAttribute('d', ''); return; }
      const pts = flapPoly(ys, f, W, H, o);
      el.setAttribute('d', polyD(pts));
      const b = Math.min(ys.length - 1, f.at + f.span);
      const tip = pts[f.span + 3];
      g.setAttribute('x1', String(((XS[f.at] + XS[b]) / 2) * W));
      g.setAttribute('y1', String(((ys[f.at] + ys[b]) / 2) * H));
      g.setAttribute('x2', String(tip[0]));
      g.setAttribute('y2', String(tip[1]));
    }
    for (let k = 0; k < FLAPS; k++) {
      draw(k, tear.flaps[k], open[k]);
      draw(FLAPS + k, s.prev ? s.prev.flaps[k] : null, openOld[k]);
    }
    if (busy) s.raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!s.raf && typeof requestAnimationFrame !== 'undefined') s.raf = requestAnimationFrame(frame);
  }

  let ro = null;
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(() => {
      s.W = root.clientWidth;
      s.H = root.clientHeight;
      if (svg) {
        svg.setAttribute('width', String(s.W));
        svg.setAttribute('height', String(s.H));
        svg.setAttribute('viewBox', `0 0 ${s.W} ${s.H}`);
      }
      kick();
    });
    ro.observe(root);
    cleanups.push(() => ro.disconnect());
  } else {
    s.W = root.clientWidth;
    s.H = root.clientHeight;
    kick();
  }

  let stage = 0;
  function startAssembly() {
    if (stage > 0) return;
    if (reduced) {
      stage = 3;
      root.classList.add('s1', 's2', 's3');
      s.mode = 'rest';
      kick();
      return;
    }
    stage = 1;
    root.classList.add('s1');
    later(() => { stage = 2; root.classList.add('s2'); }, 640);
    later(() => {
      root.classList.add('is-hit');
      stage = 3;
      root.classList.add('s3');
      s.mode = 'intro';
      s.t0 = performance.now();
      s.dur = 1550;
      kick();
    }, 1140);
    later(() => { root.classList.remove('is-hit'); }, 1480);
  }
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { startAssembly(); io.disconnect(); } });
    }, { threshold: 0.22 });
    io.observe(root);
    cleanups.push(() => io.disconnect());
  } else {
    startAssembly();
  }

  function onPointerMove(e) {
    if (reduced) return;
    const r = root.getBoundingClientRect();
    s.px = e.clientX - r.left;
    s.py = e.clientY - r.top;
    const tilt = Math.max(-9, Math.min(9, (s.px / r.width - 0.5) * 18));
    if (pinBtn) pinBtn.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);
    kick();
  }
  function onPointerLeave() {
    s.px = s.py = -1e4;
    if (pinBtn) pinBtn.style.setProperty('--tilt', '0deg');
    kick();
  }
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerleave', onPointerLeave);
  cleanups.push(() => {
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerleave', onPointerLeave);
  });

  function repin() {
    if (stage < 3) return;
    if (s.busy) {
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
      if (pinBtn) pinBtn.setAttribute('data-pin', 'idle');
      s.busy = false;
    }
    const next = s.seed + 1;
    function swap() {
      s.seed = next;
      s.prev = s.tear;
      s.from = s.ys.length ? s.ys : s.tear.ys;
      s.tear = makeTear(next);
    }
    if (reduced) {
      swap();
      s.prev = null;
      s.mode = 'rest';
      kick();
      return;
    }
    s.busy = true;
    if (pinBtn) pinBtn.setAttribute('data-pin', 'lift');
    later(() => {
      swap();
      s.mode = 'morph';
      s.t0 = performance.now();
      s.dur = 1150;
      kick();
    }, 300);
    later(() => { if (pinBtn) pinBtn.setAttribute('data-pin', 'stab'); }, 1280);
    later(() => {
      if (pinBtn) pinBtn.setAttribute('data-pin', 'idle');
      s.busy = false;
    }, 1720);
  }
  if (pinBtn) {
    pinBtn.addEventListener('click', repin);
    cleanups.push(() => pinBtn.removeEventListener('click', repin));
  }

  const topBtn = document.getElementById('tpfTop');
  function onTop() {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
  if (topBtn) {
    topBtn.addEventListener('click', onTop);
    cleanups.push(() => topBtn.removeEventListener('click', onTop));
  }

  let clockInterval = 0;
  (() => {
    const el = document.getElementById('tpfClock');
    if (!el) return;
    let f;
    try {
      f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Karachi' });
    } catch (e) {
      f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    }
    function tick() {
      const parts = f.format(new Date()).split(':');
      el.innerHTML = `PKT ${parts[0] || '--'}<i aria-hidden="true">:</i>${parts[1] || '--'}`;
    }
    tick();
    clockInterval = window.setInterval(tick, 10000);
  })();

  function onDocClick(e) {
    const g = e.target.closest ? e.target.closest('[data-goto]') : null;
    if (!g || !root.contains(g)) return;
    const target = document.getElementById(g.getAttribute('data-goto'));
    if (!target) return;
    setTimeout(() => {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }, 90);
  }
  document.addEventListener('click', onDocClick);
  cleanups.push(() => document.removeEventListener('click', onDocClick));

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    if (s.raf) cancelAnimationFrame(s.raf);
    if (clockInterval) window.clearInterval(clockInterval);
    cleanups.forEach((fn) => fn());
  };
}
