import { useEffect } from 'react';
import DemoChat from './DemoChat.jsx';
import { initHero } from '../lib/hero.js';

export default function HomeView({ hidden }) {
  useEffect(() => initHero(), []);
  return (
  <div className="view" id="view-home" hidden={hidden}>
    <section className="hero pv-hero" id="pvHero">
      <div className="pv-stage">
        <span className="pv-badge">
          <span className="pv-badge-seal" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5"></path>
            </svg>
          </span>
          TONE ASSISTANT
        </span>
        <h1 className="pv-h1">
          <span className="pv-line">We make</span>
          <span className="pv-line">every reply</span>
          <span className="pv-line">
            p
            <button type="button" className="pv-switch" id="pvSwitch" role="switch" aria-checked="false" aria-label="Verified look — click or press V to toggle">
              <span className="pv-knob" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </span>
            </button>
            lite.
          </span>
        </h1>
        <p className="pv-sub">Saylient rewrites your message in the right tone — professional, friendly or firm — before you send it. You review, you send.</p>
        <div className="pv-ctas">
          <button type="button" className="pv-btn pv-btn-primary" data-scroll="demo">
            <span>Try the live demo</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14"></path>
              <path d="m13 6 6 6-6 6"></path>
            </svg>
          </button>
          <button type="button" className="pv-btn pv-btn-outline" data-scroll="how">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polygon points="6 3 20 12 6 21 6 3"></polygon>
            </svg>
            <span>See how it works</span>
          </button>
        </div>
        <div className="pv-proof">
          <div className="pv-proof-top">
            <span className="pv-proof-icon" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M3 3v18h18"></path>
                <path d="M18 17V9"></path>
                <path d="M13 17V5"></path>
                <path d="M8 17v-3"></path>
              </svg>
            </span>
            <div>
              <small>Works across</small>
              <div className="pv-proof-num">
                <span data-count="14">0</span>
                <span className="pv-proof-unit">chat apps</span>
              </div>
            </div>
          </div>
          <div className="pv-proof-tones">Professional · Friendly · Firm · Short</div>
        </div>
        <div className="pv-stack" id="pvStack" tabIndex="0" role="group" aria-label="Polished reply examples — drag, or focus and use the left and right arrow keys, to cycle tones">
          <article className="pv-card">
            <div className="pv-card-head">
              <span className="pv-card-tone">Polished · Professional</span>
              <span className="pv-card-seal" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </span>
            </div>
            <p>Hello, I hope you're well. This is a polite reminder that invoice #1048, issued two weeks ago, is still outstanding. Could you please arrange payment at your earliest convenience? Thank you.</p>
            <div className="pv-card-foot">
              <span className="pv-verified-pill">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
                Verified
              </span>
              <span className="pv-card-tag">Invoice reminder</span>
            </div>
          </article>
          <article className="pv-card">
            <div className="pv-card-head">
              <span className="pv-card-tone">Polished · Friendly</span>
              <span className="pv-card-seal" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </span>
            </div>
            <p>Hi there! Just a friendly nudge — invoice #1048 from two weeks ago is still open. Whenever you get a moment, we'd really appreciate the payment. Thanks so much!</p>
            <div className="pv-card-foot">
              <span className="pv-verified-pill">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
                Verified
              </span>
              <span className="pv-card-tag">Invoice reminder</span>
            </div>
          </article>
          <article className="pv-card">
            <div className="pv-card-head">
              <span className="pv-card-tone">Polished · Firm</span>
              <span className="pv-card-seal" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </span>
            </div>
            <p>Hello, invoice #1048 is now two weeks overdue. Please arrange payment promptly, and let us know once it has been settled. Thank you.</p>
            <div className="pv-card-foot">
              <span className="pv-verified-pill">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
                Verified
              </span>
              <span className="pv-card-tag">Invoice reminder</span>
            </div>
          </article>
        </div>
        <div className="pv-seal" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <defs>
              <path id="pvSealRing" d="M60 60 m -45 0 a 45 45 0 1 1 90 0 a 45 45 0 1 1 -90 0"></path>
            </defs>
            <circle className="pv-seal-disc" cx="60" cy="60" r="57"></circle>
            <circle cx="60" cy="60" r="52.5" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="1"></circle>
            <text className="pv-seal-text">
              <textPath href="#pvSealRing" id="pvSealText">READY TO VERIFY READY TO VERIFY</textPath>
            </text>
            <circle cx="60" cy="60" r="30" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.5)"></circle>
            <path className="pv-seal-check" d="M48 60.5 56 68l16-17" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"></path>
          </svg>
        </div>
      </div>
      <div className="pv-trust">
        <p>WORKS WITH</p>
        <div className="pv-marquee" role="img" aria-label="Works with WhatsApp, Instagram, Messenger, Telegram, Snapchat, TikTok, Discord, X, Gmail, Slack, LinkedIn, Teams, Upwork and Fiverr">
          <div className="pv-marquee-track">
            <div className="pv-mq-group">
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-wa" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"></path>
                    <path d="M9.1 8.4c-.2 3.4 2.6 6.2 6 6l.6-2-2.6-1.1-1 1a5.8 5.8 0 0 1-2.4-2.4l1-1-1.1-2.6z"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">WhatsApp</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-ig" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5"></rect>
                    <circle cx="12" cy="12" r="3.8"></circle>
                    <path d="M17.2 6.8h.01"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Instagram</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-ms" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3.5a8.5 8.5 0 1 0 4.6 15.2L21 20l-.9-4A8.5 8.5 0 0 0 12 3.5z"></path>
                    <polygon points="13.2 6.8 9.4 12.6 11.8 12.6 10.6 17.2 14.6 11.2 12.1 11.2 13.2 6.8" fill="currentColor" stroke="none"></polygon>
                  </svg>
                </span>
                <span className="pv-mq-name">Messenger</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-tg" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21.5 3.5 10.8 14.2"></path>
                    <path d="M21.5 3.5 14.6 20.5l-3.8-6.3-6.3-3.8z"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Telegram</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-sc" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3.8c3 0 5 2.2 5 5.2 0 1.7.6 2.6 1.6 3.4.6.5.3 1.4-.5 1.6-.7.2-1 .7-1 1.4 0 .9-.7 1.4-1.6 1.2-.9-.2-1.7-.5-3.5-.5s-2.6.3-3.5.5c-.9.2-1.6-.3-1.6-1.2 0-.7-.3-1.2-1-1.4-.8-.2-1.1-1.1-.5-1.6C6.4 11.6 7 10.7 7 9c0-3 2-5.2 5-5.2z"></path>
                    <path d="M9.3 10.2h.01M14.7 10.2h.01"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Snapchat</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-tt" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14.5 3.5v11a4 4 0 1 1-3.2-3.9"></path>
                    <path d="M14.5 3.5c.4 2.5 2 4.2 4.5 4.6"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">TikTok</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-dc" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6.8 5.8C8.4 5.1 10.2 4.8 12 4.8s3.6.3 5.2 1l.9 11.4c-1.2.9-2.5 1.5-3.9 1.9l-.9-1.5c.9-.3 1.7-.7 2.4-1.3a13.6 13.6 0 0 1-7.4 0c.7.6 1.5 1 2.4 1.3l-.9 1.5c-1.4-.4-2.7-1-3.9-1.9z"></path>
                    <path d="M9 12.6h.01M15 12.6h.01"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Discord</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-x" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 4l14 16"></path>
                    <path d="M19 4 5 20"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">X</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-gm" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5.5" width="18" height="13" rx="2"></rect>
                    <path d="m3.5 7 8.5 6 8.5-6"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Gmail</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-sl" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10.2 3.5 8.7 20.5"></path>
                    <path d="M16.2 3.5l-1.5 17"></path>
                    <path d="M4 9.2h16.5"></path>
                    <path d="M3.5 14.8H20"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Slack</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-li" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6.5 10.5V18"></path>
                    <path d="M6.5 6.5h.01"></path>
                    <path d="M11 18v-7.5"></path>
                    <path d="M11 14c0-1.9 1.3-3.5 3.2-3.5S17.5 12.1 17.5 14v4"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">LinkedIn</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-tm" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5.5 6h13"></path>
                    <path d="M12 6v12.5"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Teams</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-up" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4.5 4.5V12a5.5 5.5 0 0 0 11 0V4.5"></path>
                    <path d="M19 12.5v-7"></path>
                    <path d="m16.3 7.7 2.7-2.7 2.7 2.7"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Upwork</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-fv" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14.5 3.5h-1.7a2.3 2.3 0 0 0-2.3 2.3v14.7"></path>
                    <path d="M8 10h5.5"></path>
                    <path d="M18 10.5v10"></path>
                    <path d="M18 6h.01"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Fiverr</span>
              </span>
            </div>
            <div className="pv-mq-group mq-dup" aria-hidden="true">
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-wa">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"></path>
                    <path d="M9.1 8.4c-.2 3.4 2.6 6.2 6 6l.6-2-2.6-1.1-1 1a5.8 5.8 0 0 1-2.4-2.4l1-1-1.1-2.6z"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">WhatsApp</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-ig">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5"></rect>
                    <circle cx="12" cy="12" r="3.8"></circle>
                    <path d="M17.2 6.8h.01"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Instagram</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-ms">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3.5a8.5 8.5 0 1 0 4.6 15.2L21 20l-.9-4A8.5 8.5 0 0 0 12 3.5z"></path>
                    <polygon points="13.2 6.8 9.4 12.6 11.8 12.6 10.6 17.2 14.6 11.2 12.1 11.2 13.2 6.8" fill="currentColor" stroke="none"></polygon>
                  </svg>
                </span>
                <span className="pv-mq-name">Messenger</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-tg">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21.5 3.5 10.8 14.2"></path>
                    <path d="M21.5 3.5 14.6 20.5l-3.8-6.3-6.3-3.8z"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Telegram</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-sc">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3.8c3 0 5 2.2 5 5.2 0 1.7.6 2.6 1.6 3.4.6.5.3 1.4-.5 1.6-.7.2-1 .7-1 1.4 0 .9-.7 1.4-1.6 1.2-.9-.2-1.7-.5-3.5-.5s-2.6.3-3.5.5c-.9.2-1.6-.3-1.6-1.2 0-.7-.3-1.2-1-1.4-.8-.2-1.1-1.1-.5-1.6C6.4 11.6 7 10.7 7 9c0-3 2-5.2 5-5.2z"></path>
                    <path d="M9.3 10.2h.01M14.7 10.2h.01"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Snapchat</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-tt">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14.5 3.5v11a4 4 0 1 1-3.2-3.9"></path>
                    <path d="M14.5 3.5c.4 2.5 2 4.2 4.5 4.6"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">TikTok</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-dc">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6.8 5.8C8.4 5.1 10.2 4.8 12 4.8s3.6.3 5.2 1l.9 11.4c-1.2.9-2.5 1.5-3.9 1.9l-.9-1.5c.9-.3 1.7-.7 2.4-1.3a13.6 13.6 0 0 1-7.4 0c.7.6 1.5 1 2.4 1.3l-.9 1.5c-1.4-.4-2.7-1-3.9-1.9z"></path>
                    <path d="M9 12.6h.01M15 12.6h.01"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Discord</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-x">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 4l14 16"></path>
                    <path d="M19 4 5 20"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">X</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-gm">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5.5" width="18" height="13" rx="2"></rect>
                    <path d="m3.5 7 8.5 6 8.5-6"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Gmail</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-sl">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10.2 3.5 8.7 20.5"></path>
                    <path d="M16.2 3.5l-1.5 17"></path>
                    <path d="M4 9.2h16.5"></path>
                    <path d="M3.5 14.8H20"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Slack</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-li">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6.5 10.5V18"></path>
                    <path d="M6.5 6.5h.01"></path>
                    <path d="M11 18v-7.5"></path>
                    <path d="M11 14c0-1.9 1.3-3.5 3.2-3.5S17.5 12.1 17.5 14v4"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">LinkedIn</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-tm">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5.5 6h13"></path>
                    <path d="M12 6v12.5"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Teams</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-up">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4.5 4.5V12a5.5 5.5 0 0 0 11 0V4.5"></path>
                    <path d="M19 12.5v-7"></path>
                    <path d="m16.3 7.7 2.7-2.7 2.7 2.7"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Upwork</span>
              </span>
              <span className="pv-mq-item">
                <span className="pv-mq-mark mq-fv">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14.5 3.5h-1.7a2.3 2.3 0 0 0-2.3 2.3v14.7"></path>
                    <path d="M8 10h5.5"></path>
                    <path d="M18 10.5v10"></path>
                    <path d="M18 6h.01"></path>
                  </svg>
                </span>
                <span className="pv-mq-name">Fiverr</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
    <DemoChat></DemoChat>
    <section className="section">
      <div className="wrap">
        <div className="section-head reveal">
          <h2>Built for the messages that matter</h2>
          <p>The overdue invoice, the difficult client, the reply you keep re-typing. Saylient handles the wording — you keep the decision.</p>
        </div>
        <div className="feat-grid hover-reveal-grid">
          <article className="feat neu reveal hover-reveal-card" tabIndex="0">
            <div className="feat-glyph" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16.5 3.5h15l1 8.5h-17z" fill="currentColor" fillOpacity=".2"></path>
                <path d="M20.5 4v7M24 4v7M27.5 4v7" strokeWidth="1.4" strokeOpacity=".55"></path>
                <path d="M15.5 12C11 17 10.5 24 14 31l10 13.5L34 31c3.5-7 3-14-1.5-19z" fill="currentColor" fillOpacity=".08"></path>
                <path d="M32.5 12c4.5 5 5 12 1.5 19L24 44.5V20c3-2.5 6-5.2 8.5-8z" fill="currentColor" fillOpacity=".15" stroke="none"></path>
                <path d="M16 14.5c2.5 3.5 5 6.5 6.8 9.5" strokeWidth="1.4" strokeOpacity=".5"></path>
                <circle cx="24" cy="26.5" r="2.7" fill="currentColor" fillOpacity=".18" strokeWidth="1.7"></circle>
                <path d="M24 29.2v13.6" strokeWidth="1.7"></path>
              </svg>
            </div>
            <h3>Four tones, one tap</h3>
            <p>Professional, Friendly, Firm or Short. The same draft, re-voiced for whoever is reading it.</p>
          </article>
          <article className="feat neu reveal hover-reveal-card" tabIndex="0">
            <div className="feat-glyph" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="24" cy="24" r="20.5" fill="currentColor" fillOpacity=".05"></circle>
                <circle cx="24" cy="24" r="16.8" strokeWidth="5" strokeOpacity=".26"></circle>
                <circle cx="24" cy="24" r="13.8" strokeWidth="1.5" strokeOpacity=".75"></circle>
                <circle cx="24" cy="24" r="10" strokeWidth="4.4" strokeOpacity=".42"></circle>
                <circle cx="24" cy="24" r="7.2" fill="currentColor" fillOpacity=".08" strokeWidth="1.5"></circle>
                <path d="M11 14a17 17 0 0 1 7-6.5" strokeWidth="1.6" strokeOpacity=".5"></path>
                <circle cx="24" cy="24" r="3.4" fill="currentColor" stroke="none"></circle>
              </svg>
            </div>
            <h3>Knows the intent</h3>
            <p>Understands what your message is trying to do — a reminder, an apology, a follow-up — so the rewrite fits the situation.</p>
          </article>
          <article className="feat neu reveal hover-reveal-card" tabIndex="0">
            <div className="feat-glyph" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="7" width="38" height="27" rx="3.5" fill="currentColor" fillOpacity=".08"></rect>
                <rect x="9" y="11" width="30" height="19" rx="1.5" fill="currentColor" fillOpacity=".05" strokeWidth="1.6"></rect>
                <polygon points="12,30 24,11 30,11 18,30" fill="currentColor" fillOpacity=".13" stroke="none"></polygon>
                <path d="M12.5 16h8M12.5 20h6" strokeWidth="1.6" strokeOpacity=".55"></path>
                <rect x="25" y="15" width="11" height="9" rx="2" fill="currentColor" fillOpacity=".2" strokeWidth="1.7"></rect>
                <path d="M28 18.5h5M28 21.5h3.5" strokeWidth="1.5" strokeOpacity=".8"></path>
                <circle cx="24" cy="32" r="1.1" fill="currentColor" stroke="none"></circle>
                <path d="M20 34h8l1.6 6H18.4z" fill="currentColor" fillOpacity=".28"></path>
                <rect x="13" y="40" width="22" height="3.4" rx="1.7" fill="currentColor" fillOpacity=".18"></rect>
              </svg>
            </div>
            <h3>Floats over any chat</h3>
            <p>A small panel that sits on top of WhatsApp, Gmail, Slack and 11 more apps — no copy-pasting between tabs.</p>
          </article>
          <article className="feat neu reveal hover-reveal-card" tabIndex="0">
            <div className="feat-glyph" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M24 4l14.5 4.5V21c0 10.5-6 17.5-14.5 23C15.5 38.5 9.5 31.5 9.5 21V8.5z" fill="currentColor" fillOpacity=".08"></path>
                <path d="M24 8l11 3.3V21c0 8.3-4.5 14.2-11 18.8C17.5 35.2 13 29.3 13 21v-9.7z" strokeWidth="1.5" strokeOpacity=".65"></path>
                <path d="M24 8l11 3.3V21c0 8.3-4.5 14.2-11 18.8z" fill="currentColor" fillOpacity=".14" stroke="none"></path>
                <path d="M17.5 23.5 22 28l9-10" strokeWidth="3.2"></path>
              </svg>
            </div>
            <h3>Never auto-sends</h3>
            <p>Saylient only suggests. Nothing leaves your account until you read it and press send yourself.</p>
          </article>
          <article className="feat neu reveal hover-reveal-card" tabIndex="0">
            <div className="feat-glyph" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="28,3 9,28 20,28 17,45 39,18 27,18" fill="currentColor" fillOpacity=".65"></polygon>
                <polygon points="28,3 27,18 39,18" fill="currentColor" fillOpacity=".35" stroke="none"></polygon>
                <polygon points="20,28 17,45 39,18 27,18" fill="currentColor" fillOpacity=".18" stroke="none"></polygon>
                <path d="M20 28 39 18" strokeWidth="1.4" strokeOpacity=".35"></path>
              </svg>
            </div>
            <h3>Fast, even offline-ish</h3>
            <p>A rule engine answers instantly; the AI model steps in only when a message needs real nuance.</p>
          </article>
          <article className="feat neu reveal hover-reveal-card" tabIndex="0">
            <div className="feat-glyph" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M24 13c-4-3.5-10-5-17-4v29c7-1 13 .5 17 3.5 4-3 10-4.5 17-3.5V9c-7-1-13 .5-17 4z" fill="currentColor" fillOpacity=".1"></path>
                <path d="M24 16c-3.5-3-8.5-4.2-14-3.5V35c5.5-.7 10.5.5 14 3 3.5-2.5 8.5-3.7 14-3V12.5c-5.5-.7-10.5.5-14 3.5z" fill="currentColor" fillOpacity=".06" strokeWidth="1.6"></path>
                <path d="M24 16c3.5-3 8.5-4.2 14-3.5V35c-5.5-.7-10.5.5-14 3z" fill="currentColor" fillOpacity=".12" stroke="none"></path>
                <path d="M24 16v22" strokeWidth="1.6" strokeOpacity=".7"></path>
                <path d="M13.5 18.5c2.5-.5 5-.2 7.5 1M13.5 23c2.5-.5 5-.2 7.5 1M13.5 27.5c2.5-.5 5-.2 7.5 1M27 19.5c2.5-1.2 5-1.5 7.5-1M27 24c2.5-1.2 5-1.5 7.5-1" strokeWidth="1.5" strokeOpacity=".55"></path>
                <path d="M30.5 35h4v9l-2-2.2-2 2.2z" fill="currentColor" fillOpacity=".5" strokeWidth="1.6"></path>
              </svg>
            </div>
            <h3>Grounded in politeness theory</h3>
            <p>Rewrites follow Brown & Levinson's face-saving strategies, not random paraphrasing.</p>
          </article>
        </div>
        <button type="button" className="text-link" data-nav="features">
          Explore all features
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14"></path>
            <path d="m13 6 6 6-6 6"></path>
          </svg>
        </button>
      </div>
    </section>
    <section className="section" id="how">
      <div className="wrap">
        <div className="section-head reveal">
          <h2>How it works</h2>
          <p>Three steps, inside the chat window you are already typing in.</p>
        </div>
        <div className="steps hover-reveal-grid">
          <div className="step neu reveal hover-reveal-card" tabIndex="0">
            <div className="step-num neu-inset">1</div>
            <h3>Write your draft</h3>
            <p>Type it the fast, rough way — in any chat app, up to 2,000 characters.</p>
          </div>
          <div className="step neu reveal hover-reveal-card" tabIndex="0">
            <div className="step-num neu-inset">2</div>
            <h3>Pick a tone</h3>
            <p>Professional, friendly, firm or short. Saylient rewrites it in one tap.</p>
          </div>
          <div className="step neu reveal hover-reveal-card" tabIndex="0">
            <div className="step-num neu-inset">3</div>
            <h3>Review & send</h3>
            <p>Read the suggestion, edit if you like, and send it yourself.</p>
          </div>
        </div>
      </div>
    </section>
    <section className="section" id="faq">
      <div className="wrap">
        <div className="section-head reveal">
          <h2>Questions, answered</h2>
        </div>
        <div className="faq-list">
          <details className="faq neu-sm reveal">
            <summary>
              Does Saylient send messages for me?
              <svg className="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6"></path>
              </svg>
            </summary>
            <div className="faq-body">
              <p>No — never. Saylient only suggests a polished version of your draft. You read it, edit it if you want, and send it yourself.</p>
            </div>
          </details>
          <details className="faq neu-sm reveal">
            <summary>
              Which apps does it work with?
              <svg className="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6"></path>
              </svg>
            </summary>
            <div className="faq-body">
              <p>The floating panel is built for 14 apps: WhatsApp, Instagram, Messenger, Telegram, Snapchat, TikTok, Discord, X, Gmail, Slack, LinkedIn, Microsoft Teams, Upwork and Fiverr.</p>
            </div>
          </details>
          <details className="faq neu-sm reveal">
            <summary>
              How does it choose the wording?
              <svg className="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6"></path>
              </svg>
            </summary>
            <div className="faq-body">
              <p>A fast rule engine handles everyday rewrites instantly. When a message needs nuance, the AI model takes over — guided by politeness theory, so requests stay firm without sounding rude.</p>
            </div>
          </details>
          <details className="faq neu-sm reveal">
            <summary>
              Is there a length limit?
              <svg className="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6"></path>
              </svg>
            </summary>
            <div className="faq-body">
              <p>Drafts can be up to 2,000 characters — enough for a full email paragraph or a long chat reply.</p>
            </div>
          </details>
        </div>
      </div>
    </section>
    <section className="section">
      <div className="wrap">
        <div className="cta-band cta-band--bare reveal">
          <h2>Say it the way you meant it.</h2>
          <p>Create an account to use Saylient in your own chats — or test the demo first, no sign-up needed.</p>
          <div className="hero-cta">
            <button type="button" className="btn btn-primary" data-nav="login" data-auth-mode="signup">Create free account</button>
            <button type="button" className="btn btn-ghost neu-sm" data-scroll="demo">Try the demo</button>
          </div>
        </div>
      </div>
    </section>
  </div>
  );
}
