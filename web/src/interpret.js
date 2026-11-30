// The single interpreter of what a person says in answer to a yes/no question, in English, Hindi and Telugu
// (native script and romanized). Pure: no DOM, timers or network. Used by the call engine AND the speech cleanup,
// so the two can never disagree. Rules, in order:
//   1. a language word ("Telugu", "हिन्दी") switches language
//   2. a hedge ("I don't know", "पता नहीं", "తెలియదు", "no idea") is NEVER an answer: it contains the word for no
//   3. yes and no words together ("yes no", "हाँ नहीं") conflict: not an answer
//   4. a clear yes or no word is the answer
//   5. a statement about the scam ("the police called me", "वीडियो पर रहने को कहा") is a coercion signal, not a yes or no
//   6. anything else is unclear. Nothing is ever guessed.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});

  const YES = new Set(['yes', 'yeah', 'yep', 'yup', 'ya', 'haan', 'han', 'haa', 'ha', 'haanji', 'avunu', 'avunandi', 'avnu', 'aunu', 'avuna',
    'అవును', 'అవునండి', 'అవున', 'ఔను', 'హా', 'हाँ', 'हां', 'हा', 'हाँजी', 'हांजी']);
  const NO = new Set(['no', 'nope', 'nahi', 'nahin', 'nahee', 'nai', 'kaadu', 'kadu', 'ledu', 'ledhu', 'leduandi',
    'లేదు', 'కాదు', 'లేదండి', 'కాదండి', 'లేద', 'नहीं', 'नही', 'नहिं']);
  const YES_NUM = ['1', 'one', 'ek', 'okati', 'एक', 'ఒకటి'], NO_NUM = ['2', 'two', 'rendu', 'दो', 'రెండు'];
  const LANG_WORDS = {
    te: ['telugu', 'తెలుగు', 'तेलुगु'], hi: ['hindi', 'हिन्दी', 'हिंदी'],
    en: ['english', 'ఇంగ్లీష్', 'इंग्लिश', 'अंग्रेजी', 'अंग्रेज़ी']
  };
  // Hedges, written as whole words (apostrophes are removed first, so "don't" is "dont").
  const HEDGES = [
    'dont know', 'do not know', 'dunno', 'not sure', 'unsure', 'no idea', 'cant say', 'cannot say', 'dont remember', 'do not remember', 'maybe', 'not certain', 'dont understand', 'do not understand',
    'पता नहीं', 'पता नही', 'मालूम नहीं', 'मालूम नही', 'पक्का नहीं', 'पक्का नही', 'समझ नहीं', 'समझ नही', 'याद नहीं', 'शायद',
    'pata nahi', 'pata nahin', 'malum nahi', 'maloom nahi', 'pakka nahi', 'samajh nahi', 'shayad',
    'తెలియదు', 'తెలియదండి', 'తెలీదు', 'తెలియట్లేదు', 'ఏమో', 'అర్థం కాలేదు', 'pata ledu', 'teliyadu', 'telidu', 'emo'
  ];
  // Words about the scam itself. A person describing it is probably being coerced, but has not answered yes or no.
  const COERCION = /(?:cbi|police|arrest|digital arrest|money laundering|video call|stay on video|on video|install|download|aadhaar|otp|pay|money|rtgs|\bfd\b|पुलिस|सीबीआई|गिरफ़्तार|गिरफ्तार|वीडियो|पैसे|पैसा|ओटीपी|आधार|इंस्टॉल|इंस्टाल|ऐप|పోలీస్|పోలీసు|పోలీసులు|సీబీఐ|అరెస్ట్|అరెస్టు|వీడియో|డబ్బు|ఓటీపీ|ఆధార్|ఇన్‌స్టాల్|యాప్)/iu;

  const normalise = s => String(s == null ? '' : s).normalize('NFC').toLowerCase().replace(/['’`]/g, '');
  const tokens = s => normalise(s).split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
  const hasHedge = toks => { const padded = ' ' + toks.join(' ') + ' '; return HEDGES.some(h => padded.includes(' ' + tokens(h).join(' ') + ' ')); };

  // kind: empty | lang | yes | no | coercion | unclear   (plus `hedge: true` or `conflict: true` on unclear)
  function parseAnswer(text) {
    const toks = tokens(text);
    if (!toks.length) return { kind: 'empty' };
    if (toks.length === 1 || !toks.some(x => YES.has(x) || NO.has(x))) {
      for (const [lang, words] of Object.entries(LANG_WORDS)) if (toks.some(x => words.includes(x))) return { kind: 'lang', lang };
    }
    if (hasHedge(toks)) return { kind: 'unclear', hedge: true };
    const alone = toks.length === 1;
    const y = toks.filter(x => YES.has(x) || (alone && YES_NUM.includes(x))).length;
    const n = toks.filter(x => NO.has(x) || (alone && NO_NUM.includes(x))).length;
    if (y && n) return { kind: 'unclear', conflict: true };
    if (y) return { kind: 'yes' };
    if (n) return { kind: 'no' };
    if (COERCION.test(normalise(text))) return { kind: 'coercion' };
    return { kind: 'unclear' };
  }
  P.interpret = { parseAnswer, tokens, normalise, HEDGES };
  if (typeof module !== 'undefined') module.exports = P.interpret;
})();
