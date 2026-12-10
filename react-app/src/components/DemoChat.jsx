import { useCallback, useEffect, useRef, useState } from 'react';
import { TONE_LABELS, polishDraft } from '../lib/demo.js';

const DRAFT_PLACEHOLDER = 'Type your rough draft…';
const INITIAL_DRAFT = 'hi, invoice #1048 is still unpaid. plz pay asap, its been 2 weeks';
const TONES = ['professional', 'friendly', 'firm', 'short'];

function copyText(text, onDone) {
  function fallback() {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) { /* clipboard unavailable */ }
    document.body.removeChild(ta);
    onDone();
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onDone, fallback);
  } else {
    fallback();
  }
}

export default function DemoChat() {
  const [draft, setDraft] = useState(INITIAL_DRAFT);
  const [tone, setTone] = useState('professional');
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const busyRef = useRef(false);
  const draftRef = useRef(null);
  const threadRef = useRef(null);
  const copyTimer = useRef(0);

  const busy = typing;
  const canSend = !busy && draft.trim().length > 0;

  useEffect(() => {
    const el = draftRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [draft]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const submitDraft = useCallback(() => {
    if (busyRef.current) return;
    const text = draft.trim();
    if (!text) {
      draftRef.current?.focus();
      return;
    }
    const usedTone = tone;
    const id = Date.now();
    setMessages((prev) => [...prev, { id, kind: 'user', text }]);
    setDraft('');
    busyRef.current = true;
    setTyping(true);
    window.setTimeout(() => {
      const polished = polishDraft(text, usedTone);
      setMessages((prev) => [
        ...prev,
        { id: id + 1, kind: 'assistant', text: polished, tone: usedTone },
      ]);
      setTyping(false);
      busyRef.current = false;
      if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
        draftRef.current?.focus();
      }
    }, 350);
  }, [draft, tone]);

  function onCopy(id, text) {
    copyText(text, () => {
      setCopiedId(id);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedId(null), 2200);
    });
  }

  return (
    <section className="section" id="demo">
      <div className="wrap">
        <div className="demo neu">
          <div className="demo-head">
            <h2>Try it</h2>
            <p>Demo runs in your browser — nothing is sent anywhere.</p>
          </div>

          <div
            className="chat-thread"
            id="chatThread"
            ref={threadRef}
            aria-live="polite"
            aria-label="Polished reply conversation"
          >
            {messages.length === 0 && !typing && (
              <div className="chat-empty" id="chatEmpty">
                <span className="msg-avatar" aria-hidden="true">S</span>
                <p>Your polished reply will appear here.</p>
                <small>Write in the box below and press Enter. Shift+Enter adds a new line.</small>
              </div>
            )}
            {messages.map((m) =>
              m.kind === 'user' ? (
                <div className="msg msg-user" key={m.id}>
                  <div className="msg-bubble">{m.text}</div>
                </div>
              ) : (
                <div className="msg msg-assistant" key={m.id}>
                  <span className="msg-avatar" aria-hidden="true">S</span>
                  <div className="msg-body">
                    <span className="msg-meta">Polished · {TONE_LABELS[m.tone]}</span>
                    <p className="msg-text">{m.text}</p>
                    <div className="msg-actions">
                      <button
                        type="button"
                        className="copy-btn"
                        onClick={() => onCopy(m.id, m.text)}
                      >
                        Copy reply
                      </button>
                      <span className={`copy-note${copiedId === m.id ? ' show' : ''}`}>
                        Copied — paste it anywhere.
                      </span>
                    </div>
                  </div>
                </div>
              ),
            )}
            {typing && (
              <div className="msg msg-assistant">
                <span className="msg-avatar" aria-hidden="true">S</span>
                <span className="msg-typing">Polishing…</span>
              </div>
            )}
          </div>

          <div className="composer">
            <label className="sr-only" htmlFor="draft">Your draft</label>
            <textarea
              id="draft"
              ref={draftRef}
              maxLength="2000"
              rows="2"
              placeholder={DRAFT_PLACEHOLDER}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
                  e.preventDefault();
                  submitDraft();
                }
              }}
            />
            <div className="composer-bar">
              <div className="tones" role="group" aria-label="Tone">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className="tone"
                    data-tone={t}
                    aria-pressed={tone === t ? 'true' : 'false'}
                    onClick={() => setTone(t)}
                  >
                    {TONE_LABELS[t]}
                  </button>
                ))}
              </div>
              <div className="composer-meta">
                <span className="char-count" id="charCount">
                  {draft.length} / 2,000
                </span>
                <button
                  type="button"
                  className="send-btn"
                  id="sendBtn"
                  aria-label="Send draft"
                  title="Send (Enter)"
                  disabled={!canSend}
                  onClick={submitDraft}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 19V5" />
                    <path d="m6 11 6-6 6 6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <p className="demo-note">Saylient suggests. It never sends a message for you.</p>
        </div>
      </div>
    </section>
  );
}
