import { useEffect, useRef } from 'react';
import { initTearFooter } from '../lib/tear.js';

export default function Footer() {
  const rootRef = useRef(null);
  useEffect(() => initTearFooter(rootRef.current), []);
  return (
  <footer className="tpf" id="tpfFooter" ref={rootRef}>
    <svg className="tpf-stage" id="tpfStage" aria-hidden="true">
      <defs>
        <radialGradient id="tpfv" cx=".5" cy=".78" r=".75">
          <stop offset=".45" stopColor="#fff" stopOpacity="0"></stop>
          <stop offset="1" stopColor="#3a2a16" stopOpacity=".07"></stop>
        </radialGradient>
        <linearGradient id="tpfl" x1="0" y1="0" x2=".35" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".13"></stop>
          <stop offset=".55" stopColor="#fff" stopOpacity="0"></stop>
          <stop offset="1" stopColor="#001033" stopOpacity=".12"></stop>
        </linearGradient>
        <pattern id="tpfg" width="160" height="160" patternUnits="userSpaceOnUse">
          <image id="tpfGrainImg" width="160" height="160"></image>
        </pattern>
        <filter id="tpfd" x="-5%" y="-5%" width="110%" height="120%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0a1a3a" floodOpacity=".3"></feDropShadow>
        </filter>
        <filter id="tpff" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="-2" dy="4" stdDeviation="4" floodColor="#0a1a3a" floodOpacity=".26"></feDropShadow>
        </filter>
        <linearGradient id="tpffg0" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg1" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg2" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg3" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg4" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg5" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg6" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg7" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg8" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg9" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg10" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <linearGradient id="tpffg11" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7a888"></stop>
          <stop offset=".5" stopColor="#ece3d0"></stop>
          <stop offset="1" stopColor="#ffffff"></stop>
        </linearGradient>
        <path id="tpfs"></path>
      </defs>
      <rect className="tpf-paper-rect" width="100%" height="100%"></rect>
      <rect width="100%" height="100%" fill="url(#tpfv)" style={{mixBlendMode: "multiply"}}></rect>
      <rect id="tpfGrainPaper" width="100%" height="100%" fill="url(#tpfg)" opacity=".12" style={{display: "none"}}></rect>
      <g className="tpf-sheet-g" filter="url(#tpfd)">
        <path id="tpfRim" className="tpf-rim"></path>
        <use href="#tpfs" className="tpf-sheet"></use>
      </g>
      <use href="#tpfs" fill="url(#tpfl)"></use>
      <use id="tpfGrainSheet" href="#tpfs" fill="url(#tpfg)" opacity=".5" style={{display: "none"}}></use>
      <g filter="url(#tpff)" id="tpfFlapsG"></g>
    </svg>
    <div className="tpf-z tpf-top">
      <div className="tpf-row tpf-h" style={{"--i": "0"}}>
        <button type="button" className="tpf-ib tpf-up" id="tpfTop" aria-label="Back to top" title="Back to top">
          <svg viewBox="0 0 24 24" className="tpf-ico" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 5.5 8 12l6.5 6.5"></path>
          </svg>
        </button>
      </div>
      <span className="tpf-logo tpf-h" style={{"--i": "1"}} aria-hidden="true">
        <span className="tpf-logo-text">
          Saylient
          <span className="tpf-logo-dot"></span>
        </span>
      </span>
      <div className="tpf-h" style={{"--i": "2"}} title="Local time · Asia/Karachi">
        <span className="tpf-clock" id="tpfClock">
          PKT --
          <i aria-hidden="true">:</i>
          --
        </span>
      </div>
    </div>
    <nav className="tpf-z tpf-col tpf-h l" style={{"--i": "3"}} aria-label="product">
      <h3>
        product
        <svg viewBox="0 0 24 24" className="tpf-ico" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 15c1.8-3.2 3.6-3.2 5.4 0s3.6 3.2 5.4 0 3.6-3.2 5.4 0"></path>
        </svg>
      </h3>
      <ul>
        <li>
          <button type="button" data-nav="features">Features</button>
        </li>
        <li>
          <button type="button" data-nav="theory">Theory</button>
        </li>
        <li>
          <button type="button" data-nav="about">About</button>
        </li>
        <li>
          <button type="button" data-nav="features" data-goto="extension">Extension</button>
        </li>
      </ul>
    </nav>
    <nav className="tpf-z tpf-col tpf-h r" style={{"--i": "4"}} aria-label="resources">
      <h3>
        resources
        <svg viewBox="0 0 24 24" className="tpf-ico" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 15c1.8-3.2 3.6-3.2 5.4 0s3.6 3.2 5.4 0 3.6-3.2 5.4 0"></path>
        </svg>
      </h3>
      <ul>
        <li>
          <button type="button" data-scroll="demo">Demo</button>
        </li>
        <li>
          <button type="button" data-scroll="faq">FAQ</button>
        </li>
        <li>
          <button type="button" data-nav="login">Log in</button>
        </li>
      </ul>
    </nav>
    <button type="button" className="tpf-pin" id="tpfPin" data-pin="idle" aria-label="Re-pin: tear a new edge" title="Pull the pin">
      <span className="tpf-shadow" aria-hidden="true"></span>
      <span className="tpf-tilt">
        <span className="tpf-drop">
          <span className="tpf-body">
            <svg viewBox="0 0 100 200" className="tpf-pin-svg" aria-hidden="true">
              <defs>
                <linearGradient id="tpfps" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#943700"></stop>
                  <stop offset=".24" stopColor="#FF5F00"></stop>
                  <stop offset=".4" stopColor="#FFC29E"></stop>
                  <stop offset=".58" stopColor="#FF5F00"></stop>
                  <stop offset="1" stopColor="#572000"></stop>
                </linearGradient>
                <radialGradient id="tpfpt" cx=".38" cy=".3" r=".8">
                  <stop offset="0" stopColor="#FFC29E"></stop>
                  <stop offset=".55" stopColor="#FF5F00"></stop>
                  <stop offset="1" stopColor="#943700"></stop>
                </radialGradient>
                <linearGradient id="tpfpn" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#5b616b"></stop>
                  <stop offset=".4" stopColor="#f4f5f7"></stop>
                  <stop offset=".7" stopColor="#a3a9b2"></stop>
                  <stop offset="1" stopColor="#4a4f57"></stop>
                </linearGradient>
                <filter id="tpfpb" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="1.4"></feGaussianBlur>
                </filter>
              </defs>
              <path d="M48.3 112h3.4l-.7 76-1 4-1-4z" fill="url(#tpfpn)"></path>
              <ellipse cx="50" cy="191.5" rx="3.2" ry="1.1" fill="#0b1a33" opacity=".35"></ellipse>
              <path d="M28 103v6.5a22 7 0 0 0 44 0V103z" fill="url(#tpfps)"></path>
              <ellipse cx="50" cy="103" rx="22" ry="7" fill="url(#tpfpt)"></ellipse>
              <path d="M41.5 38c1.6 16 4.6 26 3 36-1.8 10-13 19-14.6 29h40.2c-1.6-10-12.8-19-14.6-29-1.6-10 1.4-20 3-36z" fill="url(#tpfps)"></path>
              <path d="M16 22v14a34 13 0 0 0 68 0V22z" fill="url(#tpfps)"></path>
              <ellipse cx="50" cy="22" rx="34" ry="13" fill="url(#tpfpt)"></ellipse>
              <ellipse cx="50" cy="22" rx="33" ry="12.3" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".8"></ellipse>
              <ellipse cx="37" cy="17.5" rx="12" ry="4" fill="#fff" opacity=".7" filter="url(#tpfpb)"></ellipse>
              <path d="M22 38c4 4.5 9.5 6.4 15 7" stroke="#fff" strokeOpacity=".35" strokeWidth="2" fill="none" strokeLinecap="round" filter="url(#tpfpb)"></path>
              <path d="M45 50c.8 8 1.6 14 .8 22" stroke="#fff" strokeOpacity=".45" strokeWidth="1.6" fill="none" strokeLinecap="round"></path>
            </svg>
          </span>
        </span>
      </span>
    </button>
    <div className="tpf-z tpf-brand tpf-ink">
      <div className="tpf-brand-top tpf-p" style={{"--i": "0"}}>
        <span className="tpf-eye">Saylient AI</span>
      </div>
      <span className="tpf-word">
        <span>Saylient.</span>
      </span>
    </div>
    <button type="button" className="tpf-z tpf-side tpf-ink tpf-p l" style={{"--i": "1", left: "15%"}} data-nav="features" data-goto="extension" aria-label="Extension">
      <span>extension</span>
      <svg viewBox="0 0 24 24" className="tpf-ico" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
      </svg>
    </button>
    <button type="button" className="tpf-z tpf-side tpf-ink tpf-p r" style={{"--i": "2", left: "85%"}} data-nav="theory" aria-label="Theory">
      <span>theory</span>
      <svg viewBox="0 0 24 24" className="tpf-ico" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <path d="M14 2v6h6"></path>
        <path d="M16 13H8"></path>
        <path d="M16 17H8"></path>
      </svg>
    </button>
    <div className="tpf-z tpf-foot tpf-ink">
      <span className="tpf-p" style={{"--i": "3"}}>© 2026 Saylient</span>
      <span className="tpf-credit tpf-p" style={{"--i": "4"}}>PAF-IAST FYP</span>
    </div>
  </footer>
  );
}
