// Login orbit chips + live-rewrite examples — data ported verbatim from
// the live build's app.js. Rendered imperatively by LoginView (same
// markup/strings as the original innerHTML build).

export const ORBIT_ICONS = {
  chat: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"/></svg>',
  sparkle: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  pen: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  shield: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/><path d="m9 11.5 2 2 4-4"/></svg>',
};

export const PLATFORM_ICONS = {
  gmail: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
  linkedin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 10.5V18"/><path d="M6.5 6.5h.01"/><path d="M11 18v-7.5"/><path d="M11 14c0-1.9 1.3-3.5 3.2-3.5S17.5 12.1 17.5 14v4"/></svg>',
  upwork: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 4.5V12a5.5 5.5 0 0 0 11 0V4.5"/><path d="M19 12.5v-7"/><path d="m16.3 7.7 2.7-2.7 2.7 2.7"/></svg>',
  fiverr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 3.5h-1.7a2.3 2.3 0 0 0-2.3 2.3v14.7"/><path d="M8 10h5.5"/><path d="M18 10.5v10"/><path d="M18 6h.01"/></svg>',
  whatsapp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M9.1 8.4c-.2 3.4 2.6 6.2 6 6l.6-2-2.6-1.1-1 1a5.8 5.8 0 0 1-2.4-2.4l1-1-1.1-2.6z"/></svg>',
};

export const ORBIT = [
  { type: 'tone', label: 'Polite', toneKey: 'polite', r: 124, a: 90 },
  { type: 'tone', label: 'Friendly', toneKey: 'friendly', r: 124, a: 210, rev: true },
  { type: 'tone', label: 'Firm', toneKey: 'firm', r: 124, a: 330 },
  { type: 'platform', label: 'Gmail', key: 'gmail', r: 182, a: 18 },
  { type: 'platform', label: 'LinkedIn', key: 'linkedin', r: 182, a: 90 },
  { type: 'platform', label: 'Upwork', key: 'upwork', r: 182, a: 162, rev: true },
  { type: 'platform', label: 'Fiverr', key: 'fiverr', r: 182, a: 234 },
  { type: 'platform', label: 'WhatsApp', key: 'whatsapp', r: 182, a: 306, rev: true },
  { type: 'icon', icon: 'chat', r: 238, a: 40 },
  { type: 'icon', icon: 'sparkle', r: 238, a: 112, rev: true },
  { type: 'icon', icon: 'check', r: 238, a: 184 },
  { type: 'icon', icon: 'pen', r: 238, a: 256 },
  { type: 'icon', icon: 'shield', r: 238, a: 328 },
];

export const RW_EXAMPLES = [
  {
    key: 'gmail', meta: 'Gmail · Professional', tone: 'Professional', toneKey: 'polite',
    before: 'hi, invoice #1048 is still unpaid. plz pay asap, its been 2 weeks',
    after: "Hello, I hope you're well. This is a polite reminder that invoice #1048, issued two weeks ago, is still outstanding. Could you please arrange payment at your earliest convenience? Thank you.",
  },
  {
    key: 'whatsapp', meta: 'WhatsApp · Friendly', tone: 'Friendly', toneKey: 'friendly',
    before: 'cant make it today, something came up. sorry',
    after: "Hi! Really sorry — something has come up and I can't make it today. Could we move it to tomorrow instead? Thanks so much for understanding!",
  },
  {
    key: 'linkedin', meta: 'LinkedIn · Firm', tone: 'Firm', toneKey: 'firm',
    before: 'still waiting on those files. third time asking now',
    after: "Hello, I'm still waiting on the files requested earlier — this is my third follow-up. Please send them today so we can keep the project on schedule. Thank you.",
  },
  {
    key: 'upwork', meta: 'Upwork · Friendly', tone: 'Friendly', toneKey: 'friendly',
    before: 'your price is way too high. do it cheaper or forget it',
    after: "Hi, thanks for the quote! It's a little above my budget at the moment — is there any flexibility on the price? I'd really like to work with you on this.",
  },
];

export function buildOrbitHtml() {
  let orbitHtml = '';
  ORBIT.forEach((c, i) => {
    const startA = c.rev ? (360 - c.a) % 360 : c.a;
    const delay = (-(startA / 360) * 20).toFixed(2) + 's';
    const cls = 'orbit-chip' + (c.type === 'tone' ? ' tone' : '') + (c.type === 'icon' ? ' icon' : '');
    const inner =
      c.type === 'icon'
        ? ORBIT_ICONS[c.icon]
        : c.type === 'platform'
          ? (PLATFORM_ICONS[c.key] || '') + c.label
          : c.label;
    let data = '';
    if (c.key) data += ` data-platform="${c.key}"`;
    if (c.toneKey) data += ` data-tone-chip="${c.toneKey}"`;
    orbitHtml +=
      `<span class="orbit-arm${c.rev ? ' rev' : ''}" style="--d:${delay}">` +
      `<span class="orbit-pos" style="--r:${c.r}px;--in-delay:${(0.15 + i * 0.07).toFixed(2)}s">` +
      `<span class="${cls}"${data}>${inner}</span></span></span>`;
  });
  return orbitHtml;
}
