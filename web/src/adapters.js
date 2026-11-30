// Simulated integrations. Each has the contract a real service would have to keep (see PUKAR_SPEC section 8).
// Nothing here touches the network.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});
  if (typeof require !== 'undefined' && !P.strings) require('./strings.js');
  const SPEECH_LANG = P.strings.SPEECH_LANG;

  // Placeholder only. Not a real number.
  const PUKAR_NUMBER = '+91 00000 00000';

  class SimTelephony {
    constructor() { this.active = false; this.log = []; }
    startCall({ callerType }) { this.active = true; this.log.push({ ev: 'call_started', callerType }); }
    hangUp() { if (this.active) this.log.push({ ev: 'call_ended' }); this.active = false; }
  }

  const SimWhatsApp = {
    // wa.me/<digits>?text=<encoded> is the usual click-to-chat form [unverified in this session]. Never opened by the app.
    buildLink(number, text) {
      const digits = String(number || '').replace(/\D+/g, '');
      return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text || '');
    }
  };

  class SimFamilyAlert {
    constructor() { this.sent = []; }
    send(familyNumber, text, channel) {
      const rec = { to: familyNumber, text, channel: 'simulated', via: channel || 'card' };
      this.sent.push(rec);
      return rec;
    }
  }

  // Scripted speech: for tests and the no-mic demo. listen() returns queued utterances, null = silence.
  class ScriptedSpeech {
    constructor(script) { this.queue = (script || []).slice(); this.spoken = []; this.supported = true; }
    async speak(text, lang) { this.spoken.push({ text, lang }); return true; }
    async listen() { return this.queue.length ? this.queue.shift() : null; }
    stop() {}
  }

  // Browser Web Speech API. If recognition or a voice for the language is missing, speak() resolves
  // false and listen() resolves {error}, so the UI falls back to captions and buttons.
  class WebSpeechAdapter {
    constructor(win) {
      this.win = win;
      this.synth = win.speechSynthesis || null;
      this.Rec = win.SpeechRecognition || win.webkitSpeechRecognition || null;
      this.rec = null; this.waited = false; this.noVoice = null; this.onNoVoice = null; this.micGranted = false;
    }
    get canListen() { return !!this.Rec; }
    get canSpeak() { return !!this.synth; }
    // Voices come from the device and browser, not from this app. Names that usually mark better voices
    // (Natural, Neural, Online, Google) rank first; eSpeak and compact voices rank last. A heuristic, unverified on real phones.
    voicesFor(lang) {
      if (!this.synth) return [];
      const want = SPEECH_LANG[lang].toLowerCase(), base = want.split('-')[0];
      const score = v => (v.lang.toLowerCase() === want ? 1 : 0) + (/natural|neural/i.test(v.name) ? 3 : 0) +
        (/online|google/i.test(v.name) ? 2 : 0) - (/espeak|compact/i.test(v.name) ? 3 : 0);
      return (this.synth.getVoices() || []).filter(v => v.lang && v.lang.toLowerCase().split(/[-_]/)[0] === base)
        .map((v, i) => ({ v, s: score(v), i })).sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.v);
    }
    voiceFor(lang) { return this.voicesFor(lang)[0] || null; }
    // Chrome fills the voice list late. Wait for it once (up to 1.5 s) instead of treating an empty list as "no voice".
    ready() {
      if (!this.synth || this.waited || (this.synth.getVoices() || []).length) return Promise.resolve();
      return new Promise(resolve => {
        const fin = () => { this.waited = true; clearTimeout(timer); try { this.synth.removeEventListener('voiceschanged', fin); } catch (e) {} resolve(); };
        const timer = setTimeout(fin, 1500);
        try { this.synth.addEventListener('voiceschanged', fin); } catch (e) {}
      });
    }
    voiceReport() {
      const o = {}; for (const l of ['en', 'hi', 'te']) o[l] = this.voicesFor(l).map(v => v.name); return o;
    }
    // Chat may ask the browser to use one available voice when an installed
    // Hindi/Telugu voice is absent. Explicitly assigning that voice avoids a Chrome
    // edge case where an unsupported language tag can result in a silent utterance.
    // Captions remain the authoritative Telugu text; an English fallback is audible,
    // but is not represented as a genuine Telugu voice.
    async speak(text, lang, allowBrowserFallback) {
      const ticket = this.speechTicket = {};
      await this.ready();
      if (this.speechTicket !== ticket) return false;
      if (lang === 'te') {
        if (this.synth) {
          // Use the browser's Telugu selection as a final attempt. An unrelated
          // language voice can silently skip Telugu script.
          for (const voice of [...this.voicesFor(lang), null]) {
            const ok = await this.speakWithVoice(text, lang, voice, true);
            if (this.speechTicket !== ticket) return false;
            if (ok) return true;
          }
        }
        this.noVoice = lang;
        if (this.onNoVoice) this.onNoVoice(lang);
        return false;
      }
      return this.speakWithVoice(text, lang, this.voiceFor(lang), allowBrowserFallback);
    }
    speakWithVoice(text, lang, v, allowBrowserFallback) {
      return new Promise(resolve => {
        if (!this.synth) return resolve(false);
        const u = new this.win.SpeechSynthesisUtterance(text);
        if (!v && !allowBrowserFallback) { this.noVoice = lang; if (this.onNoVoice) this.onNoVoice(lang); return resolve(false); }
        const fallback = !v && allowBrowserFallback && lang !== 'te' ? (this.synth.getVoices() || [])[0] : null;
        if (v || fallback) u.voice = v || fallback;
        u.lang = (v || !fallback) ? SPEECH_LANG[lang] : fallback.lang;
        u.rate = 0.8; u.volume = 1;   // always full: never inherit a lower level
        let done = false;
        const fin = ok => {
          if (done) return;
          done = true; clearTimeout(guard); if (this._fin === fin) this._fin = null;
          if (ok) this.noVoice = null;
          else if (lang !== 'te') { this.noVoice = lang; if (this.onNoVoice) this.onNoVoice(lang); }
          resolve(ok);
        };
        this._fin = fin;   // stop() settles this at once; some voices never send an end or cancel event (CR-042)
        const guard = setTimeout(() => fin(false), 2500 + text.length * 120); // some browsers never fire onend
        let started = false;
        u.onstart = () => { started = true; };
        u.onend = () => fin(lang !== 'te' || started); u.onerror = () => fin(false);
        try { this.synth.cancel(); this.synth.speak(u); } catch (e) { fin(false); }
      });
    }
    // Ask for microphone access once before starting recognition. Some Chromium builds otherwise
    // turn a denied/unavailable microphone into a misleading `no-speech` response.
    async ensureMicrophone() {
      if (this.micGranted) return true;
      const media = this.win.navigator && this.win.navigator.mediaDevices;
      if (!media || typeof media.getUserMedia !== 'function') return true; // recognition owns permission in older browsers
      // Already allowed: do not open and close the microphone first. Starting recognition right after a stream is released made
      // the FIRST press hear nothing on Windows Chrome while the second worked (CR-083).
      try {
        const perm = this.win.navigator.permissions && await this.win.navigator.permissions.query({ name: 'microphone' });
        if (perm && perm.state === 'granted') { this.micGranted = true; return true; }
      } catch (e) { /* the permissions API cannot answer for the microphone: ask below */ }
      try {
        const stream = await media.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
        this.micGranted = true;
        await new Promise(r => setTimeout(r, 500));   // let the device close before recognition opens it
        return true;
      } catch (e) {
        return { error: (e && e.name) || 'mic-unavailable' };
      }
    }
    // Resolves {text, confidence} on speech, null on real silence, or {error} when the microphone did not work
    // (not allowed, no device, language not supported, or recognition ended at once). Errors are NOT silence.
    // One quiet retry when recognition ends at once without hearing anything: the first start after the browser or the device
    // wakes is the one that fails; the family is not told about a hiccup (CR-083).
    async listen(lang, timeoutMs, onReady) {
      const first = await this.listenOnce(lang, timeoutMs, onReady);
      const same = () => this.listenTicket && this.listenTicket === this._issued;   // no stop() and no newer listen meanwhile
      if (first && first.error === 'ended-early' && same()) {
        await new Promise(r => setTimeout(r, 400));
        if (same()) return this.listenOnce(lang, timeoutMs, onReady);
      }
      return first;
    }
    async listenOnce(lang, timeoutMs, onReady) {
      const ticket = this.listenTicket = this._issued = {};
      const access = await this.ensureMicrophone();
      if (this.listenTicket !== ticket) return { error: 'aborted' };
      if (access !== true) return access;
      return new Promise(resolve => {
        if (!this.Rec) return resolve({ error: 'unsupported' });
        const r = new this.Rec(), t0 = Date.now();
        this.rec = r; r.lang = SPEECH_LANG[lang]; r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
        let got = null, err = null, done = false, interim = null;
        const heard = this.lastListen = { audio: false, sound: false, words: false };   // why a silence was a silence (CR-082)
        const fin = () => {
          if (done) return; done = true; clearTimeout(timer);
          if (this.rec === r) this.rec = null;
          if (err && err !== 'no-speech' && err !== 'aborted') return resolve({ error: err });
          if (got) return resolve(got);
          // Chrome sometimes ends after speech with words but no final result (another app took the microphone, or the audio was cut):
          // use the last words it heard instead of throwing them away. Confidence unknown (0 is read as unknown by answers.js).
          if (interim) return resolve({ text: interim, confidence: 0 });
          if (!err && Date.now() - t0 < 1200) return resolve({ error: 'ended-early' });
          resolve(null);
        };
        const timer = setTimeout(() => { try { r.stop(); } catch (e) {} setTimeout(fin, 400); }, timeoutMs || 6000);
        r.onaudiostart = () => { heard.audio = true; if (!done && this.listenTicket === ticket && onReady) onReady(); };
        r.onsoundstart = () => { heard.sound = true; };
        r.onresult = e => {
          for (let i = e.resultIndex || 0; i < e.results.length; i += 1) {
            const a = e.results[i] && e.results[i][0];
            if (a && a.transcript && a.transcript.trim()) { heard.words = true; if (!e.results[i].isFinal) interim = a.transcript; }
            if (a && e.results[i].isFinal) {
              if (a.transcript.trim()) got = { text: a.transcript, confidence: a.confidence };
              else err = 'no-speech';
              fin();
              try { r.abort(); } catch (e) {}
              break;
            }
          }
        };
        r.onerror = e => { err = (e && e.error) || 'error'; fin(); }; r.onend = fin;
        try { r.start(); } catch (e) { err = 'start-failed'; fin(); }
      });
    }
    stop() {
      this.speechTicket = null;
      this.listenTicket = null;
      try { if (this.rec) this.rec.abort(); } catch (e) {}
      try { if (this.synth) this.synth.cancel(); } catch (e) {}
      if (this._fin) this._fin(false);
    }
  }

  P.adapters = { PUKAR_NUMBER, SimTelephony, SimWhatsApp, SimFamilyAlert, ScriptedSpeech, WebSpeechAdapter };
  if (typeof module !== 'undefined') module.exports = P.adapters;
})();
