// NLP-style password strength + passphrase generator — ported verbatim
// from the live build's app.js (signup preview only; nothing is sent).

export const COMMON_PW = [
  'password', 'password1', '123456', '12345678', '123456789', 'qwerty',
  'letmein', 'admin', 'welcome', 'iloveyou', 'monkey', 'dragon', 'football',
  'sunshine', 'master', 'shadow', 'superman', 'saylient', 'saylient123',
];

export const DICT_WORDS = [
  'password', 'welcome', 'hello', 'login', 'admin', 'user', 'love', 'god',
  'secret', 'summer', 'winter', 'spring', 'autumn', 'orange', 'banana',
  'monkey', 'dragon', 'tiger', 'lion', 'eagle', 'river', 'ocean', 'mountain',
  'happy', 'smile', 'coffee', 'pizza', 'computer', 'internet', 'pakistan',
  'india', 'london', 'paris', 'football', 'cricket', 'school', 'college',
  'friend', 'family', 'house', 'water', 'light', 'night', 'dream', 'heart',
  'stone', 'cloud', 'rain', 'snow', 'wind', 'fire', 'earth', 'star', 'moon',
  'sun', 'king', 'queen', 'prince', 'baby', 'angel', 'sweet', 'honey',
];

export const PW_WORDS = [
  'River', 'Mountain', 'Cloud', 'Tiger', 'Ocean', 'Forest', 'Lantern',
  'Harbor', 'Meadow', 'Copper', 'Velvet', 'Juniper', 'Cedar', 'Falcon',
  'Marble', 'Saffron', 'Willow', 'Ember', 'Compass', 'Breeze', 'Summit',
  'Canyon', 'Lagoon', 'Orchid', 'Pepper', 'Quartz', 'Saddle', 'Timber',
  'Umbra', 'Voyage', 'Walnut', 'Zephyr', 'Anchor', 'Beacon', 'Cinder',
  'Delta', 'Elm', 'Flint', 'Garnet', 'Hazel', 'Ivory', 'Jasper', 'Kite',
  'Linden', 'Mango', 'Nectar', 'Onyx', 'Pine', 'Quill', 'Rowan', 'Sage',
  'Thyme', 'Umber', 'Violet', 'Wren', 'Yarrow', 'Zinc', 'Almond', 'Birch',
  'Coral',
];

export function splitWords(pw) {
  const spaced = pw.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[^A-Za-z]+/g, ' ');
  return spaced.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
}

export function analysePassword(pw) {
  if (!pw) {
    return {
      score: 0, bits: 0, words: 0,
      tip: 'NLP tip: a passphrase of 4+ real words — like a tiny sentence — is both stronger and easier to remember than random symbols.',
      checks: { len: false, words: false, mix: false, clean: false },
    };
  }
  const lower = pw.toLowerCase();
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
  const bits = pool ? Math.round(pw.length * (Math.log(pool) / Math.log(2))) : 0;
  const words = splitWords(pw);
  const wordCount = words.length;
  let dictHits = 0;
  words.forEach((w) => { if (DICT_WORDS.indexOf(w) !== -1) dictHits++; });
  if (pw.length < 14) {
    DICT_WORDS.forEach((dw) => {
      if (dw.length >= 5 && lower.indexOf(dw) !== -1 && words.indexOf(dw) === -1) dictHits++;
    });
  }
  const isCommon =
    COMMON_PW.indexOf(lower) !== -1 || COMMON_PW.indexOf(lower.replace(/[^a-z]/g, '')) !== -1;
  const hasRepeat = /(.)\1\1/.test(pw);
  const hasSeq =
    /abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789|890|qwerty|asdf|zxcv/i.test(pw);
  const mix = /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw);
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (mix || (wordCount >= 3 && pw.length >= 14)) score++;
  if (bits >= 65 || wordCount >= 4) score++;
  if (isCommon) score = 0;
  else if (hasSeq || hasRepeat) score = Math.max(0, score - 1);
  if (dictHits >= 1 && wordCount <= 2 && pw.length < 14) score = Math.max(0, score - 1);
  score = Math.min(4, Math.max(0, score));
  let tip = '';
  if (isCommon) tip = 'This is one of the most common passwords — attackers try it first. Try a 4-word passphrase instead.';
  else if (hasSeq) tip = 'Avoid sequences like “abc” or “123” — they are guessed in seconds. Real, unrelated words work better.';
  else if (hasRepeat) tip = 'Repeated characters (“aaa”, “111”) add almost no strength. Add a different word instead.';
  else if (dictHits && wordCount <= 2) tip = 'A single everyday word is easy to guess, even with numbers added. Combine 3–4 unrelated words.';
  else if (wordCount >= 4) tip = 'Excellent — a multi-word passphrase. Length from real words beats short, complex strings.';
  else if (wordCount >= 3) tip = 'Good passphrase shape. Add one more word, a number and a symbol to make it very strong.';
  else if (pw.length < 12) tip = 'Make it longer with words you can picture — e.g. three objects from one room — rather than more symbols.';
  else tip = 'Strong. Passphrases built from unrelated words stay memorable without getting weak.';
  return {
    score, bits, words: wordCount, tip,
    checks: { len: pw.length >= 12, words: wordCount >= 3, mix: !!mix, clean: !isCommon && !hasSeq && !hasRepeat },
  };
}

export const PW_LABELS = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
export const PW_COLORS = ['#d64545', '#d64545', '#e08a1e', '#2E5A85', '#1e7d4f'];

export function generatePassphrase() {
  function pick() {
    return PW_WORDS[Math.floor(Math.random() * PW_WORDS.length)];
  }
  const chosen = [];
  while (chosen.length < 4) {
    const w = pick();
    if (chosen.indexOf(w) === -1) chosen.push(w);
  }
  const num = Math.floor(Math.random() * 90) + 10;
  const syms = ['!', '#', '*', '?', '@'];
  const sym = syms[Math.floor(Math.random() * syms.length)];
  return `${chosen.join('-')}${num}${sym}`;
}
