      (function () {
        'use strict';
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        /* ============ App data ============ */
        var APPS = ['WhatsApp', 'Gmail', 'Upwork', 'Fiverr', 'LinkedIn', 'Slack', 'Teams'];
        var SECONDARY_APPS = ['Slack', 'Teams'];

        var mqTrack = document.getElementById('mqTrack');
        if (mqTrack) {
          var html = '';
          for (var r = 0; r < 2; r++) {
            APPS.forEach(function (a) { html += '<span class="mq-chip neu-sm">' + a + '</span>'; });
          }
          mqTrack.innerHTML = html;
          if (reduced) { mqTrack.style.animation = 'none'; }
        }
        var appsRow = document.getElementById('appsRow');
        if (appsRow) {
          appsRow.innerHTML = APPS.map(function (a) { var sec = SECONDARY_APPS.indexOf(a) !== -1; return '<span class="pill-chip neu-sm' + (sec ? ' pill-chip-secondary' : '') + '"' + (sec ? ' title="Secondary option"' : '') + '>' + a + (sec ? ' · also works' : '') + '</span>'; }).join('');
        }

        /* ============ Router ============ */
        var VIEWS = ['home', 'features', 'theory', 'about', 'dashboard', 'login'];

        /* Per-view entrance: when a non-home view opens, its headings,
           cards, panels and text rise in with a staggered fade — the
           same calm motion as the home hero. Classes are stripped and
           re-applied on every switch, so the animation replays each
           time the page is opened. Home keeps its own hero entrance
           and scroll reveals. Skipped entirely for reduced motion. */
        var ENTER_SEL = '.page-head, .section-head, .feat, .panel, .step, .faq, .stat, .cta-band, .demo, .chip-row, .login-left, .login-right, .dash-head, .dash-subrow, .dash-kpi, .dash-chart-card, .dash-table-card';
        /* Entrance stagger is weighted by importance, not a uniform
           metronome: the page head lands first, then cards in
           reading order with uneven gaps, and the total delay is
           capped at 500ms so a view never feels gated. */
        var ENTER_DELAYS = [0, 70, 150, 210, 290, 350, 420, 470];
        function animateView(name) {
          if (reduced || name === 'home') { return; }
          var viewEl = document.getElementById('view-' + name);
          if (!viewEl) { return; }
          var items = viewEl.querySelectorAll(ENTER_SEL);
          items.forEach(function (el) {
            el.classList.remove('enter-item');
            el.style.removeProperty('--enter-delay');
          });
          void viewEl.offsetWidth;
          items.forEach(function (el, i) {
            var d = i < ENTER_DELAYS.length ? ENTER_DELAYS[i] : 500;
            el.style.setProperty('--enter-delay', d + 'ms');
            el.classList.add('enter-item');
          });
        }
        function show(name, skipHash) {
          if (VIEWS.indexOf(name) === -1) { name = 'home'; }
          VIEWS.forEach(function (v) {
            var el = document.getElementById('view-' + v);
            if (el) { el.hidden = v !== name; }
          });
          document.querySelectorAll('.nav-link[data-nav]').forEach(function (b) {
            if (b.getAttribute('data-nav') === name) { b.setAttribute('aria-current', 'page'); }
            else { b.removeAttribute('aria-current'); }
          });
          window.scrollTo(0, 0);
          if (!skipHash) {
            try { history.replaceState(null, '', '#/' + name); } catch (e) {}
          }
          initReveals();
          animateView(name);
        }
        function scrollToId(id) {
          show('home');
          setTimeout(function () {
            var el = document.getElementById(id);
            if (el) { el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }
          }, 40);
        }
        document.addEventListener('click', function (e) {
          var navEl = e.target.closest('[data-nav]');
          if (navEl) {
            e.preventDefault();
            var mode = navEl.getAttribute('data-auth-mode');
            if (mode) { setAuthMode(mode); }
            show(navEl.getAttribute('data-nav'));
            return;
          }
          var scEl = e.target.closest('[data-scroll]');
          if (scEl) { e.preventDefault(); scrollToId(scEl.getAttribute('data-scroll')); }
        });
        var startHash = (location.hash || '').replace('#/', '').replace('#', '');
        if (VIEWS.indexOf(startHash) !== -1 && startHash !== 'home') { show(startHash, true); }

        /* ============ Provably hero — headline switch + colour wave ============
           The hero starts fully monochrome. The switch inside the
           headline ("p[switch]lite.") flips .is-verified on the hero:
           Glacier Blue wash fades in, the primary CTA turns solid
           Safety Orange, badge / seals / pills take colour. One auto-demo
           flip fires a few seconds after load unless the user has
           already toggled; click and the V key toggle it back and
           forth, fully reversible. */
        var pvHero = document.getElementById('pvHero');
        var pvSwitch = document.getElementById('pvSwitch');
        var pvSealText = document.getElementById('pvSealText');
        var pvUserTouched = false;
        function pvSetVerified(on) {
          if (!pvHero) { return; }
          pvHero.classList.toggle('is-verified', on);
          if (pvSwitch) { pvSwitch.setAttribute('aria-checked', on ? 'true' : 'false'); }
          if (pvSealText) { pvSealText.textContent = on ? 'OFFICIALLY VERIFIED OFFICIALLY VERIFIED ' : 'READY TO VERIFY READY TO VERIFY '; }
        }
        function pvToggle() {
          pvUserTouched = true;
          pvSetVerified(!pvHero.classList.contains('is-verified'));
        }
        if (pvSwitch) { pvSwitch.addEventListener('click', pvToggle); }
        document.addEventListener('keydown', function (e) {
          if (!pvHero || pvHero.offsetParent === null) { return; }
          if ((e.key === 'v' || e.key === 'V') && !e.metaKey && !e.ctrlKey && !e.altKey) {
            var t = e.target;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) { return; }
            pvToggle();
          }
        });
        setTimeout(function () { if (!pvUserTouched) { pvSetVerified(true); } }, 3000);

        /* ============ Provably hero — fanned reply-card stack ============
           Drag the front card sideways (or focus the stack and use
           the arrow keys) to cycle the three tone cards; releasing
           below the threshold springs the card back into place. */
        var pvStack = document.getElementById('pvStack');
        if (pvStack) {
          var pvCards = Array.prototype.slice.call(pvStack.querySelectorAll('.pv-card'));
          var pvPos = [
            'rotate(-2deg) translate(0px, 0px)',
            'rotate(3.5deg) translate(17px, 13px)',
            'rotate(7.5deg) translate(32px, 24px)'
          ];
          function pvLayout(dragX) {
            pvCards.forEach(function (card, i) {
              var t = pvPos[i];
              if (i === 0 && dragX) { t = 'translate(' + dragX + 'px, 0px) rotate(' + (-2 + dragX / 28) + 'deg)'; }
              card.style.transform = t;
              card.style.zIndex = String(30 - i * 10);
              card.style.opacity = i === 2 ? '.92' : '1';
            });
          }
          function pvCycle(dir) {
            if (dir > 0) { pvCards.push(pvCards.shift()); }
            else { pvCards.unshift(pvCards.pop()); }
            pvLayout(0);
          }
          pvLayout(0);
          var pvDrag = null;
          pvStack.addEventListener('pointerdown', function (e) {
            pvDrag = { x: e.clientX, dx: 0 };
            /* Freeze the front card exactly where it is — even
               mid-cycle — so the drag starts from its current
               position instead of snapping to the rest pose. */
            var card = pvCards[0];
            var cs = window.getComputedStyle(card).transform;
            card.style.transition = 'none';
            if (cs && cs !== 'none') { card.style.transform = cs; }
          });
          window.addEventListener('pointermove', function (e) {
            if (!pvDrag) { return; }
            pvDrag.dx = e.clientX - pvDrag.x;
            pvLayout(pvDrag.dx);
          });
          window.addEventListener('pointerup', function () {
            if (!pvDrag) { return; }
            var dx = pvDrag.dx;
            pvDrag = null;
            pvCards[0].style.transition = '';
            if (Math.abs(dx) > 64) { pvCycle(dx < 0 ? 1 : -1); }
            else { pvLayout(0); }
          });
          pvStack.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight') { e.preventDefault(); pvCycle(1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); pvCycle(-1); }
          });
        }

        /* ============ Reveal on scroll + counters ============ */
        var revealIO = null, countIO = null;
        function initReveals() {
          var pending = document.querySelectorAll('.reveal:not(.in)');
          if (reduced || !('IntersectionObserver' in window)) {
            pending.forEach(function (el) { el.classList.add('in'); });
          } else {
            if (!revealIO) {
              revealIO = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                  if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
                });
              }, { threshold: 0.12 });
            }
            pending.forEach(function (el) { revealIO.observe(el); });
          }
          var counters = document.querySelectorAll('[data-count]:not([data-done])');
          counters.forEach(function (el) { el.setAttribute('data-done', '1'); });
          if (reduced || !('IntersectionObserver' in window)) {
            counters.forEach(function (el) { el.textContent = Number(el.getAttribute('data-count')).toLocaleString('en-US'); });
            return;
          }
          if (!countIO) {
            countIO = new IntersectionObserver(function (entries) {
              entries.forEach(function (en) {
                if (!en.isIntersecting) { return; }
                countIO.unobserve(en.target);
                var target = Number(en.target.getAttribute('data-count'));
                var t0 = null;
                function tick(ts) {
                  if (!t0) { t0 = ts; }
                  var p = Math.min((ts - t0) / 1300, 1);
                  en.target.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
                  if (p < 1) { requestAnimationFrame(tick); }
                }
                requestAnimationFrame(tick);
              });
            }, { threshold: 0.4 });
          }
          counters.forEach(function (el) { countIO.observe(el); });
        }
        initReveals();

        /* ============ Demo — chat composer ============
           Enter (or the send arrow) sends the draft up into the
           thread and the polished reply comes back as an assistant
           message with its own Copy button. Shift+Enter adds a
           line. Tone chips inside the composer pick the tone for
           the next send. Same built-in demo logic and reply text
           as before — no backend, nothing leaves the browser. */
        var draft = document.getElementById('draft');
        var charCount = document.getElementById('charCount');
        var sendBtn = document.getElementById('sendBtn');
        var chatThread = document.getElementById('chatThread');
        var chatEmpty = document.getElementById('chatEmpty');
        var toneBtns = Array.prototype.slice.call(document.querySelectorAll('.tone[data-tone]'));
        var currentTone = 'professional';
        var busy = false;

        var SAMPLE_KEY = 'invoice #1048';
        var OUTS = {
          professional: "Hello, I hope you're well. This is a polite reminder that invoice #1048, issued two weeks ago, is still outstanding. Could you please arrange payment at your earliest convenience? Thank you.",
          friendly: "Hi there! Just a friendly nudge — invoice #1048 from two weeks ago is still open. Whenever you get a moment, we'd really appreciate the payment. Thanks so much!",
          firm: "Hello, invoice #1048 is now two weeks overdue. Please arrange payment promptly, and let us know once it has been settled. Thank you.",
          short: "Hi — quick reminder that invoice #1048 is still unpaid after two weeks. Please pay when you can. Thank you!"
        };
        var SAMPLE = OUTS;
        var TONE_LABELS = { professional: 'Professional', friendly: 'Friendly', firm: 'Firm', short: 'Short' };

        var TONE_STRATEGIES = {
          professional: 'negative politeness',
          friendly: 'positive politeness',
          firm: 'bald on-record, softened',
          short: 'direct, concise on-record'
        };
        var TONE_STRATEGY_TEXT = {
          professional: '<strong>Professional = negative politeness</strong> (Brown & Levinson, 1987): courteous hedging that avoids imposing on the client.',
          friendly: '<strong>Friendly = positive politeness</strong> (Brown & Levinson, 1987): warmth and shared ground, with the ask still clear.',
          firm: '<strong>Firm = bald on-record, softened with redress</strong> (Brown & Levinson, 1987): direct about scope and deadlines, without sounding rude.',
          short: '<strong>Short = direct, concise on-record wording</strong> (Brown & Levinson, 1987): the same meaning in half the words.'
        };
        var SCENARIOS = [
          { keys: ['invoice','unpaid','payment','pay ','paid','overdue','reminder'], name: 'a payment reminder', tone: 'professional', why: 'a payment reminder works best courteous and complete.' },
          { keys: ['extra','scope','also add','additional','more pages','unpaid extra'], name: 'unpaid extra work', tone: 'firm', why: 'extra work needs a clear boundary, softened so the client relationship stays intact.' },
          { keys: ['delay','deadline','late','more time','extension','tomorrow','thursday','friday'], name: 'a delay', tone: 'professional', why: 'a delay needs courtesy, a clear new date and no excuses.' },
          { keys: ['rate','price','budget','discount','cheaper','cost','quote'], name: 'rate negotiation', tone: 'professional', why: 'rates need calm, complete wording that protects your value.' },
          { keys: ['complaint','angry','refund','not happy','wrong','mistake','sorry'], name: 'a complaint', tone: 'friendly', why: 'a complaint needs warmth first, then a clear fix.' },
          { keys: ['requirement','unclear','details','specification','what exactly','look better','brief'], name: 'clearer requirements', tone: 'friendly', why: 'asking for clearer requirements works best warm and specific.' }
        ];
        var recommendedTone = 'professional';
        var toneStrategyEl = document.getElementById('toneStrategy');
        var toneRecName = document.getElementById('toneRecName');
        var toneRecWhy = document.getElementById('toneRecWhy');
        var toneRecUse = document.getElementById('toneRecUse');
        function setTone(tone) {
          currentTone = tone;
          toneBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tone') === tone ? 'true' : 'false'); });
          if (toneStrategyEl) { toneStrategyEl.innerHTML = TONE_STRATEGY_TEXT[tone]; }
        }
        function updateRecommendation() {
          var text = ' ' + draft.value.toLowerCase() + ' ';
          var found = null;
          for (var i = 0; i < SCENARIOS.length && !found; i++) {
            for (var j = 0; j < SCENARIOS[i].keys.length; j++) {
              if (text.indexOf(SCENARIOS[i].keys[j]) !== -1) { found = SCENARIOS[i]; break; }
            }
          }
          if (!found) { found = { name: 'this client message', tone: 'professional', why: 'professional is the safe default with clients.' }; }
          recommendedTone = found.tone;
          if (toneRecName) { toneRecName.textContent = TONE_LABELS[recommendedTone]; }
          if (toneRecWhy) { toneRecWhy.textContent = 'for ' + found.name + ', ' + found.why; }
          toneBtns.forEach(function (b) { b.classList.toggle('is-recommended', b.getAttribute('data-tone') === recommendedTone); });
        }
        if (toneRecUse) { toneRecUse.addEventListener('click', function () { setTone(recommendedTone); }); }


        function updateComposer() {
          charCount.textContent = draft.value.length + ' / 2,000';
          sendBtn.disabled = busy || !draft.value.trim();
          draft.style.height = 'auto';
          draft.style.height = Math.min(draft.scrollHeight, 160) + 'px';
        }
        draft.addEventListener('input', updateComposer);
        draft.addEventListener('focus', updateComposer);
        window.addEventListener('resize', updateComposer);
        /* If the page opened on another view, the composer was
           hidden when first measured — re-measure when it shows. */
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) { updateComposer(); }
          }).observe(draft);
        }

        toneBtns.forEach(function (btn) {
          btn.addEventListener('click', function () { setTone(btn.getAttribute('data-tone')); });
        });
        draft.addEventListener('input', updateRecommendation);
        updateRecommendation();

        function clean(text) {
          var t = text.replace(/\s+/g, ' ').trim();
          t = t.replace(/\bplz\b/gi, 'please')
               .replace(/\basap\b/gi, 'as soon as possible')
               .replace(/\bu\b/gi, 'you')
               .replace(/\bthanks\b/gi, 'thank you');
          t = t.replace(/\bi\b/g, 'I');
          t = t.charAt(0).toUpperCase() + t.slice(1);
          if (!/[.!?]$/.test(t)) { t += '.'; }
          return t;
        }
        function genericRewrite(text, tone) {
          var body = clean(text);
          if (tone === 'friendly') { return 'Hi there! ' + body + ' Really appreciate it — thank you!'; }
          if (tone === 'firm') { return 'Hello, ' + body.charAt(0).toLowerCase() + body.slice(1) + ' Please confirm once this is done. Thank you.'; }
          if (tone === 'short') { return body; }
          return 'Hello, ' + body.charAt(0).toLowerCase() + body.slice(1) + ' Thank you.';
        }

        function scrollThread() {
          chatThread.scrollTop = chatThread.scrollHeight;
        }
        function appendUser(text) {
          var row = document.createElement('div');
          row.className = 'msg msg-user';
          var bubble = document.createElement('div');
          bubble.className = 'msg-bubble';
          bubble.textContent = text;
          row.appendChild(bubble);
          chatThread.appendChild(row);
          scrollThread();
        }
        function copyReply(text, note) {
          function done() {
            note.classList.add('show');
            setTimeout(function () { note.classList.remove('show'); }, 2200);
          }
          function fallback() {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
            done();
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done, fallback);
          } else { fallback(); }
        }
        function appendAssistant(text, tone) {
          var row = document.createElement('div');
          row.className = 'msg msg-assistant';
          var avatar = document.createElement('span');
          avatar.className = 'msg-avatar';
          avatar.setAttribute('aria-hidden', 'true');
          avatar.textContent = 'S';
          var body = document.createElement('div');
          body.className = 'msg-body';
          var meta = document.createElement('span');
          meta.className = 'msg-meta';
          meta.textContent = 'Suggested · ' + TONE_LABELS[tone] + ' · ' + TONE_STRATEGIES[tone];
          var msgText = document.createElement('p');
          msgText.className = 'msg-text';
          msgText.textContent = text;
          var actions = document.createElement('div');
          actions.className = 'msg-actions';
          var copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'copy-btn';
          copyBtn.textContent = 'Copy reply';
          var note = document.createElement('span');
          note.className = 'copy-note';
          note.textContent = 'Copied — review it, then paste it into your client chat.';
          copyBtn.addEventListener('click', function () { copyReply(text, note); });
          actions.appendChild(copyBtn);
          actions.appendChild(note);
          body.appendChild(meta);
          body.appendChild(msgText);
          body.appendChild(actions);
          row.appendChild(avatar);
          row.appendChild(body);
          chatThread.appendChild(row);
          scrollThread();
        }
        function appendTyping() {
          var row = document.createElement('div');
          row.className = 'msg msg-assistant';
          var avatar = document.createElement('span');
          avatar.className = 'msg-avatar';
          avatar.setAttribute('aria-hidden', 'true');
          avatar.textContent = 'S';
          var typing = document.createElement('span');
          typing.className = 'msg-typing';
          typing.textContent = 'Polishing…';
          row.appendChild(avatar);
          row.appendChild(typing);
          chatThread.appendChild(row);
          scrollThread();
          return row;
        }

        var SCENARIO_REPLIES = [
          { keys: ['extra','scope','also add','additional','more pages'], replies: {
            professional: 'Hello, I am happy to add this extra work. As it is outside our agreed scope, I will send a revised quote for your approval before I begin. Thank you.',
            friendly: 'Hi! Happy to add that for you. It sits outside our agreed scope, so I will send a quick revised quote first — hope that is okay!',
            firm: 'Hello, I can add the extra work once we agree the revised quote, as it is outside the original scope. Please confirm and I will begin. Thank you.',
            short: 'Happy to add it — it is outside the agreed scope, so I will send a revised quote for approval first.' } },
          { keys: ['delay','deadline','more time','extension'], replies: {
            professional: 'Hello, I need a little more time to finish this properly. I will deliver by the revised date and keep you updated. Thank you for understanding.',
            friendly: 'Hi! I need a little more time to get this right. I will keep you posted and deliver as soon as it is ready — thanks for understanding!',
            firm: 'Hello, delivery will move to the revised date so the quality stays where it should be. I will update you on progress. Thank you.',
            short: 'I need a little more time and will deliver by the revised date. Thank you for understanding.' } },
          { keys: ['rate','price','budget','discount','cheaper','cost','quote'], replies: {
            professional: 'Thank you for sharing your budget. My rate reflects the scope and revisions included; I can adjust the scope to fit, or keep everything at the quoted price.',
            friendly: 'Thanks for sharing your budget! I can trim the scope to fit it, or keep everything included at the quoted price — your choice.',
            firm: 'Hello, the quoted rate stands for the full scope. If the budget is fixed, we can reduce the scope to match it. Please let me know.',
            short: 'My rate covers the full scope; I can adjust the scope to fit your budget instead.' } },
          { keys: ['complaint','angry','refund','not happy','wrong','mistake'], replies: {
            professional: 'I am sorry this missed the mark. Please tell me exactly what should change and I will revise it right away.',
            friendly: 'I am really sorry about that! Tell me exactly what should change and I will fix it right away.',
            firm: 'I am sorry this was not right. Please list the changes needed and I will revise it immediately.',
            short: 'Sorry about that — please tell me what to change and I will revise it right away.' } },
          { keys: ['requirement','unclear','details','specification','what exactly','look better','brief'], replies: {
            professional: 'Hello, to get this right first time, could you share clearer requirements — which parts should change, and how? Thank you.',
            friendly: 'Hi! Happy to help. Could you share a few more details on what you would like changed? That will help me get it right first time.',
            firm: 'Hello, I need clearer requirements before I begin, so the result matches what you expect. Please share the details. Thank you.',
            short: 'Could you share clearer requirements, so I get this right first time?' } }
        ];
        function scenarioReply(text, tone) {
          var t = text.toLowerCase();
          for (var i = 0; i < SCENARIO_REPLIES.length; i++) {
            for (var j = 0; j < SCENARIO_REPLIES[i].keys.length; j++) {
              if (t.indexOf(SCENARIO_REPLIES[i].keys[j]) !== -1) { return SCENARIO_REPLIES[i].replies[tone]; }
            }
          }
          return null;
        }

        function submitDraft() {
          if (busy) { return; }
          var text = draft.value.trim();
          if (!text) { draft.focus(); return; }
          var tone = currentTone;
          if (chatEmpty && chatEmpty.parentNode) { chatEmpty.parentNode.removeChild(chatEmpty); }
          appendUser(text);
          draft.value = '';
          busy = true;
          updateComposer();
          var typing = appendTyping();
          setTimeout(function () {
            if (typing.parentNode) { typing.parentNode.removeChild(typing); }
            var polished = text.toLowerCase().indexOf(SAMPLE_KEY) !== -1 ? SAMPLE[tone] : (scenarioReply(text, tone) || genericRewrite(text, tone));
            appendAssistant(polished, tone);
            busy = false;
            updateComposer();
            if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) { draft.focus(); }
          }, 350);
        }
        draft.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            submitDraft();
          }
        });
        sendBtn.addEventListener('click', submitDraft);
        updateComposer();

        /* ============ Theme toggle (dark / light) ============
           The head script has already set data-theme from the saved
           choice, or the system preference when nothing is saved.
           Clicking the nav toggle flips the whole site and saves the
           choice, so the same mode comes back on the next visit.
           With no saved choice, a live system change is followed. */
        var themeToggle = document.getElementById('themeToggle');
        var THEME_KEY = 'saylient-theme';
        var themeMQ = window.matchMedia('(prefers-color-scheme: dark)');
        function savedTheme() {
          try {
            var s = window.localStorage.getItem(THEME_KEY);
            return (s === 'dark' || s === 'light') ? s : null;
          } catch (e) { return null; }
        }
        function currentTheme() {
          var t = document.documentElement.getAttribute('data-theme');
          if (t === 'dark' || t === 'light') { return t; }
          return themeMQ.matches ? 'dark' : 'light';
        }
        function applyTheme(theme, save) {
          document.documentElement.setAttribute('data-theme', theme);
          if (save) {
            try { window.localStorage.setItem(THEME_KEY, theme); } catch (e) {}
          }
          if (themeToggle) {
            var isDark = theme === 'dark';
            themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
            themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
          }
        }
        applyTheme(currentTheme(), false);
        if (themeToggle) {
          themeToggle.addEventListener('click', function () {
            applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
          });
        }
        function onSystemTheme(e) {
          if (!savedTheme()) { applyTheme(e.matches ? 'dark' : 'light', false); }
        }
        if (themeMQ.addEventListener) { themeMQ.addEventListener('change', onSystemTheme); }
        else if (themeMQ.addListener) { themeMQ.addListener(onSystemTheme); }

        /* ============ Auth (login / signup preview) ============ */
        var authForm = document.getElementById('authForm');
        var authTitle = document.getElementById('authTitle');
        var authSub = document.getElementById('authSub');
        var authSubmit = document.getElementById('authSubmit');
        var nameField = document.getElementById('nameField');
        var confirmField = document.getElementById('confirmField');
        var pwMeter = document.getElementById('pwMeter');
        var authRow = document.getElementById('authRow');
        var authNote = document.getElementById('authNote');
        var switchText = document.getElementById('switchText');
        var switchModeBtn = document.getElementById('switchMode');
        var authPass = document.getElementById('authPass');
        var authPassConfirm = document.getElementById('authPassConfirm');
        var confirmMsg = document.getElementById('confirmMsg');
        var authMode = 'login';
        var pwScore = 0;

        function setAuthMode(mode) {
          authMode = mode;
          var signup = mode === 'signup';
          authTitle.textContent = signup ? 'Create your account' : 'Welcome back';
          authSub.textContent = signup ? 'Start free — set up in under a minute.' : 'Sign in to your account';
          authSubmit.textContent = signup ? 'Create account' : 'Sign in';
          nameField.hidden = !signup;
          if (confirmField) { confirmField.hidden = !signup; }
          if (pwMeter) { pwMeter.hidden = !signup; }
          if (authPass) { authPass.setAttribute('autocomplete', signup ? 'new-password' : 'current-password'); }
          if (authPassConfirm) { authPassConfirm.required = signup; }
          authRow.style.display = signup ? 'none' : '';
          switchText.textContent = signup ? 'Already have an account?' : "Don't have an account?";
          switchModeBtn.textContent = signup ? 'Sign in' : 'Create one';
          authNote.classList.remove('show');
          fieldMsg(emailMsg, '');
          fieldMsg(passMsg, '');
          checkConfirm();
          if (authPass) { updatePwMeter(authPass.value); }
        }
        if (switchModeBtn) {
          switchModeBtn.addEventListener('click', function () {
            setAuthMode(authMode === 'login' ? 'signup' : 'login');
          });
        }
        function showAuthNote(msg) {
          authNote.textContent = msg;
          authNote.classList.add('show');
        }

        /* ---- NLP-style password strength ----
           Treats the password as natural language: counts recognisable words,
           rewards long passphrases, and penalises dictionary / common words,
           keyboard walks, sequences and repeats — not just symbol counting. */
        var COMMON_PW = ['password','password1','123456','12345678','123456789','qwerty','letmein','admin','welcome','iloveyou','monkey','dragon','football','sunshine','master','shadow','superman','saylient','saylient123'];
        var DICT_WORDS = ['password','welcome','hello','login','admin','user','love','god','secret','summer','winter','spring','autumn','orange','banana','monkey','dragon','tiger','lion','eagle','river','ocean','mountain','happy','smile','coffee','pizza','computer','internet','pakistan','india','london','paris','football','cricket','school','college','friend','family','house','water','light','night','dream','heart','stone','cloud','rain','snow','wind','fire','earth','star','moon','sun','king','queen','prince','baby','angel','sweet','honey'];
        var PW_WORDS = ['River','Mountain','Cloud','Tiger','Ocean','Forest','Lantern','Harbor','Meadow','Copper','Velvet','Juniper','Cedar','Falcon','Marble','Saffron','Willow','Ember','Compass','Breeze','Summit','Canyon','Lagoon','Orchid','Pepper','Quartz','Saddle','Timber','Umbra','Voyage','Walnut','Zephyr','Anchor','Beacon','Cinder','Delta','Elm','Flint','Garnet','Hazel','Ivory','Jasper','Kite','Linden','Mango','Nectar','Onyx','Pine','Quill','Rowan','Sage','Thyme','Umber','Violet','Wren','Yarrow','Zinc','Almond','Birch','Coral'];
        function splitWords(pw) {
          var spaced = pw.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[^A-Za-z]+/g, ' ');
          var parts = spaced.toLowerCase().split(/\s+/).filter(function (w) { return w.length >= 3; });
          return parts;
        }
        function analysePassword(pw) {
          if (!pw) { return { score: 0, bits: 0, words: 0, tip: 'NLP tip: a passphrase of 4+ real words — like a tiny sentence — is both stronger and easier to remember than random symbols.', checks: { len: false, words: false, mix: false, clean: false } }; }
          var lower = pw.toLowerCase();
          var pool = 0;
          if (/[a-z]/.test(pw)) { pool += 26; }
          if (/[A-Z]/.test(pw)) { pool += 26; }
          if (/[0-9]/.test(pw)) { pool += 10; }
          if (/[^A-Za-z0-9]/.test(pw)) { pool += 33; }
          var bits = pool ? Math.round(pw.length * (Math.log(pool) / Math.log(2))) : 0;
          var words = splitWords(pw);
          var wordCount = words.length;
          /* dictionary hits: whole split words, or a dict word buried in a short password */
          var dictHits = 0;
          words.forEach(function (w) { if (DICT_WORDS.indexOf(w) !== -1) { dictHits++; } });
          if (pw.length < 14) {
            DICT_WORDS.forEach(function (dw) { if (dw.length >= 5 && lower.indexOf(dw) !== -1 && words.indexOf(dw) === -1) { dictHits++; } });
          }
          var isCommon = COMMON_PW.indexOf(lower) !== -1 || COMMON_PW.indexOf(lower.replace(/[^a-z]/g, '')) !== -1;
          var hasRepeat = /(.)\1\1/.test(pw);
          var hasSeq = /abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789|890|qwerty|asdf|zxcv/i.test(pw);
          var mix = /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw);
          var score = 0;
          if (pw.length >= 8) { score++; }
          if (pw.length >= 12) { score++; }
          if (mix || (wordCount >= 3 && pw.length >= 14)) { score++; }
          if (bits >= 65 || wordCount >= 4) { score++; }
          if (isCommon) { score = 0; }
          else if (hasSeq || hasRepeat) { score = Math.max(0, score - 1); }
          if (dictHits >= 1 && wordCount <= 2 && pw.length < 14) { score = Math.max(0, score - 1); }
          score = Math.min(4, Math.max(0, score));
          var tip = '';
          if (isCommon) { tip = 'This is one of the most common passwords — attackers try it first. Try a 4-word passphrase instead.'; }
          else if (hasSeq) { tip = 'Avoid sequences like “abc” or “123” — they are guessed in seconds. Real, unrelated words work better.'; }
          else if (hasRepeat) { tip = 'Repeated characters (“aaa”, “111”) add almost no strength. Add a different word instead.'; }
          else if (dictHits && wordCount <= 2) { tip = 'A single everyday word is easy to guess, even with numbers added. Combine 3–4 unrelated words.'; }
          else if (wordCount >= 4) { tip = 'Excellent — a multi-word passphrase. Length from real words beats short, complex strings.'; }
          else if (wordCount >= 3) { tip = 'Good passphrase shape. Add one more word, a number and a symbol to make it very strong.'; }
          else if (pw.length < 12) { tip = 'Make it longer with words you can picture — e.g. three objects from one room — rather than more symbols.'; }
          else { tip = 'Strong. Passphrases built from unrelated words stay memorable without getting weak.'; }
          return { score: score, bits: bits, words: wordCount, tip: tip, checks: { len: pw.length >= 12, words: wordCount >= 3, mix: !!mix, clean: !isCommon && !hasSeq && !hasRepeat } };
        }
        var pwBar = document.getElementById('pwBar');
        var pwLabel = document.getElementById('pwLabel');
        var pwEntropy = document.getElementById('pwEntropy');
        var pwTip = document.getElementById('pwTip');
        var PW_LABELS = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
        var PW_COLORS = ['#d64545', '#d64545', '#e08a1e', '#2E5A85', '#1e7d4f'];
        function updatePwMeter(pw) {
          var a = analysePassword(pw || '');
          pwScore = a.score;
          if (!pw) {
            if (pwBar) { pwBar.style.transform = 'scaleX(0)'; }
            if (pwLabel) { pwLabel.textContent = 'Start typing a password'; }
            if (pwEntropy) { pwEntropy.textContent = ''; }
          } else {
            if (pwBar) { pwBar.style.transform = 'scaleX(' + (Math.max(8, a.score * 25) / 100) + ')'; pwBar.style.background = PW_COLORS[a.score]; }
            if (pwLabel) { pwLabel.textContent = PW_LABELS[a.score]; }
            if (pwEntropy) { pwEntropy.textContent = '~' + a.bits + ' bits · ' + a.words + (a.words === 1 ? ' word' : ' words'); }
          }
          if (pwTip) { pwTip.textContent = a.tip; }
          document.querySelectorAll('#pwChecks li').forEach(function (li) {
            var key = li.getAttribute('data-check');
            li.classList.toggle('ok', !!a.checks[key]);
          });
        }
        function checkConfirm() {
          if (!confirmMsg || !authPass || !authPassConfirm) { return true; }
          if (authMode !== 'signup') { confirmMsg.className = 'field-msg'; confirmMsg.textContent = ''; authPassConfirm.classList.remove('match-ok', 'match-bad'); return true; }
          var a = authPass.value, b = authPassConfirm.value;
          if (!b) { confirmMsg.className = 'field-msg'; confirmMsg.textContent = ''; authPassConfirm.classList.remove('match-ok', 'match-bad'); return false; }
          if (a === b) {
            confirmMsg.className = 'field-msg show success';
            confirmMsg.textContent = 'Passwords match.';
            authPassConfirm.classList.add('match-ok'); authPassConfirm.classList.remove('match-bad');
            return true;
          }
          confirmMsg.className = 'field-msg show error';
          confirmMsg.textContent = 'Passwords do not match yet — check for a typo.';
          authPassConfirm.classList.add('match-bad'); authPassConfirm.classList.remove('match-ok');
          return false;
        }
        if (authPass) {
          authPass.addEventListener('input', function () { updatePwMeter(authPass.value); checkConfirm(); fieldMsg(passMsg, ''); });
        }
        if (authPassConfirm) {
          authPassConfirm.addEventListener('input', checkConfirm);
        }
        /* Passphrase generator — NLP technique: random natural words */
        var genPassBtn = document.getElementById('genPassBtn');
        var pwSuggestion = document.getElementById('pwSuggestion');
        var pwSuggestionText = document.getElementById('pwSuggestionText');
        var usePassBtn = document.getElementById('usePassBtn');
        var suggestedPass = '';
        function generatePassphrase() {
          function pick() { return PW_WORDS[Math.floor(Math.random() * PW_WORDS.length)]; }
          var chosen = [];
          while (chosen.length < 4) { var w = pick(); if (chosen.indexOf(w) === -1) { chosen.push(w); } }
          var num = Math.floor(Math.random() * 90) + 10;
          var syms = ['!', '#', '*', '?', '@'];
          var sym = syms[Math.floor(Math.random() * syms.length)];
          return chosen.join('-') + num + sym;
        }
        if (genPassBtn) {
          genPassBtn.addEventListener('click', function () {
            suggestedPass = generatePassphrase();
            if (pwSuggestionText) { pwSuggestionText.textContent = suggestedPass; }
            if (pwSuggestion) { pwSuggestion.classList.add('show'); }
          });
        }
        if (usePassBtn) {
          usePassBtn.addEventListener('click', function () {
            if (!suggestedPass) { return; }
            authPass.value = suggestedPass;
            if (authPassConfirm) { authPassConfirm.value = suggestedPass; }
            authPass.type = 'text';
            if (authPassConfirm) { authPassConfirm.type = 'text'; }
            var eb = document.getElementById('eyeBtn');
            if (eb) { eb.setAttribute('aria-pressed', 'true'); eb.setAttribute('aria-label', 'Hide password'); }
            var ebc = document.getElementById('eyeBtnConfirm');
            if (ebc) { ebc.setAttribute('aria-pressed', 'true'); ebc.setAttribute('aria-label', 'Hide re-entered password'); }
            updatePwMeter(suggestedPass);
            checkConfirm();
          });
        }

        /* ---- Per-field validation messages — each clears the
           moment the user starts typing in that field again. ---- */
        var authEmail = document.getElementById('authEmail');
        var emailMsg = document.getElementById('emailMsg');
        var passMsg = document.getElementById('passMsg');
        function fieldMsg(el, msg) {
          if (!el) { return; }
          el.textContent = msg || '';
          el.className = 'field-msg' + (msg ? ' show error' : '');
        }
        if (authEmail) {
          authEmail.addEventListener('input', function () { fieldMsg(emailMsg, ''); });
        }

        if (authForm) {
          authForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var email = authEmail.value.trim();
            var pass = authPass.value;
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
                if (authPassConfirm) { authPassConfirm.focus(); }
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
        var googleBtn = document.getElementById('googleBtn');
        if (googleBtn) {
          googleBtn.addEventListener('click', function () {
            showAuthNote('This is a design preview — Google sign-in runs on the live Saylient app.');
          });
        }
        var forgotLink = document.getElementById('forgotLink');
        if (forgotLink) {
          forgotLink.addEventListener('click', function (e) {
            e.preventDefault();
            showAuthNote('Password reset lives on the live Saylient app — this preview does not send email.');
          });
        }
        function wireEye(btnId, input, hideLabel, showLabel) {
          var btn = document.getElementById(btnId);
          if (!btn || !input) { return; }
          btn.addEventListener('click', function () {
            var showPw = input.type === 'password';
            input.type = showPw ? 'text' : 'password';
            btn.setAttribute('aria-pressed', showPw ? 'true' : 'false');
            btn.setAttribute('aria-label', showPw ? hideLabel : showLabel);
          });
        }
        wireEye('eyeBtn', authPass, 'Hide password', 'Show password');
        wireEye('eyeBtnConfirm', authPassConfirm, 'Hide re-entered password', 'Show re-entered password');

        /* ============ Login — orbit chips + live rewrite card ============
           Chips ride rotating arms (20s, linear, staggered negative
           delays so each starts at its own angle); every chip
           counter-rotates at the same speed so icons stay upright.
           Four arms run in reverse. On entrance the chips disperse
           from the centre (the chipIn keyframes). The centre card
           cycles rewrite examples: the blunt "Before" draft shows,
           the polished reply types out with a blinking caret, pauses
           ~1.9s, then fades to the next example — and the matching
           platform chip (and tone pill) lights up in Safety Orange.
           With reduced motion, both the orbit and the typing pause:
           the first example is shown in full, statically. */
        var ORBIT_ICONS = {
          chat: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"/></svg>',
          sparkle: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
          check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
          pen: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
          shield: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/><path d="m9 11.5 2 2 4-4"/></svg>'
        };
        var PLATFORM_ICONS = {
          gmail: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
          linkedin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 10.5V18"/><path d="M6.5 6.5h.01"/><path d="M11 18v-7.5"/><path d="M11 14c0-1.9 1.3-3.5 3.2-3.5S17.5 12.1 17.5 14v4"/></svg>',
          upwork: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 4.5V12a5.5 5.5 0 0 0 11 0V4.5"/><path d="M19 12.5v-7"/><path d="m16.3 7.7 2.7-2.7 2.7 2.7"/></svg>',
          fiverr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 3.5h-1.7a2.3 2.3 0 0 0-2.3 2.3v14.7"/><path d="M8 10h5.5"/><path d="M18 10.5v10"/><path d="M18 6h.01"/></svg>',
          whatsapp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M9.1 8.4c-.2 3.4 2.6 6.2 6 6l.6-2-2.6-1.1-1 1a5.8 5.8 0 0 1-2.4-2.4l1-1-1.1-2.6z"/></svg>'
        };
        var ORBIT = [
          /* inner ring — tone pills */
          { type: 'tone', label: 'Polite', toneKey: 'polite', r: 124, a: 90 },
          { type: 'tone', label: 'Friendly', toneKey: 'friendly', r: 124, a: 210, rev: true },
          { type: 'tone', label: 'Firm', toneKey: 'firm', r: 124, a: 330 },
          /* middle ring — platform chips */
          { type: 'platform', label: 'Gmail', key: 'gmail', r: 182, a: 18 },
          { type: 'platform', label: 'LinkedIn', key: 'linkedin', r: 182, a: 90 },
          { type: 'platform', label: 'Upwork', key: 'upwork', r: 182, a: 162, rev: true },
          { type: 'platform', label: 'Fiverr', key: 'fiverr', r: 182, a: 234 },
          { type: 'platform', label: 'WhatsApp', key: 'whatsapp', r: 182, a: 306, rev: true },
          /* outer ring — small icon chips */
          { type: 'icon', icon: 'chat', r: 238, a: 40 },
          { type: 'icon', icon: 'sparkle', r: 238, a: 112, rev: true },
          { type: 'icon', icon: 'check', r: 238, a: 184 },
          { type: 'icon', icon: 'pen', r: 238, a: 256 },
          { type: 'icon', icon: 'shield', r: 238, a: 328 }
        ];
        var orbitChipsEl = document.getElementById('orbitChips');
        if (orbitChipsEl) {
          var orbitHtml = '';
          ORBIT.forEach(function (c, i) {
            var startA = c.rev ? (360 - c.a) % 360 : c.a;
            var delay = (-(startA / 360) * 20).toFixed(2) + 's';
            var cls = 'orbit-chip' + (c.type === 'tone' ? ' tone' : '') + (c.type === 'icon' ? ' icon' : '');
            var inner = c.type === 'icon' ? ORBIT_ICONS[c.icon]
              : (c.type === 'platform' ? (PLATFORM_ICONS[c.key] || '') + c.label : c.label);
            var data = '';
            if (c.key) { data += ' data-platform="' + c.key + '"'; }
            if (c.toneKey) { data += ' data-tone-chip="' + c.toneKey + '"'; }
            orbitHtml += '<span class="orbit-arm' + (c.rev ? ' rev' : '') + '" style="--d:' + delay + '">'
              + '<span class="orbit-pos" style="--r:' + c.r + 'px;--in-delay:' + (0.15 + i * 0.07).toFixed(2) + 's">'
              + '<span class="' + cls + '"' + data + '>' + inner + '</span></span></span>';
          });
          orbitChipsEl.innerHTML = orbitHtml;
        }

        var RW_EXAMPLES = [
          { key: 'gmail', meta: 'Gmail · Professional · Payment reminder', tone: 'Professional', toneKey: 'polite',
            before: 'hi, invoice #1048 is still unpaid. plz pay asap, its been 2 weeks',
            after: "Hello, I hope you're well. This is a polite reminder that invoice #1048, issued two weeks ago, is still outstanding. Could you please arrange payment at your earliest convenience? Thank you." },
          { key: 'whatsapp', meta: 'WhatsApp · Friendly · Clearer requirements', tone: 'Friendly', toneKey: 'friendly',
            before: 'what do u mean make it better, tell me properly',
            after: "Hi! Happy to improve it. Could you share which parts you'd like changed — the layout, colours or text? That will help me get it right first time. Thanks!" },
          { key: 'linkedin', meta: 'LinkedIn · Firm · Unpaid extra work', tone: 'Firm', toneKey: 'firm',
            before: 'this extra work was not in the deal, i wont do it free',
            after: "Hello, I'm happy to add the extra work. As it is outside our agreed scope, I'll send a revised quote for your approval before I begin. Thank you." },
          { key: 'upwork', meta: 'Upwork · Professional · Rate negotiation', tone: 'Professional', toneKey: 'polite',
            before: 'client says my rate is too high, what do i say',
            after: "Thank you for sharing your budget. My rate reflects the scope and revisions included; I can adjust the scope to fit, or keep everything at the quoted price." }
        ];
        var rwCard = document.getElementById('rewriteCard');
        var rwBefore = document.getElementById('rwBefore');
        var rwAfter = document.getElementById('rwAfter');
        var rwMeta = document.getElementById('rwMeta');
        var rwToneLabel = document.getElementById('rwToneLabel');
        var rwCaret = document.getElementById('rwCaret');
        function rwSetHot(ex) {
          document.querySelectorAll('.orbit-chip').forEach(function (chip) {
            var hot = chip.getAttribute('data-platform') === ex.key || chip.getAttribute('data-tone-chip') === ex.toneKey;
            chip.classList.toggle('is-hot', hot);
          });
        }
        function rwLoad(i) {
          var ex = RW_EXAMPLES[i];
          rwMeta.textContent = ex.meta;
          rwToneLabel.textContent = ex.tone;
          rwBefore.textContent = ex.before;
          rwSetHot(ex);
          if (reduced) {
            rwAfter.textContent = ex.after;
            if (rwCaret) { rwCaret.style.display = 'none'; }
            return;
          }
          rwAfter.textContent = '';
          if (rwCaret) { rwCaret.style.display = ''; }
          var n = 0;
          (function type() {
            n += 1;
            rwAfter.textContent = ex.after.slice(0, n);
            if (n < ex.after.length) { setTimeout(type, 16); }
            else {
              setTimeout(function () {
                rwCard.classList.add('swap');
                setTimeout(function () {
                  rwCard.classList.remove('swap');
                  rwLoad((i + 1) % RW_EXAMPLES.length);
                }, 380);
              }, 1900);
            }
          })();
        }
        if (rwCard && rwBefore && rwAfter) { rwLoad(0); }
      })();

      /* ============ Pushpin Tear Footer — vanilla port ============
         The tear maths below is ported 1:1 from pushpin-tear-footer.tsx:
         mulberry32 rng, shared ridge XS (seed 911), ridgeFloor, makeTear,
         easeTear / easeInOut, introYs (opening rip from the pin outwards,
         with per-point lag), morphYs (re-rip), flapOpen, flapPoly,
         polyD, sheetD and mixHex. Assembly stages mirror the component:
         s1 chrome fades in, s2 the pin drops and stabs, s3 the sheet
         rips. The pin lifts / stabs on click and re-rips a new edge
         (seed + 1); it tilts with the pointer, and flaps lift towards
         a nearby pointer. Saylient props: seed 23, sheet #FF5F00,
         paper pale Glacier tint, Asia/Karachi clock. Reduced motion
         shows the final torn state immediately. */
      (function () {
        'use strict';
        var root = document.getElementById('tpfFooter');
        if (!root) { return; }
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        /* ---------- tear maths (ported) ---------- */
        var RIDGE_N = 84;
        var START = 1.06;
        var FLAPS = 6;
        function clamp01(v) { return Number.isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0; }
        function rng(seed) {
          var a = (Number.isFinite(seed) ? Math.floor(seed) : 0) >>> 0;
          return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            var t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
          };
        }
        var XS = (function () {
          var r = rng(911);
          var out = [];
          for (var i = 0; i < RIDGE_N; i++) {
            var u = i / (RIDGE_N - 1);
            var j = i > 0 && i < RIDGE_N - 1 ? (r() - 0.5) * (0.8 / RIDGE_N) : 0;
            out.push(-0.02 + u * 1.04 + j);
          }
          return out;
        })();
        function ridgeFloor(x) {
          var d = Math.abs(x - 0.5);
          if (d < 0.13) { return 0.39; }
          if (d < 0.25) { return 0.43; }
          return 0.5;
        }
        function makeTear(seed, n) {
          n = n || RIDGE_N;
          var r = rng(seed);
          var ph = [r() * 6.283, r() * 6.283, r() * 6.283];
          var ys = [], rim = [], lag = [], i;
          for (i = 0; i < n; i++) {
            var x = XS[Math.min(i, XS.length - 1)];
            var d = Math.min(1, Math.abs(x - 0.5) * 2);
            var base = 0.43 + 0.3 * Math.pow(d, 1.35);
            var wander = (0.022 * Math.sin(x * 7 + ph[0]) + 0.016 * Math.sin(x * 13 + ph[1]) + 0.01 * Math.sin(x * 29 + ph[2])) * (0.45 + 0.55 * d);
            var spike = r() < 0.16 ? 2.3 : 1;
            var jag = (r() - 0.5) * 0.022 * spike;
            ys.push(Math.min(0.8, Math.max(ridgeFloor(x), base + wander + jag)));
            rim.push(1.2 + r() * 3.6);
            lag.push(Math.min(0.48, d * 0.4 + 0.04 + 0.03 * Math.sin(x * 23 + ph[1]) + r() * 0.012));
          }
          var slots = [0.05, 0.19, 0.33, 0.67, 0.81, 0.95];
          var up = r() < 0.5 ? [2, 4] : [1, 3];
          var flaps = slots.map(function (slot, k) {
            var fx = slot + (r() - 0.5) * 0.05;
            var span = 3 + Math.floor(r() * 5);
            var at = Math.max(0, Math.min(n - 1 - span, Math.round(fx * (n - 1))));
            var dir = up.indexOf(k) !== -1 ? -1 : 1;
            var outer = k === 0 || k === slots.length - 1;
            var len = dir < 0 ? 0.022 + r() * 0.022 : outer ? 0.085 + r() * 0.04 : 0.045 + r() * 0.05;
            return { at: at, span: span, len: len, skew: (r() - 0.5) * 1.1, dir: dir, jag: [r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5] };
          });
          return { ys: ys, rim: rim, lag: lag, flaps: flaps };
        }
        function easeTear(t) {
          var x = clamp01(t);
          if (x === 0 || x === 1) { return x; }
          var c1 = 0.9;
          return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
        }
        function easeInOut(t) {
          var x = clamp01(t);
          return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
        }
        function introYs(tear, t) {
          return tear.ys.map(function (y, i) { return START + (y - START) * easeTear((t - tear.lag[i]) / 0.5); });
        }
        function morphYs(from, to, t) {
          return to.ys.map(function (y, i) {
            var a = from[i] != null ? from[i] : y;
            return a + (y - a) * easeInOut((t - to.lag[i] * 0.6) / 0.6);
          });
        }
        function flapOpen(tear, f, t) {
          return easeTear((t - tear.lag[f.at] - 0.18) / 0.32);
        }
        function flapPoly(ys, f, W, H, open) {
          var b = Math.min(ys.length - 1, f.at + f.span);
          var top = [], k;
          for (k = f.at; k <= b; k++) { top.push([XS[k] * W, ys[k] * H]); }
          var A = top[0], B = top[top.length - 1];
          var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
          var L = f.len * H * Math.max(0, open);
          var tip = [mx + f.skew * L, my + f.dir * L];
          function side(P, Q, j0, j1) {
            var dx = Q[0] - P[0], dy = Q[1] - P[1];
            var len = Math.hypot(dx, dy) || 1;
            var nx = -dy / len, ny = dx / len;
            return [
              [P[0] + dx / 3 + nx * j0 * 0.22 * L, P[1] + dy / 3 + ny * j0 * 0.22 * L],
              [P[0] + (dx * 2) / 3 + nx * j1 * 0.22 * L, P[1] + (dy * 2) / 3 + ny * j1 * 0.22 * L]
            ];
          }
          return top.concat(side(B, tip, f.jag[0], f.jag[1]), [tip], side(tip, A, f.jag[2], f.jag[3]));
        }
        function n1(v) { return Math.round(v * 10) / 10; }
        function polyD(pts) {
          return pts.length ? 'M' + pts.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'Z' : '';
        }
        function sheetD(ys, W, H, off) {
          var d = 'M-20 -20L' + (W + 20) + ' -20', i;
          for (i = ys.length - 1; i >= 0; i--) { d += 'L' + n1(XS[i] * W) + ' ' + n1(ys[i] * H - (off ? off[i] : 0)); }
          return d + 'Z';
        }
        function mixHex(a, b, t) {
          function p(h) {
            var s = h.replace('#', '');
            var f = s.length === 3 ? s.split('').map(function (c) { return c + c; }).join('') : s.padEnd(6, '0').slice(0, 6);
            return [0, 2, 4].map(function (i) { return parseInt(f.slice(i, i + 2), 16) || 0; });
          }
          var x = p(a), y = p(b), k = clamp01(t);
          return '#' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0'); }).join('');
        }

        /* ---------- elements ---------- */
        var svg = document.getElementById('tpfStage');
        var sheetPath = document.getElementById('tpfs');
        var rimPath = document.getElementById('tpfRim');
        var flapsG = document.getElementById('tpfFlapsG');
        var pinBtn = document.getElementById('tpfPin');
        var timers = [];
        function later(fn, ms) { timers.push(window.setTimeout(fn, ms)); }

        /* flap paths + gradients (current tear + previous tear while morphing) */
        var flapEls = [], gradEls = [];
        (function buildFlaps() {
          var NS = 'http://www.w3.org/2000/svg';
          for (var k = 0; k < FLAPS * 2; k++) {
            var path = document.createElementNS(NS, 'path');
            path.setAttribute('fill', 'url(#tpffg' + k + ')');
            flapsG.appendChild(path);
            flapEls.push(path);
            gradEls.push(document.getElementById('tpffg' + k));
          }
        })();

        /* grain tile, once (canvas, seeded rng 42 — as the component) */
        (function grain() {
          try {
            var c = document.createElement('canvas');
            c.width = c.height = 160;
            var g = c.getContext('2d');
            if (!g) { return; }
            var img = g.createImageData(160, 160);
            var r = rng(42);
            for (var i = 0; i < img.data.length; i += 4) {
              var v = r() < 0.5 ? 0 : 255;
              img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
              img.data[i + 3] = Math.floor(r() * 46);
            }
            g.putImageData(img, 0, 0);
            var url = c.toDataURL();
            var image = document.getElementById('tpfGrainImg');
            if (image) { image.setAttribute('href', url); }
            var gp = document.getElementById('tpfGrainPaper');
            var gs = document.getElementById('tpfGrainSheet');
            if (gp) { gp.style.display = ''; }
            if (gs) { gs.style.display = ''; }
          } catch (e) {}
        })();

        /* ---------- state + frame loop ---------- */
        var s = {
          W: 0, H: 0,
          tear: makeTear(23),
          prev: null,
          from: [],
          ys: [],
          mode: 'wait',
          t0: 0, dur: 1, raf: 0,
          px: -1e4, py: -1e4,
          lift: [0, 0, 0, 0, 0, 0],
          busy: false,
          seed: 23
        };
        function frame(now) {
          s.raf = 0;
          var W = s.W, H = s.H, tear = s.tear;
          if (!W || !H) { return; }
          var busy = false, ys, k;
          var open = [1, 1, 1, 1, 1, 1];
          var openOld = [0, 0, 0, 0, 0, 0];
          if (s.mode === 'wait') {
            ys = tear.ys.map(function () { return START; });
            open = [0, 0, 0, 0, 0, 0];
          } else if (s.mode === 'intro') {
            var p1 = (now - s.t0) / s.dur;
            ys = introYs(tear, Math.min(1, p1));
            tear.flaps.forEach(function (f, idx) { open[idx] = flapOpen(tear, f, Math.min(1, p1)); });
            if (p1 >= 1) { s.mode = 'rest'; } else { busy = true; }
          } else if (s.mode === 'morph') {
            var p2 = (now - s.t0) / s.dur;
            ys = morphYs(s.from, tear, Math.min(1, p2));
            open = open.map(function () { return easeTear((p2 - 0.5) / 0.5); });
            openOld = openOld.map(function () { return 1 - easeInOut(p2 / 0.35); });
            if (p2 >= 1) { s.mode = 'rest'; } else { busy = true; }
          } else {
            ys = tear.ys;
          }
          s.ys = ys;
          tear.flaps.forEach(function (f, idx) {
            var b = Math.min(ys.length - 1, f.at + f.span);
            var mx = ((XS[f.at] + XS[b]) / 2) * W;
            var my = ((ys[f.at] + ys[b]) / 2) * H;
            var target = reduced ? 0 : clamp01(1 - Math.hypot(s.px - mx, s.py - my) / (0.2 * Math.max(W, 520)));
            s.lift[idx] += (target - s.lift[idx]) * 0.14;
            if (Math.abs(target - s.lift[idx]) > 0.003) { busy = true; }
            open[idx] *= 1 + 0.32 * s.lift[idx];
          });
          if (sheetPath) { sheetPath.setAttribute('d', sheetD(ys, W, H, tear.rim)); }
          if (rimPath) { rimPath.setAttribute('d', sheetD(ys, W, H)); }
          function draw(idx, f, o) {
            var el = flapEls[idx], g = gradEls[idx];
            if (!el || !g) { return; }
            if (!f || o < 0.01) { el.setAttribute('d', ''); return; }
            var pts = flapPoly(ys, f, W, H, o);
            el.setAttribute('d', polyD(pts));
            var b = Math.min(ys.length - 1, f.at + f.span);
            var tip = pts[f.span + 3];
            g.setAttribute('x1', String(((XS[f.at] + XS[b]) / 2) * W));
            g.setAttribute('y1', String(((ys[f.at] + ys[b]) / 2) * H));
            g.setAttribute('x2', String(tip[0]));
            g.setAttribute('y2', String(tip[1]));
          }
          for (k = 0; k < FLAPS; k++) {
            draw(k, tear.flaps[k], open[k]);
            draw(FLAPS + k, s.prev ? s.prev.flaps[k] : null, openOld[k]);
          }
          if (busy) { s.raf = requestAnimationFrame(frame); }
        }
        function kick() {
          if (!s.raf && typeof requestAnimationFrame !== 'undefined') { s.raf = requestAnimationFrame(frame); }
        }

        /* size */
        if ('ResizeObserver' in window) {
          var ro = new ResizeObserver(function () {
            s.W = root.clientWidth;
            s.H = root.clientHeight;
            if (svg) {
              svg.setAttribute('width', String(s.W));
              svg.setAttribute('height', String(s.H));
              svg.setAttribute('viewBox', '0 0 ' + s.W + ' ' + s.H);
            }
            kick();
          });
          ro.observe(root);
        } else {
          s.W = root.clientWidth; s.H = root.clientHeight; kick();
        }

        /* ---------- assembly: chrome, pin drop + stab, rip ---------- */
        var stage = 0;
        function startAssembly() {
          if (stage > 0) { return; }
          if (reduced) {
            stage = 3;
            root.classList.add('s1', 's2', 's3');
            s.mode = 'rest';
            kick();
            return;
          }
          stage = 1;
          root.classList.add('s1');
          later(function () { stage = 2; root.classList.add('s2'); }, 640);
          later(function () {
            root.classList.add('is-hit');
            stage = 3;
            root.classList.add('s3');
            s.mode = 'intro';
            s.t0 = performance.now();
            s.dur = 1550;
            kick();
          }, 1140);
          later(function () { root.classList.remove('is-hit'); }, 1480);
        }
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) { if (en.isIntersecting) { startAssembly(); io.disconnect(); } });
          }, { threshold: 0.22 });
          io.observe(root);
        } else {
          startAssembly();
        }

        /* ---------- pointer: pin tilt + flap lift ---------- */
        root.addEventListener('pointermove', function (e) {
          if (reduced) { return; }
          var r = root.getBoundingClientRect();
          s.px = e.clientX - r.left;
          s.py = e.clientY - r.top;
          var tilt = Math.max(-9, Math.min(9, (s.px / r.width - 0.5) * 18));
          if (pinBtn) { pinBtn.style.setProperty('--tilt', tilt.toFixed(2) + 'deg'); }
          kick();
        });
        root.addEventListener('pointerleave', function () {
          s.px = s.py = -1e4;
          if (pinBtn) { pinBtn.style.setProperty('--tilt', '0deg'); }
          kick();
        });

        /* ---------- re-pin: lift, swap tear, morph, stab ----------
           Interruptible: a click mid-lift or mid-morph cancels the
           pending pin timers and starts the new rip from the tear's
           current frame (s.ys), so the sheet settles from wherever
           it is instead of ignoring the click or jumping. */
        function repin() {
          if (stage < 3) { return; }
          if (s.busy) {
            timers.forEach(function (id) { window.clearTimeout(id); });
            timers = [];
            if (pinBtn) { pinBtn.setAttribute('data-pin', 'idle'); }
            s.busy = false;
          }
          var next = s.seed + 1;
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
          if (pinBtn) { pinBtn.setAttribute('data-pin', 'lift'); }
          later(function () {
            swap();
            s.mode = 'morph';
            s.t0 = performance.now();
            s.dur = 1150;
            kick();
          }, 300);
          later(function () { if (pinBtn) { pinBtn.setAttribute('data-pin', 'stab'); } }, 1280);
          later(function () {
            if (pinBtn) { pinBtn.setAttribute('data-pin', 'idle'); }
            s.busy = false;
          }, 1720);
        }
        if (pinBtn) { pinBtn.addEventListener('click', repin); }

        /* ---------- back to top ---------- */
        var topBtn = document.getElementById('tpfTop');
        if (topBtn) {
          topBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
          });
        }

        /* ---------- live clock — Asia/Karachi, PKT, blinking colon ---------- */
        (function clock() {
          var el = document.getElementById('tpfClock');
          if (!el) { return; }
          var f;
          try {
            f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Karachi' });
          } catch (e) {
            f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
          }
          function tick() {
            var parts = f.format(new Date()).split(':');
            el.innerHTML = 'PKT ' + (parts[0] || '--') + '<i aria-hidden="true">:</i>' + (parts[1] || '--');
          }
          tick();
          window.setInterval(tick, 10000);
        })();

        /* Footer links with data-goto land on a section inside the
           view the main router just opened (Extension -> the extension
           section of the Features view). */
        document.addEventListener('click', function (e) {
          var g = e.target.closest ? e.target.closest('[data-goto]') : null;
          if (!g || !root.contains(g)) { return; }
          var target = document.getElementById(g.getAttribute('data-goto'));
          if (!target) { return; }
          setTimeout(function () {
            target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          }, 90);
        });
      })();

/* ---------- extension download ----------
   The extension zip is hosted on this site as base64 text
   (extension-zip-data.js, loaded on first click) and decoded back
   into the exact .zip file in the browser. */
(function () {
  var btn = document.getElementById('extDownload');
  if (!btn) { return; }
  btn.addEventListener('click', function () {
    btn.disabled = true;
    var done = function () { btn.disabled = false; };
    var save = function () {
      try {
        var b64 = window.SAYLIENT_EXTENSION_ZIP_B64;
        var bin = atob(b64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) { bytes[i] = bin.charCodeAt(i); }
        var url = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }));
        var a = document.createElement('a');
        a.href = url;
        a.download = 'saylient-extension.zip';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      } catch (e) { /* leave the button usable for a retry */ }
      done();
    };
    if (window.SAYLIENT_EXTENSION_ZIP_B64) { save(); return; }
    var s = document.createElement('script');
    s.src = 'extension-zip-data.js';
    s.onload = save;
    s.onerror = done;
    document.head.appendChild(s);
  });
})();
