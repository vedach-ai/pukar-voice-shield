// The one place that turns what a person said, typed or dictated into the answer text the call engine receives.
// Pure (no DOM, no timers, no network) so tests exercise exactly what the page runs.
//   fromBox(raw)             text from the Wispr Flow or typed box (confidence is always full)
//   fromMic(text, confidence) text from the browser recognizer
// Each returns { text, confidence?, intent, shown }: `text` goes to the engine, `intent` is the label, `shown` is what the
// person said, unchanged, for the transcript.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});
  if (typeof require !== 'undefined' && !P.wisprCleanup) require('./wisprCleanup.js');
  const W = () => P.wisprCleanup;

  function fromBox(raw, step) {
    const r = W().cleanup(raw, 1, step);
    // The engine decides (one interpreter), so pass the words, not a guessed yes or no.
    return { text: r.cleanedText || String(raw), intent: r.detectedIntent, shown: String(raw == null ? '' : raw).trim() };
  }
  // Chrome often reports confidence 0 for a final result, meaning "not available"; that must not read as a failed hearing.
  function fromMic(text, confidence, step) {
    const conf = confidence > 0 ? confidence : 0.8;
    const c = W().cleanup(text, conf, step);
    return { text: c.cleanedText, confidence: conf, intent: c.detectedIntent, shown: String(text == null ? '' : text).trim() };
  }
  P.answers = { fromBox, fromMic };
  if (typeof module !== 'undefined') module.exports = P.answers;
})();
