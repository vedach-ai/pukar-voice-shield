// Pukar call engine: pure state machine. No DOM, no timers, no network.
//   const s0 = createSession({...});  const {state, effects} = dispatch(s0, event);
// Effects are plain data the UI carries out: say, play_family, alert, summary, mode, end.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});
  if (typeof require !== 'undefined' && !P.strings) require('./strings.js');
  if (typeof require !== 'undefined' && !P.interpret) require('./interpret.js');
  const { t } = P.strings;

  const DEFAULT_CONFIG = Object.freeze({ confidence: 0.5, maxRetries: 2, silenceMs: 6000, maxDetailsChars: 80 });
  const PROMPT_KEY = { code: 'ask_code', q_arrest: 'q_arrest', q_instruct: 'q_instruct', q_money: 'q_money', details: 'ask_details' };
  const CHAT_KEY = { q_instruct: 'q_instruct_chat' };
  const YESNO_STEPS = ['q_arrest', 'q_instruct', 'q_money'];

  // ---- answer parsing: one interpreter shared with the speech cleanup (interpret.js) ----
  const { parseAnswer, worried } = P.interpret;
  const norm = s => String(s == null ? '' : s).normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

  // ---- session ----
  function createSession(o) {
    const cfg = Object.assign({}, DEFAULT_CONFIG, o.config || {});
    return {
      step: 'idle', lang: o.lang || 'en', callerType: o.callerType === 'other' ? 'other' : 'own',
      channel: o.channel === 'chat' ? 'chat' : 'call', practice: !!o.practice, name: String(o.name || ''), codeWord: String(o.codeWord || ''),
      familyNumber: String(o.familyNumber || ''), hasRecording: !!o.hasRecording, config: cfg,
      interactivePractice: !!o.interactivePractice, familyMessage: o.familyMessage || '',
      codeTries: 0, noInput: 0, unclear: 0, buttonsOnly: false, alertRaised: false, alerts: 0,
      startedAt: '', details: null, outcome: null, ended: false
    };
  }

  const promptKey = st => (st.channel === 'chat' && CHAT_KEY[st.step]) || PROMPT_KEY[st.step];
  // Simpler wording of the current question. Falls back to the normal line.
  // Question 1 is repeated in its OWN words: the simpler line used to drop "arrested" and asked something broader.
  const SAME_WORDS = ['q_arrest'];
  const altKey = st => { const k = promptKey(st); return !SAME_WORDS.includes(k) && P.strings.S[k + '_alt'] ? k + '_alt' : k; };
  const say = (st, key, vars, speaker) => ({ type: 'say', key, speaker: speaker || 'pukar', text: t(st.lang, key, vars) });
  const nameVars = st => ({ name: st.name });
  // Family alert: one neutral alert on every real call, plus one escalation after question 2.
  function raiseAlert(st, key, effects) {
    if (st.practice) return;
    if (st.alertedKeys && st.alertedKeys.includes(key)) return;   // one alert of each type per call
    st.alertedKeys = (st.alertedKeys || []).concat(key);
    st.alerts = (st.alerts || 0) + 1; st.alertRaised = true;
    effects.push({ type: 'alert', key, text: t(st.lang, key, { name: st.name, time: st.startedAt }), number: st.familyNumber });
  }
  function end(st, outcome, effects) {
    st.ended = true; st.step = 'ended'; st.outcome = outcome;
    effects.push({ type: 'end', outcome });
  }
  function enter(st, step, effects, withPrompt) {
    st.step = step; st.noInput = 0; st.unclear = 0;
    if (withPrompt !== false) effects.push(say(st, promptKey(st)));
    effects.push({ type: 'expect', step, buttonsOnly: st.buttonsOnly });
  }
  const playFamily = (st, effects) => {
    effects.push(say(st, st.channel === 'chat' ? 'family_intro_chat' : 'family_intro'));
    effects.push({ type: 'play_family', hasRecording: st.hasRecording, fallback: st.familyMessage || t(st.lang, 'family_default') });
  };

  function onNoInput(st, effects) {
    st.noInput += 1;
    if (st.noInput > st.config.maxRetries) {
      effects.push(say(st, 'call_family'));
      effects.push({ type: 'show_family_number', number: st.familyNumber });
      raiseAlert(st, 'alert_noinput', effects);   // could not hear her: tell the family
      return end(st, 'no_input', effects);
    }
    effects.push(say(st, YESNO_STEPS.includes(st.step) ? 'retry' : 'retry_text'));
    if (st.noInput >= st.config.maxRetries && YESNO_STEPS.includes(st.step)) {
      st.buttonsOnly = true;
      raiseAlert(st, 'alert_noinput', effects);   // two failed hearings: voice is off, tell the family now
    }
    effects.push({ type: 'expect', step: st.step, buttonsOnly: st.buttonsOnly });
  }
  function onUnclear(st, effects, heard) {
    st.unclear += 1;
    if (st.unclear === 1) {                       // repeat the question once, in simpler words
      if (heard && !st.worryAcked && worried(heard)) { st.worryAcked = true; effects.push(say(st, 'ack_worry')); }   // answer the feeling once
      effects.push(say(st, altKey(st)));
      effects.push({ type: 'expect', step: st.step, buttonsOnly: st.buttonsOnly });
    } else {                                       // then stop guessing
      // Play the family's OWN message (their recording or their typed text) only. The built-in fallback says "this is a scam",
      // which is false here: Pukar could not tell.
      if (st.hasRecording || st.familyMessage) playFamily(st, effects);
      if (st.sentSeen && st.step !== 'q_money') effects.push(say(st, 'call_1930'));   // she said she sent money: 1930 advice
      effects.push(say(st, 'advice_unsure'));
      effects.push(say(st, 'callback'));
      raiseAlert(st, st.step === 'q_money' || st.sentSeen ? 'alert_unsure_money' : 'alert_unsure', effects);   // she said she had sent money while q1/q2 was open: the family text says so (no jump, no 1930 to her)   // could not judge her answer: tell the family
      end(st, 'unsure', effects);
    }
  }
  // A card, account or Aadhaar number, or an OTP or PIN, said aloud at the details step must never reach the family or the bank. Digits (also
  // Hindi and Telugu digits) after those words are masked, and any long run of digits is masked. An amount like 50000 or a time like 9:30 stays.
  const DIGITS = { '०': 0, '१': 1, '२': 2, '३': 3, '४': 4, '५': 5, '६': 6, '७': 7, '८': 8, '९': 9, '౦': 0, '౧': 1, '౨': 2, '౩': 3, '౪': 4, '౫': 5, '౬': 6, '౭': 7, '౮': 8, '౯': 9 };
  const SECRET_WORD = /(?:otp|pin|cvv|card|aadhaar|aadhar|account|password|ओटीपी|पिन|कार्ड|आधार|खाता|ఓటీపీ|పిన్|కార్డ్|ఆధార్|ఖాతా)/i;
  function maskSecrets(text) {
    let s = String(text == null ? '' : text).replace(/[०-९౦-౯]/g, c => String(DIGITS[c]));
    s = s.replace(/(otp|pin|cvv|card|aadhaar|aadhar|account|password|ओटीपी|पिन|कार्ड|आधार|खाता|ఓటీపీ|పిన్|కార్డ్|ఆధార్|ఖాతా)([^\d]{0,24})((?:\d[\s-]?){3,})/gi, (m, w, gap) => w + gap + '•••');
    s = s.replace(/(?:\d[\s-]?){9,}/g, '•••');                 // 9 or more digits in a row (cards, accounts, Aadhaar) are never an amount
    s = s.replace(/(?:\d[ -]){5,}\d/g, '•••');                 // digits read out one by one ("3 8 2 0 1 7")
    return s;
  }
  function buildSummary(st) {
    return { name: st.name, calledAt: st.startedAt, amount: st.details.amount, time: st.details.time,
      note: st.details.note || '', helpline: '1930' };
  }
  function finishDetails(st, effects) {
    effects.push(say(st, 'details_done'));
    const summary = buildSummary(st);
    effects.push({ type: 'summary', summary });
    end(st, 'reported', effects);
  }

  function startCall(st, ev, effects) {
    st.startedAt = ev.time || '';
    if (st.practice) {
      effects.push({ type: 'practice_banner' });
      if (st.interactivePractice) {
        if (st.callerType === 'other') { effects.push(say(st, 'hello')); return enter(st, 'code', effects); }   // rehearse the code word too
        return enter(st, 'q_arrest', effects);
      }
      effects.push(say(st, 'officer', null, 'officer'));
      effects.push(say(st, 'coach'));
      effects.push(say(st, 'officer2', null, 'officer'));      // redial rehearsal
      effects.push(say(st, 'callback'));
      return end(st, 'practice_done', effects);
    }
    if (st.callerType === 'other') {              // another phone, in a call or in the chat: the code word comes first
      effects.push(say(st, 'hello'));
      return enter(st, 'code', effects);
    }
    if (st.channel === 'chat') { raiseAlert(st, 'alert', effects); return enter(st, 'q_arrest', effects); }   // chat: opens straight with the question
    raiseAlert(st, 'alert', effects);
    effects.push(say(st, 'greet', nameVars(st)));
    enter(st, 'q_arrest', effects);
  }

  // The code word as heard or typed: Wispr Flow and the recognizer add capitals and a full stop ("Mango."), and people say
  // "my code is mango". Compare letters and digits only, and accept the code inside a short sentence (6 words or fewer).
  const words = s => (String(s == null ? '' : s).normalize('NFC').toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu) || []);
  function codeMatches(heard, code) {
    const c = words(code), h = words(heard);
    if (!c.length || !h.length || h.length > 6) return false;
    for (let i = 0; i + c.length <= h.length; i += 1) if (c.every((w, j) => h[i + j] === w)) return true;
    return false;
  }
  function answerCode(st, text, effects) {
    if (codeMatches(text, st.codeWord)) {
      raiseAlert(st, 'alert', effects);
      // Not a second greeting: she already heard hello. A written note only (never spoken), then the first question.
      effects.push({ type: 'note', key: 'code_ok', text: t(st.lang, 'code_ok') });
      return enter(st, 'q_arrest', effects);
    }
    st.codeTries += 1;
    if (st.codeTries >= 3) {
      effects.push(say(st, 'code_failed'));
      raiseAlert(st, 'alert_codefail', effects);
      return end(st, 'code_failed', effects);
    }
    effects.push(say(st, 'code_wrong'));
    effects.push({ type: 'expect', step: 'code', buttonsOnly: false });
  }

  function answerYesNo(st, kind, effects) {
    if (st.step === 'q_arrest') {
      // A "no" after she has already talked about the scam (a verification, a secret, a payment) is not proof it is safe : ask the family.
      if (kind === 'no' && st.scamSeen) { st.unclear = 1; return onUnclear(st, effects); }
      if (kind === 'no') { effects.push(say(st, 'no_threat')); return end(st, 'no_threat', effects); }
      playFamily(st, effects);
      return enter(st, 'q_instruct', effects);
    }
    if (st.step === 'q_instruct') {
      if (kind === 'no') {
        if (st.sentSeen) { effects.push(say(st, 'call_1930')); raiseAlert(st, 'alert_unsure_money', effects); }   //
        effects.push(say(st, 'advice_unsure')); effects.push(say(st, 'callback')); return end(st, 'unsure', effects);
      }
      effects.push(say(st, st.channel === 'chat' ? 'scam_line_chat' : 'scam_line'));
      raiseAlert(st, st.channel === 'chat' ? 'alert_chat' : 'alert_scam', effects);
      if (st.sentSeen) { effects.push(say(st, 'call_1930')); return enter(st, 'details', effects); }   // loss already stated, Q3 is not asked again
      return enter(st, 'q_money', effects);
    }
    if (st.step === 'q_money') {
      if (kind === 'no' && !st.sentSeen) { effects.push(say(st, 'money_no')); effects.push(say(st, 'callback')); return end(st, 'scam_stopped', effects); }   // not after "I sent it" at q1/q2
      effects.push(say(st, 'call_1930'));
      return enter(st, 'details', effects);
    }
  }

  // one answer already covers question 1 and question 2 (an authority demanding a transfer). Question 2 is not spoken again.
  // Order (founder spec): short acknowledgement, safety guidance, family message, then question 3, unless money is already known sent (then 1930).
  function answerBoth(st, effects) {
    effects.push(say(st, 'pay_ack'));
    effects.push(say(st, st.channel === 'chat' ? 'scam_line_chat' : 'scam_line'));
    raiseAlert(st, st.channel === 'chat' ? 'alert_chat' : 'alert_scam', effects);
    playFamily(st, effects);
    if (st.sentSeen) { effects.push(say(st, 'call_1930')); return enter(st, 'details', effects); }
    return enter(st, 'q_money', effects);
  }

  function dispatch(prev, ev) {
    const st = Object.assign({}, prev, { config: prev.config });
    const effects = [];
    if (st.ended) return { state: st, effects };

    switch (ev.type) {
      case 'START':
        if (st.step === 'idle') startCall(st, ev, effects);
        break;
      case 'HANGUP':
        if (st.step !== 'idle') end(st, 'hung_up', effects);
        break;
      case 'LANG':
        if (['te', 'hi', 'en'].includes(ev.lang)) {
          st.lang = ev.lang;
          if (PROMPT_KEY[st.step]) {
            effects.push(say(st, promptKey(st)));
            effects.push({ type: 'expect', step: st.step, buttonsOnly: st.buttonsOnly });
          }
        }
        break;
      case 'REPEAT':                                  // key 0 or "say it again": simpler wording of the current question
        if (PROMPT_KEY[st.step]) {
          effects.push(say(st, st.step === 'code' || st.step === 'details' ? promptKey(st) : altKey(st)));
          effects.push({ type: 'expect', step: st.step, buttonsOnly: st.buttonsOnly });
        }
        break;
      case 'SILENCE':
        if (PROMPT_KEY[st.step]) onNoInput(st, effects);
        break;
      case 'MIC_FAILED':                              // the microphone is blocked, busy or broken: voice off, tell the family, keep the buttons
        if (YESNO_STEPS.includes(st.step) && !st.buttonsOnly) {
          st.buttonsOnly = true;
          raiseAlert(st, 'alert_noinput', effects);
          effects.push(say(st, 'retry'));
          effects.push({ type: 'expect', step: st.step, buttonsOnly: true });
        }
        break;
      case 'DETAILS':
        if (st.step === 'details') {
          const amount = maskSecrets(String(ev.amount || '')).slice(0, 40), time = maskSecrets(String(ev.time || '')).slice(0, 40);
          if (!amount && !time) { onNoInput(st, effects); break; }
          st.details = { amount, time, note: '' };
          finishDetails(st, effects);
        }
        break;
      case 'ANSWER': {
        if (!PROMPT_KEY[st.step]) break;
        const source = ev.source || 'typed';
        if (source === 'voice' && st.buttonsOnly && YESNO_STEPS.includes(st.step)) break;  // voice is off
        const text = String(ev.text == null ? '' : ev.text);
        const lowConf = source === 'voice' && typeof ev.confidence === 'number' && ev.confidence < st.config.confidence;
        if (!text.trim() || lowConf) { onNoInput(st, effects); break; }
        if (st.step === 'code') { answerCode(st, text, effects); break; }
        if (st.step === 'details') {
          st.details = { amount: '', time: '', note: maskSecrets(text.trim()).slice(0, st.config.maxDetailsChars) };
          finishDetails(st, effects); break;
        }
        const p = parseAnswer(text, { step: st.step });
        if (p.sent && st.step !== 'q_money') st.sentSeen = true;   //
        if (p.kind === 'lang') {
          st.lang = p.lang;
          effects.push(say(st, promptKey(st)));
          effects.push({ type: 'expect', step: st.step, buttonsOnly: st.buttonsOnly });
        } else if (p.kind === 'yes' || p.kind === 'no') answerYesNo(st, p.kind, effects);
        else if (p.kind === 'coercion' && st.step !== 'q_money') {
          if (p.transfer && st.step === 'q_arrest') answerBoth(st, effects);   // an authority demanding a transfer is both the arrest talk and the instruction
          else answerYesNo(st, 'yes', effects);
        }   // describing the scam answers q1 and q2; it says nothing about money sent
        else if (p.intent && st.step === 'q_money') {                 // she is about to send money: stop it and tell the family now
          effects.push(say(st, 'dont_send')); effects.push(say(st, 'callback')); raiseAlert(st, 'alert_intent', effects); end(st, 'intent_to_send', effects);
        } else { if (p.scam) st.scamSeen = true; if (p.sent) st.sentSeen = true; onUnclear(st, effects, text); }
        break;
      }
    }
    return { state: st, effects };
  }

  P.engine = { promptKey, createSession, dispatch, parseAnswer, DEFAULT_CONFIG, PROMPT_KEY, YESNO_STEPS };
  if (typeof module !== 'undefined') module.exports = P.engine;
})();
