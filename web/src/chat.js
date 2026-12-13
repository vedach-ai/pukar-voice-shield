// WhatsApp-style view (from the UI concept image): family setup checklist, voice-note chat, family alert card.
// Presentation only. All call logic stays in engine.js (channel: 'chat'). Nothing leaves the page.
(function () {
  const P = globalThis.Pukar;
  const { t } = P.strings;
  const $ = id => document.getElementById(id);
  const manual = { save: false, speed: false, pin: false };
  let finishMsg = '';
  let app = null;

  const STEPS = [
    { id: 'save', key: 'ui_st_save', manual: true },
    { id: 'speed', key: 'ui_st_speed', manual: true },
    { id: 'pin', key: 'ui_st_pin', manual: true },
    { id: 'record', key: 'ui_st_record', ok: () => !!(app.setup && app.setup.hasRecording) },
    { id: 'code', key: 'ui_st_code', ok: () => !!(app.setup && app.setup.codeWord) },
    { id: 'family', key: 'ui_st_family', ok: () => !!(app.setup && app.setup.familyNumber) }
  ];
  const stepDone = s => (s.manual ? manual[s.id] : s.ok());

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function bars() { const b = el('span', 'bars'); b.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 12; i++) { const s = el('i'); s.style.height = (6 + ((i * 7) % 5) * 4) + 'px'; b.appendChild(s); } return b; }
  function voiceRow(dur) {
    const r = el('div', 'vn'); r.appendChild(el('span', 'play')); r.lastChild.setAttribute('aria-hidden', 'true');
    r.appendChild(bars()); if (dur) r.appendChild(el('span', 'dur', dur)); return r;
  }
  function estDur(text) { const w = String(text).trim().split(/\s+/).length; const s = Math.max(2, Math.round(w * 0.45)); return '~0:' + String(s).padStart(2, '0'); }
  function scroll() { const l = $('chat-log'); l.scrollTop = l.scrollHeight; }
  function push(node) { const h = $('chat-hint'); if (h) h.remove(); $('chat-log').appendChild(node); scroll(); }

  function pukarBubble(text, key, speaker) {
    if (key === 'scam_line_chat') {
      const b = el('div', 'bub scam');
      const m = text.match(/^(.*?[.।])\s*(.*)$/);
      if (m) { b.appendChild(el('b', null, m[1])); b.appendChild(document.createTextNode(' ' + m[2])); } else b.textContent = text;
      return b;
    }
    const b = el('div', 'bub ' + (speaker === 'officer' ? 'officer' : 'pukar'));
    b.appendChild(voiceRow(estDur(text))); b.appendChild(el('div', 'cap', text)); return b;
  }

  function renderSteps() {
    if (!app) return;
    const name = app.setup ? app.setup.name : t(app.lang, 'ui_her');
    $('chat-setup-title').textContent = t(app.lang, 'ui_setup_for', { name });
    const ul = $('chat-steps'); ul.replaceChildren();
    STEPS.forEach(s => {
      const li = el('li');
      const b = el('button', 'tick'); b.type = 'button'; b.setAttribute('aria-pressed', String(!!stepDone(s)));
      b.setAttribute('aria-label', t(app.lang, s.key));
      if (s.manual) b.addEventListener('click', () => { manual[s.id] = !manual[s.id]; finishMsg = ''; renderSteps(); }); else b.disabled = true;
      li.appendChild(b);
      const txt = el('div'); txt.appendChild(el('div', 'steptext', t(app.lang, s.key)));
      const hint = s.manual ? '' : (stepDone(s) ? '' : t(app.lang, 'ui_st_from_setup'));
      if (hint) txt.appendChild(el('small', null, hint));
      li.appendChild(txt); ul.appendChild(li);
    });
    app.note('chat-finish-msg', finishMsg || null);
  }
  function finish() {
    finishMsg = STEPS.every(stepDone) ? 'ui_finished' : 'ui_finish_missing';   // a translation key, so it follows the language
    app.note('chat-finish-msg', finishMsg);
  }

  function alertCard(text) {
    const none = $('chat-no-alerts'); if (none) none.remove();
    const c = el('div', 'alertcard'); const m = text.match(/^(.*?[.।])\s*(.*)$/);
    c.appendChild(el('b', null, m ? m[1] : text)); if (m && m[2]) c.appendChild(el('div', null, m[2]));
    $('chat-alerts').appendChild(c);
  }
  function summaryCard(s) {
    const c = el('div', 'alertcard summary'); c.appendChild(el('b', null, t(app.lang, 'summary_title')));
    [s.name + ' / ' + s.calledAt, s.amount && (t(app.lang, 'ui_amount') + ': ' + s.amount), s.time && (t(app.lang, 'ui_time') + ': ' + s.time), s.note, '1930']
      .filter(Boolean).forEach(x => c.appendChild(el('div', null, x)));
    $('chat-alerts').appendChild(c);
  }

  async function effect(ef, a) {
    switch (ef.type) {
      case 'practice_banner': push(el('div', 'banner', t(a.lang, 'ui_practice_banner'))); break;
      case 'say': push(pukarBubble(ef.text, ef.key, ef.speaker)); if (!a.hurry()) await a.sayLine(ef.key, ef.text, true); break;
      case 'play_family':
        if (ef.hasRecording && a.rec.url) { const b = el('div', 'bub pukar'); b.appendChild(voiceRow('')); push(b); if (!a.hurry()) await a.playFamilyAudio(); }
        else { push(pukarBubble(ef.fallback, 'family_default', 'pukar')); if (!a.hurry()) await a.sayLine(ef.fallback === t(a.session.lang, 'family_default') ? 'family_default' : null, ef.fallback, true); }
        break;
      case 'alert': a.family.send(ef.number, ef.text); alertCard(ef.text); break;
      case 'note': push(el('div', 'sys', ef.text)); break;
      case 'summary': summaryCard(ef.summary); break;
      case 'show_family_number': push(el('div', 'sys', ef.number || t(a.lang, 'ui_no_phone_saved'))); break;
    }
  }
  function userBubble(ev) {
    if (!app.session || app.session.ended) return;
    const voice = ev.source === 'voice';
    let text = String(ev.shown != null ? ev.shown : ev.text == null ? '' : ev.text).trim();
    if (!text) return;
    if (app.session.step === 'code') text = '••••';   // the code word is never shown
    if (ev.source === 'button') text = text === '1' ? t(app.lang, 'ui_reply_yes') : text === '2' ? t(app.lang, 'ui_reply_no') : text;
    const b = el('div', 'bub me');
    if (voice) b.appendChild(voiceRow(''));
    b.appendChild(el('div', 'cap', text)); push(b);
  }
  function setControls(step, buttonsOnly) {
    const yn = P.engine.YESNO_STEPS.includes(step);
    $('chat-yes').disabled = !yn; $('chat-no').disabled = !yn;
    $('chat-text').disabled = false; $('chat-send').disabled = false;
    $('chat-mic').disabled = !!buttonsOnly || !app.speech.canListen;
    try { $('chat-mic').scrollIntoView({ block: 'end' }); } catch (e) { /* older browsers */ }
  }
  function setIdle(ended) {
    ['chat-yes', 'chat-no', 'chat-text', 'chat-send', 'chat-mic'].forEach(i => { $(i).disabled = true; });
    if (ended) push(el('div', 'sys', t(app.lang, 'ui_ended')));   // ended = announce once (app.js)
  }
  function reset() {
    const log = $('chat-log'); log.replaceChildren();
    $('chat-alerts').replaceChildren();
  }
  function refresh() { if (app) { renderSteps(); } }

  function init(a) {
    app = a;
    $('chat-finish').addEventListener('click', finish);
    const send = () => app.sendDictation('chat-text', 'chat-intent');
    $('chat-send').addEventListener('click', send);
    $('chat-text').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    $('chat-yes').addEventListener('click', () => app.send({ type: 'ANSWER', text: '1', source: 'button' }));
    $('chat-no').addEventListener('click', () => app.send({ type: 'ANSWER', text: '2', source: 'button' }));
    $('chat-silence').addEventListener('click', () => app.send({ type: 'SILENCE' }));
    renderSteps();
    setIdle(false);
  }
  P.chat = { init, effect, userBubble, setControls, setIdle, reset, refresh, renderSteps };
})();
