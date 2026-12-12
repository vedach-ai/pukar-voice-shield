// Deterministic, local transcript cleanup for the Pukar demo. It does not call a service,
// retain microphone audio, or make a safety decision from low-confidence speech.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});
  if (typeof require !== 'undefined' && !P.interpret) require('./interpret.js');
  const FILLERS = /\b(?:uh+|um+|erm+|ah+|like|please|can you|speak softly|whisper(?:ing)?|i mean)\b/gi;

  function normalise(value) {
    return String(value == null ? '' : value).normalize('NFC').replace(FILLERS, ' ').replace(/\s+/g, ' ').trim();
  }

  // JavaScript's word-boundary only knows ASCII letters, so Telugu and Devanagari words are matched as whole tokens instead.
  const YES_WORDS = new Set(['yes', 'yeah', 'yep', 'haan', 'haa', 'han', 'ha', 'hanji', 'avunu', 'avnu', 'aunu', 'avuna',
    'అవును', 'ఔను', 'అవున', 'हाँ', 'हां', 'हाँ', 'हा', 'हाँजी', 'हांजी']);
  const NO_WORDS = new Set(['no', 'nope', 'nahin', 'nahi', 'nahee', 'kaadu', 'kadu', 'ledu', 'ledhu', 'లేదు', 'కాదు', 'లేద',
    'नहीं', 'नही', 'नहिं', 'नाहीं']);
  const COERCION = /(?:cbi|police|arrest|digital arrest|money laundering|video call|stay on video|install|download|aadhaar|otp|pay|money|rtgs|fd|पुलिस|सीबीआई|गिरफ़्तार|गिरफ्तार|वीडियो|पैसे|पैसा|ओटीपी|आधार|పోలీస్|పోలీసు|సీబీఐ|అరెస్ట్|అరెస్టు|వీడియో|డబ్బు|ఓటీపీ|ఆధార్)/iu;

  // "I do not know" contains the word for no in Hindi, so hedges are checked first and never read as an answer.
  const UNSURE = /(?:पता नहीं|पता नही|मालूम नहीं|समझ नहीं|pata nahi|pata nahin|malum nahi|samajh nahi|తెలియదు|తెలీదు|తెలియదండి|don'?t know|do not know|not sure|no idea)/iu;
  function detectIntent(cleaned, step) {
    const k = P.interpret.parseAnswer(cleaned, { step }).kind;
    return k === 'yes' ? 'YES' : k === 'no' ? 'NO' : k === 'coercion' ? 'COERCION' : 'UNCLEAR';
  }

  function cleanup(rawText, confidence, step) {
    const raw = String(rawText == null ? '' : rawText);
    const safeConfidence = typeof confidence === 'number' ? confidence : 1;
    if (!raw.trim() || safeConfidence < 0.5) {
      return { rawText: raw, cleanedText: '', detectedIntent: 'UNCLEAR', latencyMs: 0 };
    }
    const cleanedText = normalise(raw);
    return {
      rawText: raw,
      cleanedText,
      detectedIntent: detectIntent(cleanedText, step),
      latencyMs: Math.min(1900, 140 + cleanedText.length * 12)
    };
  }

  // Engine input is only synthesized for explicit yes/no or an explicit coercion signal.
  // Unknown speech stays unknown and is handled by the engine's normal retry path.
  function toEngineAnswer(result) {
    if (!result || result.detectedIntent === 'UNCLEAR') return null;
    if (result.detectedIntent === 'YES' || result.detectedIntent === 'COERCION') return 'yes';
    if (result.detectedIntent === 'NO') return 'no';
    return null;
  }

  P.wisprCleanup = { cleanup, detectIntent, toEngineAnswer };
  if (typeof module !== 'undefined') module.exports = P.wisprCleanup;
})();
