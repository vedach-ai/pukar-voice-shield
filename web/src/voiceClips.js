// Human-recorded voice clips (optional backup). A clip is used instead of the browser voice when one exists for the
// line AND language; otherwise Pukar speaks with the browser voice exactly as before, so nothing here is required.
//  - Clips shipped with the app live in web/audio/ and are listed in web/audio/manifest.json.
//  - The saved senior's name is not recorded. A line like "Hello {name}. This is Pukar." is stored as two clips
//    (before and after the name); the name in between is spoken with the browser voice, so it always matches Setup.
//  - Nothing here touches the network except fetching audio/manifest.json and audio files from the same site.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});
  if (typeof require !== 'undefined' && !P.strings) require('./strings.js');

  // Every line Pukar can say aloud (engine `say` effects plus the family-message fallback).
  const SPOKEN_KEYS = ['hello', 'greet', 'family_intro', 'family_intro_chat', 'family_text', 'call_family', 'retry', 'retry_text',
    'q_arrest', 'q_arrest_alt', 'q_instruct', 'q_instruct_alt', 'q_instruct_chat', 'q_instruct_chat_alt', 'q_money', 'q_money_alt',
    'scam_line', 'scam_line_chat', 'call_1930', 'money_no', 'no_threat', 'advice_unsure', 'callback', 'ask_code', 'code_wrong',
    'code_failed', 'ask_details', 'details_done', 'officer', 'coach', 'officer2'];
  const LANGS = ['te', 'hi', 'en'];

  // Pure helpers (no browser needed) ------------------------------------------------
  function pieces(lang, key) {
    const row = P.strings.S[key];
    const tpl = row && (row[lang] || row.en) || '';
    return tpl.split('{name}');
  }
  const clipId = (lang, key, n, i) => lang + '/' + key + (n > 1 ? '.' + (i + 1) : '');
  // Text a person reads aloud for one clip: the piece without the leading punctuation left over from the name split.
  const readable = s => s.replace(/^[\s.,;:!?।]+/, '').trim();
  // Every clip to record for a language: [{ id, key, part, parts, text }]
  function lines(lang) {
    const out = [];
    for (const key of SPOKEN_KEYS) {
      const ps = pieces(lang, key);
      ps.forEach((p, i) => { if (readable(p)) out.push({ id: clipId(lang, key, ps.length, i), key, part: i + 1, parts: ps.length, text: readable(p), full: P.strings.S[key][lang] || P.strings.S[key].en }); });
    }
    return out;
  }
  const scriptOf = s => /[ఀ-౿]/.test(s) ? 'te' : /[ऀ-ॿ]/.test(s) ? 'hi' : 'en';
  P.clipsPure = { SPOKEN_KEYS, LANGS, pieces, clipId, readable, lines, scriptOf };

  if (typeof window === 'undefined' && typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = P.clipsPure;
    return;
  }

  // Browser side ------------------------------------------------------------------
  let manifest = null, current = null, token = null;
  const urlCache = new Map();

  async function loadManifest() {
    if (manifest) return manifest;
    manifest = { clips: {} };
    try { const r = await fetch('audio/manifest.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); if (j && j.clips) manifest = j; } } catch (e) {}
    return manifest;
  }
  async function srcFor(id, text) {
    const ckey = id + '|' + text;
    if (urlCache.has(ckey)) return urlCache.get(ckey);
    let src = null;
    { const m = await loadManifest(); if (m.clips[id]) src = 'audio/' + m.clips[id]; }
    if (src) urlCache.set(ckey, src);
    return src;
  }

  function playUrl(src) {
    return new Promise(resolve => {
      const a = new Audio(src); a.volume = 1;
      let done = false;
      const fin = ok => { if (done) return; done = true; clearTimeout(guard); if (current && current.audio === a) current = null; resolve(ok); };
      const guard = setTimeout(() => fin(false), 40000);
      current = { audio: a, fin };
      a.onended = () => fin(true); a.onerror = () => fin(false);
      const p = a.play(); if (p && p.catch) p.catch(() => fin(false));
    });
  }
  function stop() {
    token = null;
    if (current) { const c = current; current = null; try { c.audio.pause(); } catch (e) {} c.fin(false); }
  }

  // Plays a spoken line from clips. Resolves true when the line was handled by clips (even if stopped part-way),
  // false when no complete set of clips exists, so the caller falls back to the browser voice.
  // speakName(name) is called for the {name} gap and may resolve to anything.
  async function play(key, lang, name, speakName) {
    if (!key || !P.strings.S[key]) return false;
    const ps = pieces(lang, key), ids = ps.map((p, i) => readable(p) ? clipId(lang, key, ps.length, i) : null);
    const srcs = [];
    for (let i = 0; i < ids.length; i += 1) { if (ids[i] === null) { srcs.push(null); continue; } const s = await srcFor(ids[i], readable(ps[i])); if (!s) return false; srcs.push(s); }
    const mine = token = {};
    for (let i = 0; i < ps.length; i += 1) {
      if (token !== mine) return true;
      if (srcs[i]) { const ok = await playUrl(srcs[i]); if (token !== mine) return true; if (!ok && i === 0) return false; }
      if (i < ps.length - 1 && name && speakName) { try { await speakName(String(name)); } catch (e) {} }
    }
    return true;
  }
  // Which clips exist for a language: { id: 'shipped' }.
  async function haveMap(lang) {
    const m = await loadManifest(), out = {};
    for (const l of lines(lang)) if (m.clips[l.id]) out[l.id] = 'shipped';
    return out;
  }
  async function available(lang) { const h = await haveMap(lang), all = lines(lang); return { have: Object.keys(h).length, total: all.length }; }

  P.clips = { SPOKEN_KEYS, lines, play, stop, available, haveMap, loadManifest, scriptOf, readable, pieces };
})();
