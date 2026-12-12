// Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../web/src/strings.js');
const E = require('../web/src/engine.js');
const A = require('../web/src/adapters.js');

const BASE = { name: 'Lakshmi', lang: 'en', callerType: 'own', codeWord: 'Mango', familyNumber: '+91 90000 00000', hasRecording: false };
const mk = (o) => E.createSession(Object.assign({}, BASE, o));
// Drive a session through events; returns {state, said:[texts], effects:[all]}
function drive(session, events) {
  let state = session, said = [], effects = [];
  for (const ev of events) {
    const r = E.dispatch(state, ev); state = r.state;
    for (const e of r.effects) { effects.push(e); if (e.type === 'say') said.push(e.text); }
  }
  return { state, said, effects };
}
const START = { type: 'START', time: '10:00 AM' };
const yes = { type: 'ANSWER', text: '1', source: 'button' }, no = { type: 'ANSWER', text: '2', source: 'button' };
const say = (text, confidence = 1) => ({ type: 'ANSWER', text, confidence, source: 'voice' });

test('strings: every key has en, hi, te; placeholders match across languages', () => {
  for (const [k, row] of Object.entries(S.S)) {
    for (const l of ['en', 'hi', 'te']) assert.ok(row[l] && row[l].trim(), `${k}.${l} missing`);
    const ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(ph(row.hi), ph(row.en), k + ' hi placeholders'); assert.equal(ph(row.te), ph(row.en), k + ' te placeholders');
  }
});

test('brief wording kept verbatim for the lines the brief gave', () => {
  assert.equal(S.t('en', 'q_arrest'), 'Is someone saying you are arrested, or asking for money?');
  assert.equal(S.t('hi', 'q_instruct'), 'क्या उन्होंने वीडियो पर रहने, पैसे देने, या कुछ इंस्टॉल करने के लिए कहा?');
  assert.equal(S.t('te', 'scam_line'), 'ఇది మోసంలా అనిపిస్తోంది. డబ్బు పంపకండి, OTP చెప్పకండి, ఏదీ ఇన్‌స్టాల్ చేయకండి.');
  assert.equal(S.t('en', 'alert', { name: 'Lakshmi', time: '10:00' }), 'Lakshmi called Pukar at 10:00. Call her now.');
});

test('parseAnswer: yes/no words in three languages, fillers, mixed and unclear', () => {
  const k = x => E.parseAnswer(x).kind;
  for (const y of ['yes', 'Yes sir', 'haan', 'haan ji', 'हाँ', 'avunu', 'అవును', '1']) assert.equal(k(y), 'yes', y);
  for (const n of ['no', 'nahin', 'nahi', 'kaadu', 'ledu', 'కాదు', 'नहीं', '2']) assert.equal(k(n), 'no', n);
  for (const u of ['maybe', 'I do not know', 'yes no', 'haan nahin', 'okay', 'hmm']) assert.equal(k(u), 'unclear', u);
  assert.equal(k(''), 'empty'); assert.equal(k('   '), 'empty');
  assert.deepEqual(E.parseAnswer('Telugu'), { kind: 'lang', lang: 'te' });
  assert.deepEqual(E.parseAnswer('हिन्दी'), { kind: 'lang', lang: 'hi' });
  assert.deepEqual(E.parseAnswer('english please'), { kind: 'lang', lang: 'en' });
});

test('own phone: full scam path with money sent ends reported, one neutral alert at start and one escalation, summary built', () => {
  const r = drive(mk(), [START, yes, yes, yes, { type: 'DETAILS', amount: '50000', time: '9:30 AM' }]);
  assert.equal(r.state.outcome, 'reported');
  const al = r.effects.filter(e => e.type === 'alert');
  assert.equal(al.length, 2);
  assert.equal(al[0].text, 'Lakshmi called Pukar at 10:00 AM. Call her now.');
  assert.ok(al[1].text.includes('Suspected digital arrest'));
  const sm = r.effects.find(e => e.type === 'summary').summary;
  assert.deepEqual([sm.amount, sm.time, sm.helpline], ['50000', '9:30 AM', '1930']);
  assert.ok(r.said.includes('Call 1930 now.'));
  assert.ok(r.said[0].startsWith('Hello Lakshmi'));
});

test('no threat ends the call with the brief wording; only the neutral start alert is raised', () => {
  const r = drive(mk(), [START, no]);
  assert.equal(r.state.outcome, 'no_threat');
  assert.ok(r.said.includes('Okay. If anyone asks for money or says stay on video, call me again.'));
  assert.equal(r.effects.filter(e => e.type === 'alert').length, 1);
  assert.equal(r.effects.find(e => e.type === 'alert').text, 'Lakshmi called Pukar at 10:00 AM. Call her now.');
});

test('family message plays after the first yes; fallback text used when no recording', () => {
  const r = drive(mk(), [START, yes]);
  const pf = r.effects.find(e => e.type === 'play_family');
  assert.ok(pf && pf.hasRecording === false && pf.fallback.includes('call me'));
  assert.equal(r.state.step, 'q_instruct');
  assert.equal(drive(mk({ hasRecording: true }), [START, yes]).effects.find(e => e.type === 'play_family').hasRecording, true);
});

test('instruct=no gives hang-up and call-back advice and no escalation', () => {
  const r = drive(mk(), [START, yes, no]);
  assert.equal(r.state.outcome, 'unsure');
  assert.ok(r.said.includes('If you are unsure, hang up and call your family.'));
  assert.equal(r.said.at(-1), 'If they call back, do not answer. Call your family.');
  assert.equal(r.effects.filter(e => e.type === 'alert').length, 1);
});

test('money not sent ends scam_stopped', () => {
  assert.equal(drive(mk(), [START, yes, yes, no]).state.outcome, 'scam_stopped');
});

test('details by voice: stored as a note, truncated to the limit', () => {
  const r = drive(mk(), [START, yes, yes, yes, say('x'.repeat(300))]);
  assert.equal(r.state.outcome, 'reported');
  assert.equal(r.effects.find(e => e.type === 'summary').summary.note.length, 80);
});

test('details: empty DETAILS counts as no input and does not finish', () => {
  const r = drive(mk(), [START, yes, yes, yes, { type: 'DETAILS', amount: '', time: '' }]);
  assert.equal(r.state.step, 'details'); assert.equal(r.state.ended, false);
});

test('another phone: code word is case-insensitive and gates the questions', () => {
  const r = drive(mk({ callerType: 'other' }), [START, { type: 'ANSWER', text: '  mAnGo ', source: 'typed' }]);
  assert.equal(r.state.step, 'q_arrest');
  assert.ok(r.said[0].startsWith('Hello. This is Pukar.'));
  assert.ok(!r.said.some(s => s.startsWith('Hello Lakshmi')), 'no second greeting after the code word: the call must not feel restarted');
  assert.ok(r.effects.some(e => e.type === 'note' && e.text === 'Code accepted.'), 'a written note, not spoken');
  assert.equal(r.said.filter(s => s.startsWith('Hello')).length, 1);
  assert.ok(!r.said.join(' ').includes('Lakshmi'), 'name is not spoken on the other-phone path');
});

test('another phone: three wrong tries end the call; code word never spoken', () => {
  const r = drive(mk({ callerType: 'other' }), [START, ...['a', 'b', 'c'].map(x => ({ type: 'ANSWER', text: x, source: 'typed' }))]);
  assert.equal(r.state.outcome, 'code_failed');
  assert.ok(!r.said.join(' ').toLowerCase().includes('mango'));
});

test('another phone: a yes/no button press is just a wrong code attempt', () => {
  const r = drive(mk({ callerType: 'other' }), [START, yes]);
  assert.equal(r.state.codeTries, 1); assert.equal(r.state.step, 'code');
});

test('noise: silence gives the retry line; buttons-only after two retries; third failure shows family number', () => {
  const s1 = drive(mk(), [START, { type: 'SILENCE' }]);
  assert.equal(s1.said.at(-1), 'I could not hear you. Please say yes or no, or press 1 or 2.');
  assert.equal(s1.state.buttonsOnly, false);
  const s2 = drive(mk(), [START, { type: 'SILENCE' }, { type: 'SILENCE' }]);
  assert.equal(s2.state.buttonsOnly, true);
  const s3 = drive(mk(), [START, { type: 'SILENCE' }, { type: 'SILENCE' }, { type: 'SILENCE' }]);
  assert.equal(s3.state.outcome, 'no_input');
  assert.equal(s3.said.at(-1), 'Call your family now.');
  assert.equal(s3.effects.find(e => e.type === 'show_family_number').number, BASE.familyNumber);
});

test('noise: low confidence counts as not heard; threshold is tunable', () => {
  const low = drive(mk(), [START, say('yes', 0.2)]);
  assert.equal(low.state.noInput, 1); assert.equal(low.state.step, 'q_arrest');
  const ok = drive(mk(), [START, say('yes', 0.6)]);
  assert.equal(ok.state.step, 'q_instruct');
  const strict = drive(mk({ config: { confidence: 0.9 } }), [START, say('yes', 0.6)]);
  assert.equal(strict.state.noInput, 1);
});

test('noise: once buttons-only, voice answers are ignored but buttons work', () => {
  let r = drive(mk(), [START, { type: 'SILENCE' }, { type: 'SILENCE' }]);
  const after = drive(r.state, [say('yes')]);
  assert.equal(after.state.step, 'q_arrest'); assert.equal(after.effects.length, 0);
  assert.equal(drive(r.state, [yes]).state.step, 'q_instruct');
});

test('not sure: repeat the question once, then play the family OWN message (if any) and stop (never guess)', () => {
  const r1 = drive(mk(), [START, say('maybe')]);
  assert.equal(r1.said.at(-1), 'Is someone saying you are arrested, or asking for money?');   // question 1 is repeated in its own words
  assert.equal(r1.state.ended, false);
  const r2 = drive(mk({ familyMessage: 'Please call me now.' }), [START, say('maybe'), say('hmm')]);
  assert.equal(r2.state.outcome, 'unsure');
  assert.ok(r2.effects.some(e => e.type === 'play_family'));
  assert.ok(r2.said.includes('If you are unsure, hang up and call your family.'));
  assert.equal(r2.said.at(-1), 'If they call back, do not answer. Call your family.');
  // Fail safe: when Pukar cannot judge the answer it tells the family, besides the neutral start alert.
  const al = r2.effects.filter(e => e.type === 'alert');
  assert.deepEqual(al.map(e => e.key), ['alert', 'alert_unsure']);
  assert.ok(/could not tell if she is being threatened/.test(al[1].text) && !/maybe|hmm/i.test(al[1].text));   // no transcript
});

test('language: spoken name switches language and repeats the question; buttons switch too', () => {
  const r = drive(mk(), [START, say('Telugu')]);
  assert.equal(r.state.lang, 'te'); assert.equal(r.said.at(-1), S.t('te', 'q_arrest'));
  assert.equal(r.state.step, 'q_arrest');
  const r2 = drive(mk(), [START, { type: 'LANG', lang: 'hi' }]);
  assert.equal(r2.said.at(-1), S.t('hi', 'q_arrest'));
  const r3 = drive(mk({ lang: 'te' }), [START, yes, yes]);
  assert.ok(r3.said.includes(S.t('te', 'scam_line')));
  const r4 = drive(mk(), [START, { type: 'LANG', lang: 'xx' }]);
  assert.equal(r4.state.lang, 'en');
});

test('practice mode: banner, fake officer, coach line, redial rehearsal, no alert, ends', () => {
  const r = drive(mk({ practice: true }), [START]);
  assert.equal(r.state.outcome, 'practice_done');
  assert.ok(r.effects.some(e => e.type === 'practice_banner'));
  const lines = r.effects.filter(e => e.type === 'say');
  assert.equal(lines[0].speaker, 'officer'); assert.equal(lines[0].text, "Don't hang up, don't tell anyone.");
  assert.equal(lines[1].text, 'Hang up. Then call Pukar.');
  assert.equal(lines[2].speaker, 'officer'); assert.equal(lines[2].text, 'Why did you hang up? Pick up now!');
  assert.equal(lines[3].text, 'If they call back, do not answer. Call your family.');
  assert.equal(r.effects.filter(e => e.type === 'alert').length, 0);
});

test('hang up ends any call without an alert; ended sessions ignore events', () => {
  const r = drive(mk(), [START, yes, { type: 'HANGUP' }]);
  assert.equal(r.state.outcome, 'hung_up');
  const again = drive(r.state, [yes, START]);
  assert.equal(again.effects.length, 0); assert.equal(again.state.outcome, 'hung_up');
});

test('events before START and START twice do nothing harmful', () => {
  assert.equal(drive(mk(), [yes]).effects.length, 0);
  const r = drive(mk(), [START, START]);
  assert.equal(r.effects.filter(e => e.type === 'say').length, 2);
});

test('engine does not mutate the previous state', () => {
  const s0 = mk(); const snap = JSON.stringify(s0);
  E.dispatch(s0, START); assert.equal(JSON.stringify(s0), snap);
});

// ---- safety invariants over every spoken string ----
test('safety: no spoken line asks for an OTP/Aadhaar/card/account, has a link, or reveals the code word', () => {
  const bad = /https?:|www\.|aadhaar|aadhar|account number|card number|\bcvv\b|\bpin\b|\.com\b/i;
  for (const [k, row] of Object.entries(S.S)) {
    if (k.startsWith('ui_')) continue;
    for (const l of ['en', 'hi', 'te']) assert.ok(!bad.test(row[l]), `${k}.${l}: ${row[l]}`);
  }
  // the only digits Pukar speaks are 1, 2 (buttons) and 1930
  for (const [k, row] of Object.entries(S.S)) {
    if (k.startsWith('ui_')) continue;
    for (const l of ['en', 'hi', 'te']) for (const m of row[l].match(/\d+/g) || []) assert.ok(['1', '2', '1930'].includes(m), `${k}.${l} has ${m}`);
  }
  // OTP only appears in the warning line
  for (const [k, row] of Object.entries(S.S)) if (!k.startsWith('ui_') && row.en.includes('OTP')) assert.ok(['scam_line', 'scam_line_chat'].includes(k), k);
});

test('fuzz: 4000 random sessions keep every invariant', () => {
  let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const answers = ['1', '2', 'yes', 'no', 'haan', 'nahin', 'avunu', 'kaadu', 'maybe', '', '  ', 'Telugu', 'Hindi', 'english', 'mango', 'wrong', 'yes no', '50000', '😀'];
  const secret = 'zebra-9';
  const bad = /https?:|www\.|aadhaar|account number|card number/i;
  for (let i = 0; i < 4000; i++) {
    let st = mk({ channel: pick(['call', 'chat']), codeWord: secret, callerType: pick(['own', 'other']), practice: rnd() < 0.1, lang: pick(['en', 'hi', 'te']), hasRecording: rnd() < 0.5 });
    let alerts = 0, escalations = 0, reachedInstruct = false, started = false;
    const n = 1 + Math.floor(rnd() * 25);
    for (let j = 0; j < n; j++) {
      const ev = pick([
        { type: 'START', time: '10:00' }, { type: 'ANSWER', text: pick(answers), source: pick(['voice', 'button', 'typed']), confidence: pick([0.1, 0.9, 1, undefined]) },
        { type: 'SILENCE' }, { type: 'LANG', lang: pick(['en', 'hi', 'te', 'zz']) }, { type: 'HANGUP' },
        { type: 'DETAILS', amount: pick(['', '100']), time: pick(['', '5pm']) }
      ]);
      if (ev.type === 'START') started = true;
      const prevStep = st.step;
      const r = E.dispatch(st, ev); st = r.state;
      if (prevStep === 'q_instruct') reachedInstruct = true;
      for (const e of r.effects) {
        if (e.type === 'say') { assert.ok(!e.text.toLowerCase().includes(secret), 'code word spoken'); assert.ok(!bad.test(e.text), e.text); assert.ok(e.text.length > 0); }
        if (e.type === 'alert') {
          alerts++; assert.ok(!e.text.toLowerCase().includes(secret)); assert.ok(!bad.test(e.text));
          if (e.key === 'alert_scam' || e.key === 'alert_chat') escalations++;
        }
      }
      assert.ok(alerts <= 3 && escalations <= 1, 'too many alerts');   // neutral + escalation + at most one needs-a-check
      if (escalations) assert.ok(reachedInstruct, 'escalation without reaching the instruct question');
      if (alerts && !st.practice) assert.ok(started, 'alert before START');
      assert.ok(st.noInput <= st.config.maxRetries + 1 && st.unclear <= 2 && st.codeTries <= 3);
      if (st.ended) assert.equal(E.dispatch(st, ev).effects.length, 0);
      if (!started) assert.equal(st.step, 'idle', 'moved before START');
      if (st.practice) assert.equal(alerts, 0);
    }
  }
});

test('adapters: whatsapp link, simulated alert log, scripted speech', async () => {
  const link = A.SimWhatsApp.buildLink('+91 00000 00000', 'Hi Pukar');
  assert.equal(link, 'https://wa.me/910000000000?text=Hi%20Pukar');
  const fa = new A.SimFamilyAlert(); fa.send('+91 9', 'hello'); assert.equal(fa.sent.length, 1); assert.equal(fa.sent[0].channel, 'simulated');
  const sp = new A.ScriptedSpeech([{ text: 'yes', confidence: 1 }]);
  assert.deepEqual(await sp.listen(), { text: 'yes', confidence: 1 }); assert.equal(await sp.listen(), null);
  const tel = new A.SimTelephony(); tel.startCall({ callerType: 'own' }); tel.hangUp(); assert.equal(tel.active, false);
});

// ---- WhatsApp chat channel (UI concept image) ----
const mkc = (o) => mk(Object.assign({ channel: 'chat' }, o));

test('chat: Pukar speaks first with the question, no greeting, no code step from her own phone', () => {
  const r = drive(mkc({ callerType: 'own' }), [START]);
  assert.deepEqual(r.said, ['Is someone saying you are arrested, or asking for money?']);
  assert.equal(r.state.step, 'q_arrest');
});

test('chat from another phone: the code word comes first, then the question; three wrong tries end it', () => {
  const ok = drive(mkc({ callerType: 'other' }), [START, { type: 'ANSWER', text: 'MANGO', source: 'typed' }]);
  assert.equal(ok.state.step, 'q_arrest');
  assert.ok(ok.said[0].startsWith('Hello') && ok.said.includes('Is someone saying you are arrested, or asking for money?'));
  const bad = drive(mkc({ callerType: 'other' }), [START, ...['a', 'b', 'c'].map(x => ({ type: 'ANSWER', text: x, source: 'typed' }))]);
  assert.equal(bad.state.outcome, 'code_failed');
});

test('practice from another phone rehearses the code word and sends no alert', () => {
  const r = drive(mk({ callerType: 'other', practice: true, interactivePractice: true }), [START, { type: 'ANSWER', text: 'a', source: 'typed' }, { type: 'ANSWER', text: 'mango', source: 'typed' }]);
  assert.equal(r.state.step, 'q_arrest');
  assert.equal(r.effects.filter(e => e.type === 'alert').length, 0);
});

test('chat: concept wording, family voice message without the code word, scam line with hang-up advice, richer alert', () => {
  const r = drive(mkc(), [START, yes, yes]);
  assert.ok(r.said.includes("Your family's voice message."));
  assert.ok(r.said.includes('Did they tell you to stay on video, pay, or install anything?'));
  assert.ok(r.said.includes('This sounds like a scam. Do not pay, share an OTP or install anything. Hang up and call your family.'));
  assert.ok(!r.said.join(' ').toLowerCase().includes('mango'), 'code word must not be spoken');
  const a = r.effects.filter(e => e.type === 'alert').at(-1);
  assert.equal(a.text, 'Lakshmi called Pukar at 10:00 AM. Suspected digital arrest: she was told to stay on video, pay or install something. Call her now.');
});

test('chat: rest of the flow behaves like the call flow (money, details, no-input, language)', () => {
  assert.equal(drive(mkc(), [START, yes, yes, yes, { type: 'DETAILS', amount: '500', time: '9am' }]).state.outcome, 'reported');
  assert.equal(drive(mkc(), [START, no]).state.outcome, 'no_threat');
  assert.equal(drive(mkc(), [START, { type: 'SILENCE' }, { type: 'SILENCE' }, { type: 'SILENCE' }]).state.outcome, 'no_input');
  const hi = drive(mkc({ lang: 'hi' }), [START, yes, yes]);
  assert.ok(hi.said.includes(S.t('hi', 'scam_line_chat')));
  const sw = drive(mkc(), [START, yes, say('Telugu')]);
  assert.equal(sw.said.at(-1), S.t('te', 'q_instruct_chat'));
});

test('repeat (key 0): simpler wording of the current question; code step repeats as is; extra tests for D15/D21', () => {
  const r = drive(mk(), [START, { type: 'REPEAT' }]);
  assert.equal(r.said.at(-1), 'Is someone saying you are arrested, or asking for money?');   // same words: the simpler line used to drop "arrested"
  assert.equal(r.state.step, 'q_arrest');
  const o = drive(mk({ callerType: 'other' }), [START, { type: 'REPEAT' }]);
  assert.equal(o.said.at(-1), 'Please say your secret code word.');
  const m = drive(mk(), [START, yes, yes, no]);
  assert.equal(m.state.outcome, 'scam_stopped');
  assert.equal(m.said.at(-1), 'If they call back, do not answer. Call your family.');
});

test('another phone: no alert before the code is right; right code alerts once; three wrong codes alert without the code', () => {
  const pre = drive(mk({ callerType: 'other' }), [START]);
  assert.equal(pre.effects.filter(e => e.type === 'alert').length, 0);
  const ok = drive(mk({ callerType: 'other' }), [START, { type: 'ANSWER', text: 'mango', source: 'typed' }]);
  assert.equal(ok.effects.filter(e => e.type === 'alert').length, 1);
  const bad3 = drive(mk({ callerType: 'other' }), [START, ...[1, 2, 3].map(() => ({ type: 'ANSWER', text: 'nope', source: 'typed' }))]);
  assert.equal(bad3.state.outcome, 'code_failed');
  const al = bad3.effects.filter(e => e.type === 'alert');
  assert.equal(al.length, 1); assert.ok(!al[0].text.toLowerCase().includes('mango'));
  assert.ok(al[0].text.includes('wrong code'));
});

test('silence and hang-up still alert once at the start (a forced no or a dead phone is not safe)', () => {
  const s = drive(mk(), [START, { type: 'SILENCE' }, { type: 'SILENCE' }, { type: 'SILENCE' }]);
  assert.deepEqual(s.effects.filter(e => e.type === 'alert').map(e => e.key), ['alert', 'alert_noinput']);   // silence also tells the family
  const h = drive(mk(), [START, { type: 'HANGUP' }]);
  assert.equal(h.effects.filter(e => e.type === 'alert').length, 1);
});

test('chat: practice mode has no alert', () => {
  const r = drive(mkc({ practice: true }), [START]);
  assert.equal(r.state.outcome, 'practice_done'); assert.equal(r.effects.filter(e => e.type === 'alert').length, 0);
});

test('code word: capitals, a full stop (Wispr Flow, recognizer) and a short sentence are accepted; other words are not', () => {
  for (const said of ['Mango.', ' MANGO ', 'my code is mango', 'Mango!', 'mango, mango']) {
    const r = drive(mk({ callerType: 'other' }), [START, { type: 'ANSWER', text: said, source: 'voice', confidence: 0.9 }]);
    assert.equal(r.state.step, 'q_arrest', said);
  }
  for (const said of ['mangos', 'man go', 'banana', 'yes', 'mango is my favourite fruit that I eat every day']) {
    const r = drive(mk({ callerType: 'other' }), [START, { type: 'ANSWER', text: said, source: 'voice', confidence: 0.9 }]);
    assert.equal(r.state.step, 'code', said);
  }
});

test('not sure with no family message of their own: the built-in line "this is a scam" is NOT played (Pukar could not tell)', () => {
  const r = drive(mk({ hasRecording: false, familyMessage: '' }), [START, say('I do not know'), say('not sure')]);
  assert.equal(r.state.outcome, 'unsure');
  assert.ok(!r.effects.some(e => e.type === 'play_family'));
  assert.ok(!r.said.join(' ').includes('this is a scam'));
  assert.ok(r.said.includes('If you are unsure, hang up and call your family.'));
  const rec = drive(mk({ hasRecording: true }), [START, say('I do not know'), say('not sure')]);
  assert.ok(rec.effects.some(e => e.type === 'play_family' && e.hasRecording), 'their own recording still plays');
});
