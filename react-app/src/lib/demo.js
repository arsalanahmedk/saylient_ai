// Built-in demo reply logic — ported verbatim from the live build's
// app.js. No backend, no API calls, nothing leaves the browser.
// The Try It demo and the hero cards use these exact reply texts.

export const SAMPLE_KEY = 'invoice #1048';

export const OUTS = {
  professional:
    "Hello, I hope you're well. This is a polite reminder that invoice #1048, issued two weeks ago, is still outstanding. Could you please arrange payment at your earliest convenience? Thank you.",
  friendly:
    "Hi there! Just a friendly nudge — invoice #1048 from two weeks ago is still open. Whenever you get a moment, we'd really appreciate the payment. Thanks so much!",
  firm: 'Hello, invoice #1048 is now two weeks overdue. Please arrange payment promptly, and let us know once it has been settled. Thank you.',
  short:
    'Hi — quick reminder that invoice #1048 is still unpaid after two weeks. Please pay when you can. Thank you!',
};

export const TONE_LABELS = {
  professional: 'Professional',
  friendly: 'Friendly',
  firm: 'Firm',
  short: 'Short',
};

export function clean(text) {
  let t = text.replace(/\s+/g, ' ').trim();
  t = t
    .replace(/\bplz\b/gi, 'please')
    .replace(/\basap\b/gi, 'as soon as possible')
    .replace(/\bu\b/gi, 'you')
    .replace(/\bthanks\b/gi, 'thank you');
  t = t.replace(/\bi\b/g, 'I');
  t = t.charAt(0).toUpperCase() + t.slice(1);
  if (!/[.!?]$/.test(t)) {
    t += '.';
  }
  return t;
}

export function genericRewrite(text, tone) {
  const body = clean(text);
  if (tone === 'friendly') {
    return `Hi there! ${body} Really appreciate it — thank you!`;
  }
  if (tone === 'firm') {
    return `Hello, ${body.charAt(0).toLowerCase()}${body.slice(1)} Please confirm once this is done. Thank you.`;
  }
  if (tone === 'short') {
    return body;
  }
  return `Hello, ${body.charAt(0).toLowerCase()}${body.slice(1)} Thank you.`;
}

export function polishDraft(text, tone) {
  return text.toLowerCase().indexOf(SAMPLE_KEY) !== -1
    ? OUTS[tone]
    : genericRewrite(text, tone);
}
