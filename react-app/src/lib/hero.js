// Hero switch + fanned reply-card stack — ported from the live build's
// app.js. Runs against the hero's rendered DOM (same IDs); call once
// from HomeView. Returns a cleanup function.

export function initHero() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cleanups = [];
  let autoTimer = 0;

  const pvHero = document.getElementById('pvHero');
  const pvSwitch = document.getElementById('pvSwitch');
  const pvSealText = document.getElementById('pvSealText');
  let pvUserTouched = false;

  function pvSetVerified(on) {
    if (!pvHero) return;
    pvHero.classList.toggle('is-verified', on);
    if (pvSwitch) pvSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
    if (pvSealText) {
      pvSealText.textContent = on
        ? 'OFFICIALLY VERIFIED OFFICIALLY VERIFIED '
        : 'READY TO VERIFY READY TO VERIFY ';
    }
  }
  function pvToggle() {
    pvUserTouched = true;
    pvSetVerified(!pvHero.classList.contains('is-verified'));
  }
  if (pvSwitch) {
    pvSwitch.addEventListener('click', pvToggle);
    cleanups.push(() => pvSwitch.removeEventListener('click', pvToggle));
  }
  function onKey(e) {
    if (!pvHero || pvHero.offsetParent === null) return;
    if ((e.key === 'v' || e.key === 'V') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      pvToggle();
    }
  }
  document.addEventListener('keydown', onKey);
  cleanups.push(() => document.removeEventListener('keydown', onKey));
  autoTimer = window.setTimeout(() => {
    if (!pvUserTouched) pvSetVerified(true);
  }, 3000);

  // Fanned reply-card stack: drag or arrow keys cycle the tones.
  const pvStack = document.getElementById('pvStack');
  if (pvStack) {
    const pvCards = Array.prototype.slice.call(pvStack.querySelectorAll('.pv-card'));
    const pvPos = [
      'rotate(-2deg) translate(0px, 0px)',
      'rotate(3.5deg) translate(17px, 13px)',
      'rotate(7.5deg) translate(32px, 24px)',
    ];
    function pvLayout(dragX) {
      pvCards.forEach((card, i) => {
        let t = pvPos[i];
        if (i === 0 && dragX) {
          t = `translate(${dragX}px, 0px) rotate(${-2 + dragX / 28}deg)`;
        }
        card.style.transform = t;
        card.style.zIndex = String(30 - i * 10);
        card.style.opacity = i === 2 ? '.92' : '1';
      });
    }
    function pvCycle(dir) {
      if (dir > 0) pvCards.push(pvCards.shift());
      else pvCards.unshift(pvCards.pop());
      pvLayout(0);
    }
    pvLayout(0);
    let pvDrag = null;
    function onPointerDown(e) {
      pvDrag = { x: e.clientX, dx: 0 };
      const card = pvCards[0];
      const cs = window.getComputedStyle(card).transform;
      card.style.transition = 'none';
      if (cs && cs !== 'none') card.style.transform = cs;
    }
    function onPointerMove(e) {
      if (!pvDrag) return;
      pvDrag.dx = e.clientX - pvDrag.x;
      pvLayout(pvDrag.dx);
    }
    function onPointerUp() {
      if (!pvDrag) return;
      const dx = pvDrag.dx;
      pvDrag = null;
      pvCards[0].style.transition = '';
      if (Math.abs(dx) > 64) pvCycle(dx < 0 ? 1 : -1);
      else pvLayout(0);
    }
    function onStackKey(e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); pvCycle(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); pvCycle(-1); }
    }
    pvStack.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    pvStack.addEventListener('keydown', onStackKey);
    cleanups.push(() => {
      pvStack.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      pvStack.removeEventListener('keydown', onStackKey);
    });
  }

  void reduced;
  return () => {
    window.clearTimeout(autoTimer);
    cleanups.forEach((fn) => fn());
  };
}
