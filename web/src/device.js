// Device modes, keypad input, family-alert variants and coordinator list (spec section 15).
// Presentation only: the engine is untouched. Everything is simulated; nothing touches the network.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});
  const D = { mode: 'smart', coord: [], bankFlags: [] };

  // SMS length: GSM-7 text is 160 chars single / 153 per part; any non-Latin character forces UCS-2: 70 / 67.
  // These limits come from provider documentation read on 2026-11-15 and are unverified by us on a real handset.
  function smsParts(text) {
    const chars = Array.from(String(text)).length, unicode = /[^\x00-\x7F]/.test(text);
    const single = unicode ? 70 : 160, multi = unicode ? 67 : 153;
    return { chars, unicode, parts: chars <= single ? 1 : Math.ceil(chars / multi) };
  }

  // Pure mapping from a pressed key to an engine event. buf = digits typed so far for the code step.
  function keyToEvent(key, step, buf) {
    buf = buf || '';
    if (step === 'code') {
      if (/^[0-9]$/.test(key)) return { buf: buf + key };
      if (key === '*') return { buf: '' };
      if (key === '#') return buf ? { buf: '', ev: { type: 'ANSWER', text: buf, source: 'typed' } } : { buf };
      return { buf };
    }
    if (step === 'q_arrest' || step === 'q_instruct' || step === 'q_money') {
      if (key === '1' || key === '2') return { buf: '', ev: { type: 'ANSWER', text: key, source: 'button' } };
      if (key === '0') return { buf: '', ev: { type: 'REPEAT' } };
    }
    return { buf };
  }

  // Hold-to-call (CR-027): pure decision. key held for heldMs; savedKey is the speed-dial key (2 to 9).
  const HOLD_MS = 700;
  function holdDecision(key, savedKey, heldMs) {
    if (key === '1') return 'voicemail';
    if (key !== String(savedKey)) return 'other';
    return heldMs >= HOLD_MS ? 'call' : 'short';
  }

  // Which code the engine compares against. Feature phone: keypad PIN. Other modes: the code word.
  function codeFor(setup, mode) { return mode === 'feature' ? (setup.pin || '') : setup.codeWord; }
  function canStart(setup, mode) { return mode !== 'feature' || !!setup.pin; }

  P.device = { D, smsParts, keyToEvent, holdDecision, HOLD_MS, codeFor, canStart };
  if (typeof module !== 'undefined') module.exports = P.device;
  if (typeof document === 'undefined') return;

  const $ = id => document.getElementById(id);
  let app = null, buf = '';
  const tt = k => P.strings.t(app.lang, k);

  function dots() { $('kp-display').textContent = buf ? '•'.repeat(buf.length) : ''; }
  function press(key) {
    if (!app.session || app.session.ended) return;
    const r = keyToEvent(key, app.session.step, buf);
    buf = r.buf; dots();
    if (r.ev) app.send(r.ev);
  }
  function setMode(m) {
    if (m === 'wa') { D.mode = 'wa'; app.showScreen('chat'); }   // there is no chat tab any more; open the chat screen directly
    else D.mode = m;
    document.querySelectorAll('[data-device]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.device === D.mode)));
    $('screen-sim').classList.toggle('dev-feature', D.mode === 'feature');
    $('holdpad').hidden = D.mode !== 'feature';
    app.note('dev-note', D.mode === 'feature' ? 'ui_dev_note_feature' : 'ui_dev_note_smart');
    buf = ''; dots();
  }
  function alertEl(text, channel) {
    const chan = channel || (app.setup && app.setup.famChan) || 'card';
    const d = document.createElement('div'); d.className = 'alert alert-' + chan;
    const body = document.createElement('div');
    body.textContent = (chan === 'voice' ? tt('ui_fam_voice') + ': ' : '') + text;
    d.appendChild(body);
    if (chan === 'sms') {
      const s = smsParts(text), m = document.createElement('small'); m.className = 'smsinfo';
      m.textContent = tt('ui_sms_info').replace('{n}', s.chars).replace('{p}', s.parts);
      d.appendChild(m);
    }
    return d;
  }
  function coordAdd(text, channel) {
    const s = app.setup || {};
    D.coord.push({ name: s.name, to: s.familyNumber, chan: channel || s.famChan || 'card', time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), text });
    renderCoord();
  }
  function bankFlagAdd(flag, wispr, setup) {
    D.bankFlags.push({
      flag,
      wispr: wispr || {},
      familyEmail: (setup && setup.familyEmail) || '',
      bankEmail: (setup && setup.bankEmail) || '',
      cyberEmail: (setup && setup.cyberEmail) || ''
    });
    renderCoord();
  }
  function bankFlagCard(entry) {
    const flag = entry.flag;
    const c = document.createElement('section'); c.className = 'bank-flag';
    const h = document.createElement('h2'); h.textContent = tt('ui_bank_flag_title'); c.appendChild(h);
    const badge = document.createElement('span'); badge.className = 'sim-badge'; badge.textContent = tt('ui_simulation'); c.appendChild(badge);
    [['seniorName', flag.seniorName], ['phoneNumber', flag.phoneNumber], ['timestamp', flag.timestamp], ['riskType', flag.riskType]].forEach(pair => {
      const p = document.createElement('p'); const b = document.createElement('b'); b.textContent = pair[0] + ': ';
      p.append(b, document.createTextNode(pair[1] || '—')); c.appendChild(p);
    });
    ['ui_never_account', 'ui_never_aadhaar', 'ui_never_otp'].forEach(key => {
      const b = document.createElement('span'); b.className = 'never-badge'; b.textContent = tt(key); c.appendChild(b);
    });
    const subject = 'Pukar simulation: structured incident summary';
    const cleaned = entry.wispr.cleanedText || 'No cleaned speech summary was available.';
    const body = [
      'SIMULATION ONLY - no message has been sent by Pukar.',
      'Senior: ' + (flag.seniorName || '—'),
      'Time: ' + (flag.timestamp || '—'),
      'Risk: ' + flag.riskType,
      'Wispr Flow cleaned summary: ' + cleaned,
      '',
      '1930 golden-hour checklist:',
      '1. Call 1930 now if money was sent.',
      '2. Keep only the amount and time; do not share OTP, PIN, Aadhaar, card or account details.',
      '3. Call the senior and the family contact.'
    ].join('\n');
    const addMail = (email, label) => {
      if (!email) return;
      const a = document.createElement('a'); a.textContent = tt(label) + ': ' + email;
      a.href = 'mailto:' + encodeURIComponent(email) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      c.appendChild(a);
    };
    if (entry.familyEmail || entry.bankEmail || entry.cyberEmail) { const intro = document.createElement('p'); intro.className = 'note'; intro.textContent = tt('ui_mail_intro'); c.appendChild(intro); }
    addMail(entry.familyEmail, 'ui_email_summary');
    addMail(entry.bankEmail, 'ui_email_bank');
    addMail(entry.cyberEmail, 'ui_email_cyber');
    return c;
  }
  function renderCoord() {
    const s = app.setup, el = $('coord-body');
    if (!s) { el.textContent = tt('ui_coord_none'); return; }
    const rows = D.coord.length || 0;
    el.textContent = '';
    const channels = (s.famChans || [s.famChan || 'card']).map(chan => tt('ui_fam_' + chan)).join(', ');
    const p = document.createElement('p'); p.textContent = s.name + ' · ' + s.familyNumber + ' · ' + channels + ' · ' + tt('ui_coord_alerts') + ': ' + rows;
    el.appendChild(p);
    D.coord.forEach(c => { const q = document.createElement('p'); q.className = 'mono'; q.textContent = c.time + ' · ' + (c.text || c.name); el.appendChild(q); });
    D.bankFlags.forEach(entry => el.appendChild(bankFlagCard(entry)));
  }
  function init(a) {
    app = a;
    document.querySelectorAll('[data-device]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.device)));
    document.querySelectorAll('#keypad [data-key]').forEach(b => b.addEventListener('click', () => press(b.dataset.key)));
    document.querySelectorAll('#holdpad [data-hold]').forEach(b => {
      let t0 = 0;
      const down = () => { t0 = Date.now(); };
      const up = () => {
        if (!t0) return; const ms = Date.now() - t0; t0 = 0;
        const saved = (app.setup && app.setup.holdKey) || '9';
        const r = holdDecision(b.dataset.hold, saved, ms);
        app.note('hold-msg', { voicemail: 'ui_hold_vm', other: 'ui_hold_other', short: 'ui_hold_short', call: 'ui_hold_called' }[r]);
        if (r === 'call' && !(app.session && !app.session.ended)) app.startCall(false);
      };
      b.addEventListener('mousedown', down); b.addEventListener('touchstart', down, { passive: true });
      b.addEventListener('mouseup', up); b.addEventListener('touchend', up); b.addEventListener('mouseleave', () => { t0 = 0; });
    });
    setMode('smart');
  }
  Object.assign(P.device, { init, alertEl, coordAdd, bankFlagAdd, renderCoord, setMode });
})();
