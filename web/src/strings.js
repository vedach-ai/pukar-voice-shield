// All user-facing text, keyed, in en / hi / te.
// Lines given verbatim in the Activity 2 brief are marked BRIEF. All other Hindi and Telugu
// lines were written by Claude and have NOT been reviewed by a native speaker.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});
  const S = {
    // ---- spoken by Pukar ----
    hello: {
      en: 'Hello. This is Pukar.',
      hi: 'नमस्ते। मैं पुकार हूँ।',
      te: 'నమస్కారం. నేను పుకార్.'
    },
    greet: {
      en: 'Hello {name}. This is Pukar.',
      hi: 'नमस्ते {name}। मैं पुकार हूँ।',
      te: 'నమస్కారం {name}. నేను పుకార్.'
    },
    ask_code: {
      en: 'Please say your secret code word.',
      hi: 'अपना सीक्रेट कोड वर्ड बताइए।',
      te: 'మీ సీక్రెట్ కోడ్ వర్డ్ చెప్పండి.'
    },
    code_wrong: {
      en: 'That is not right. Please try again.',
      hi: 'यह ठीक नहीं है। एक बार फिर बताइए।',
      te: 'అది కరెక్ట్ కాదు. మళ్ళీ చెప్పండి.'
    },
    code_failed: {
      en: 'I cannot continue. Please call your family.',
      hi: 'आगे की बात आपके घर वाले संभालेंगे। उन्हें अभी फ़ोन कीजिए।',
      te: 'ఇక నేను ముందుకు వెళ్ళలేను. వెంటనే మీ ఇంట్లో వాళ్ళకి ఫోన్ చేయండి.'
    },
    q_arrest: { // BRIEF (en, hi, te)
      en: 'Is someone saying you are arrested, or asking for money?',
      hi: 'क्या कोई आपको गिरफ़्तारी का डर दिखा रहा है, या पैसे माँग रहा है?',
      te: 'ఎవరైనా మిమ్మల్ని అరెస్ట్ చేస్తామని బెదిరిస్తున్నారా, లేదా డబ్బులు అడుగుతున్నారా?'
    },
    no_threat: {
      en: 'Okay. If anyone asks for money or says stay on video, call me again.',
      hi: 'ठीक है। अगर कोई पैसे माँगे या वीडियो कॉल पर रहने को कहे, तो मुझे फिर फ़ोन कीजिए।',
      te: 'సరే. ఎవరైనా డబ్బులు అడిగినా, వీడియో కాల్‌లో ఉండమన్నా, మళ్ళీ నాకు ఫోన్ చేయండి.'
    },
    family_intro: {
      en: 'A message from your family.',
      hi: 'आपके परिवार का संदेश।',
      te: 'మీ ఇంట్లో వాళ్ళ దగ్గర నుండి ఒక సందేశం.'
    },
    family_default: { // default family message when no voice message was recorded; words are EXACTLY the founder-recorded script (docs/finale/duet-handover/audio/NEW_VOICE_LINES.md); hi/te AI-drafted, native review pending
      en: "Amma, don't worry. Please call me before sending any money.",
      hi: "माँ, घबराइए मत। कृपया पैसे भेजने से पहले मुझे फ़ोन कीजिए।",
      te: "అమ్మా, కంగారు పడకండి. డబ్బులు పంపే ముందు నాకు ఫోన్ చేయండి."
    },
    pay_ack: { // said once when one answer already covers questions 1 and 2; words are EXACTLY the founder-recorded script; hi/te AI-drafted, native review pending
      en: "I understand. You said they asked you to pay money.",
      hi: "समझ में आया। आपने बताया कि वे आपसे पैसे देने को कह रहे हैं।",
      te: "అర్థమైంది. వాళ్ళు మిమ్మల్ని డబ్బులు కట్టమని అడిగారని చెప్పారు."
    },
    q_instruct: { // BRIEF (en, hi, te)
      en: 'Did they say stay on video, pay, or install anything?',
      hi: 'क्या उन्होंने वीडियो पर रहने, पैसे देने, या कुछ इंस्टॉल करने के लिए कहा?',
      te: 'వాళ్ళు మిమ్మల్ని వీడియో కాల్‌లోనే ఉండమన్నారా, డబ్బులు పంపమన్నారా, లేదా ఏదైనా ఇన్‌స్టాల్ చేయమన్నారా?'
    },
    advice_unsure: {
      en: 'If you are unsure, hang up and call your family.',
      hi: 'अगर आपको शक है, तो फ़ोन काटिए और अपने घर वालों को फ़ोन कीजिए।',
      te: 'మీకు అనుమానంగా ఉంటే, ఫోన్ పెట్టేసి మీ ఇంట్లో వాళ్ళకి ఫోన్ చేయండి.'
    },
    scam_line: { // BRIEF (en, hi, te)
      en: 'This sounds like a scam. Do not pay, share an OTP or install anything.',
      hi: 'यह ठगी जैसा लग रहा है। पैसे मत भेजिए, OTP मत बताइए, कुछ इंस्टॉल मत कीजिए।',
      te: 'ఇది మోసంలా అనిపిస్తోంది. డబ్బు పంపకండి, OTP చెప్పకండి, ఏదీ ఇన్‌స్టాల్ చేయకండి.'
    },
    q_instruct_chat: { // WhatsApp view wording, from the UI concept image (en); hi/te as q_instruct
      en: 'Did they tell you to stay on video, pay, or install anything?',
      hi: 'क्या उन्होंने वीडियो पर रहने, पैसे देने, या कुछ इंस्टॉल करने के लिए कहा?',
      te: 'వాళ్ళు మిమ్మల్ని వీడియో కాల్‌లోనే ఉండమన్నారా, డబ్బులు పంపమన్నారా, లేదా ఏదైనా ఇన్‌స్టాల్ చేయమన్నారా?'
    },
    family_intro_chat: {
      en: "Your family's voice message.",
      hi: 'आपके परिवार का वॉइस संदेश।',
      te: 'మీ ఇంట్లో వాళ్ళ వాయిస్ మెసేజ్.'
    },
    scam_line_chat: { // concept image: scam line plus the hang-up advice
      en: 'This sounds like a scam. Do not pay, share an OTP or install anything. Hang up and call your family.',
      hi: 'यह ठगी जैसा लग रहा है। पैसे मत भेजिए, OTP मत बताइए, कुछ इंस्टॉल मत कीजिए। फ़ोन काटिए और अपने घर वालों को फ़ोन कीजिए।',
      te: 'ఇది మోసంలా అనిపిస్తోంది. డబ్బు పంపకండి, OTP చెప్పకండి, ఏదీ ఇన్‌స్టాల్ చేయకండి. కాల్ కట్ చేసి మీ కుటుంబానికి కాల్ చేయండి.'
    },
    q_money: {
      en: 'Have you already sent money?',
      hi: 'क्या आप उन्हें पैसे भेज चुके हैं?',
      te: 'మీరు ఆల్రెడీ డబ్బులు పంపేశారా?'
    },
    call_1930: { // BRIEF (en, hi, te)
      en: 'Call 1930 now.',
      hi: 'अभी 1930 पर फ़ोन कीजिए।',
      te: 'ఇప్పుడే 1930 కి ఫోన్ చేయండి.'
    },
    ack_worry: { // once per call, before the simpler question, when she says she is scared or alone; hi/te drafted by Claude, native review pending
      en: 'It is all right. We will take it one step at a time.',
      hi: 'कोई बात नहीं। हम एक-एक करके चलते हैं।',
      te: 'పర్వాలేదు. ఒక్కొక్కటిగా చూద్దాం.'
    },
    dont_send: { // she said she is about to send money; hi/te drafted by Claude, native review pending
      en: 'Please do not send any money. Hang up and call your family now.',
      hi: 'कृपया पैसे मत भेजिए। फ़ोन काटिए और अभी अपने घर वालों को फ़ोन कीजिए।',
      te: 'దయచేసి డబ్బు పంపకండి. ఫోన్ పెట్టేసి వెంటనే మీ ఇంట్లో వాళ్ళకి ఫోన్ చేయండి.'
    },
    money_no: {
      en: 'Good. Hang up, and call your family.',
      hi: 'अच्छा है। फ़ोन काट दीजिए और अपने घर वालों को बताइए।',
      te: 'మంచిది. ఫోన్ పెట్టేసి, మీ ఇంట్లో వాళ్ళకి చెప్పండి.'
    },
    ask_details: {
      en: 'Please tell me the amount and the time. Nothing else.',
      hi: 'कितने पैसे और कब भेजे, बस यह बताइए।',
      te: 'ఎంత డబ్బు, ఎప్పుడు పంపారో చెప్పండి. అంతే.'
    },
    details_done: {
      en: 'Thank you. I have written it down for your family.',
      hi: 'धन्यवाद। मैंने आपके परिवार के लिए लिख लिया है।',
      te: 'ధన్యవాదాలు. మీ ఇంట్లో వాళ్ళ కోసం రాసి పెట్టాను.'
    },
    retry: { // BRIEF (en); hi/te written by Claude
      en: 'I could not hear you. Please say yes or no, or press 1 or 2.',
      hi: 'मुझे सुनाई नहीं दिया। हाँ या नहीं बोलिए, या 1 या 2 दबाइए।',
      te: 'నాకు వినపడలేదు. అవును లేదా కాదు అని చెప్పండి, లేదా 1 లేదా 2 నొక్కండి.'
    },
    retry_text: {
      en: 'I could not hear you. Please say it again, or type it.',
      hi: 'मुझे सुनाई नहीं दिया। फिर से बोलिए, या लिख दीजिए।',
      te: 'నాకు వినపడలేదు. మళ్ళీ చెప్పండి, లేదా టైప్ చేయండి.'
    },
    call_family: {
      en: 'Call your family now.',
      hi: 'अभी अपने घर वालों को फ़ोन लगाइए।',
      te: 'ఇప్పుడే మీ ఇంట్లో వాళ్ళకి ఫోన్ చేయండి.'
    },
    officer: { // fake officer in practice mode (BRIEF en)
      en: "Don't hang up, don't tell anyone.",
      hi: 'फ़ोन मत काटना, किसी को कुछ मत बताना।',
      te: 'ఫోన్ పెట్టకండి, ఎవరికీ చెప్పకండి.'
    },
    coach: {
      en: 'Hang up. Then call Pukar.',
      hi: 'फ़ोन काट दीजिए। फिर पुकार को कॉल कीजिए।',
      te: 'ఫోన్ పెట్టేయండి. తర్వాత పుకార్‌కి ఫోన్ చేయండి.'
    },
    callback: { // call-back advice, added with the user's approval 2026-11-15 (S3 amendment); hi/te unreviewed
      en: 'If they call back, do not answer. Call your family.',
      hi: 'अगर वे दोबारा फ़ोन करें, तो मत उठाइए। अपने घर वालों को फ़ोन कीजिए।',
      te: 'వాళ్ళు మళ్ళీ ఫోన్ చేస్తే ఎత్తకండి. మీ ఇంట్లో వాళ్ళకి ఫోన్ చేయండి.'
    },
    officer2: { // fake call-back in practice mode
      en: 'Why did you hang up? Pick up now!',
      hi: 'तुमने फ़ोन क्यों काटा? अभी उठाओ!',
      te: 'ఫోన్ ఎందుకు పెట్టేశారు? వెంటనే ఎత్తండి!'
    },
    q_arrest_alt: { // simpler wording, used on a repeat (key 0 or not understood); hi/te unreviewed
      en: 'Is someone scaring you, or asking for money? Yes or no?',
      hi: 'क्या कोई आपको डरा रहा है या पैसे माँग रहा है? हाँ या नहीं?',
      te: 'ఎవరైనా మిమ్మల్ని బెదిరిస్తున్నారా, లేదా డబ్బులు అడుగుతున్నారా? అవును, కాదు?'
    },
    q_instruct_alt: {
      en: 'Did they say stay on video, pay, or install something? Yes or no?',
      hi: 'क्या उन्होंने वीडियो पर रहने, पैसे देने या कुछ इंस्टॉल करने को कहा? हाँ या नहीं?',
      te: 'వీడియో కాల్‌లో ఉండమన్నారా, డబ్బులు పంపమన్నారా, లేదా ఏదైనా ఇన్‌స్టాల్ చేయమన్నారా? అవును, కాదు?'
    },
    q_instruct_chat_alt: {
      en: 'Did they say stay on video, pay, or install something? Yes or no?',
      hi: 'क्या उन्होंने वीडियो पर रहने, पैसे देने या कुछ इंस्टॉल करने को कहा? हाँ या नहीं?',
      te: 'వీడియో కాల్‌లో ఉండమన్నారా, డబ్బులు పంపమన్నారా, లేదా ఏదైనా ఇన్‌స్టాల్ చేయమన్నారా? అవును, కాదు?'
    },
    q_money_alt: {
      en: 'Did you already send money? Yes or no?',
      hi: 'क्या पैसे भेज दिए? हाँ या नहीं?',
      te: 'డబ్బులు పంపేశారా? అవును, కాదు?'
    },
    // ---- family-facing text ----
    alert: { // BRIEF (en); hi/te written by Claude
      en: '{name} called Pukar at {time}. Call her now.',
      hi: '{name} ने {time} पर पुकार को कॉल किया। अभी उन्हें फ़ोन कीजिए।',
      te: '{name} {time} కి పుకార్‌కి కాల్ చేశారు. ఇప్పుడే వారికి కాల్ చేయండి.'
    },
    alert_chat: { // concept image shows richer wording; this version says only what she actually answered
      en: '{name} called Pukar at {time}. Suspected digital arrest: she was told to stay on video, pay or install something. Call her now.',
      hi: '{name} ने {time} पर पुकार को कॉल किया। डिजिटल अरेस्ट का शक: उन्हें वीडियो पर रहने, पैसे देने या कुछ इंस्टॉल करने को कहा गया। अभी उन्हें फ़ोन कीजिए।',
      te: '{name} {time} కి పుకార్‌కి కాల్ చేశారు. డిజిటల్ అరెస్ట్ అనుమానం: వీడియోలో ఉండమని, డబ్బు కట్టమని లేదా ఏదైనా ఇన్‌స్టాల్ చేయమని చెప్పారు. ఇప్పుడే వారికి కాల్ చేయండి.'
    },
    alert_scam: { // second alert on the call channel, same facts as alert_chat
      en: '{name} called Pukar at {time}. Suspected digital arrest: she was told to stay on video, pay or install something. Call her now.',
      hi: '{name} ने {time} पर पुकार को कॉल किया। डिजिटल अरेस्ट का शक: उन्हें वीडियो पर रहने, पैसे देने या कुछ इंस्टॉल करने को कहा गया। अभी उन्हें फ़ोन कीजिए।',
      te: '{name} {time} కి పుకార్‌కి కాల్ చేశారు. డిజిటల్ అరెస్ట్ అనుమానం: వీడియోలో ఉండమని, డబ్బు కట్టమని లేదా ఏదైనా ఇన్‌స్టాల్ చేయమని చెప్పారు. ఇప్పుడే వారికి కాల్ చేయండి.'
    },
    alert_codefail: { // someone failed the code word on another-phone calls; never contains the code
      en: 'Someone called Pukar for {name} and gave the wrong code three times. Call her now.',
      hi: 'किसी ने {name} के लिए पुकार को कॉल किया और तीन बार ग़लत कोड बताया। अभी उन्हें फ़ोन कीजिए।',
      te: 'ఎవరో {name} కోసం పుకార్‌కి కాల్ చేసి మూడుసార్లు తప్పు కోడ్ చెప్పారు. ఇప్పుడే వారికి కాల్ చేయండి.'
    },
    alert_unsure: { // Pukar could not tell whether she is being threatened (fail safe: tell a human); no transcript, no code word
      en: '{name} called Pukar at {time}. Pukar could not tell if she is being threatened. Call her now.',
      hi: '{name} ने {time} पर पुकार को कॉल किया। पुकार को साफ़ पता नहीं चला कि उन्हें धमकाया जा रहा है या नहीं। अभी उन्हें फ़ोन कीजिए।',
      te: '{name} {time} కి పుకార్‌కి కాల్ చేశారు. వారిని ఎవరైనా బెదిరిస్తున్నారో లేదో పుకార్‌కి స్పష్టంగా తెలియలేదు. ఇప్పుడే వారికి ఫోన్ చేయండి.'
    },
    alert_unsure_money: { // same, when the unclear answer was to the money question
      en: '{name} called Pukar at {time}. Pukar could not tell if she has already sent money. Call her now. If money may have gone, call 1930.',
      hi: '{name} ने {time} पर पुकार को कॉल किया। पुकार को साफ़ पता नहीं चला कि उन्होंने पैसे भेज दिए हैं या नहीं। अभी उन्हें फ़ोन कीजिए। अगर पैसे गए हों तो 1930 पर फ़ोन कीजिए।',
      te: '{name} {time} కి పుకార్‌కి కాల్ చేశారు. వారు డబ్బులు పంపారో లేదో పుకార్‌కి స్పష్టంగా తెలియలేదు. ఇప్పుడే వారికి ఫోన్ చేయండి. డబ్బులు వెళ్ళి ఉంటే 1930 కి ఫోన్ చేయండి.'
    },
    alert_intent: { // she said she is about to send money (question 3): the family must stop it
      en: '{name} called Pukar at {time}. She said she is about to send money. Call her now and do not let her send it. If money may have gone, call 1930.',
      hi: '{name} ने {time} पर पुकार को कॉल किया। उन्होंने कहा कि वे पैसे भेजने वाली हैं। अभी उन्हें फ़ोन कीजिए और पैसे भेजने से रोकिए। अगर पैसे गए हों तो 1930 पर फ़ोन कीजिए।',
      te: '{name} {time} కి పుకార్‌కి కాల్ చేశారు. వారు డబ్బులు పంపబోతున్నారని చెప్పారు. ఇప్పుడే వారికి ఫోన్ చేసి పంపకుండా ఆపండి. డబ్బులు వెళ్ళి ఉంటే 1930 కి ఫోన్ చేయండి.'
    },
    alert_noinput: { // Pukar could not hear an answer after the retries: a check-in, never a scam claim
      en: '{name} called Pukar at {time}. Pukar could not hear her answer. This may be a mistaken call, or she may want to talk. Please call her now to check.',
      hi: '{name} ने {time} पर पुकार को कॉल किया। पुकार को उनका जवाब सुनाई नहीं दिया। हो सकता है ग़लती से कॉल लगा हो, या वे बात करना चाहती हों। कृपया अभी उन्हें फ़ोन करके पूछ लीजिए।',
      te: '{name} {time} కి పుకార్‌కి కాల్ చేశారు. వారి సమాధానం పుకార్‌కి వినపడలేదు. పొరపాటున కాల్ అయి ఉండవచ్చు, లేదా వారు మాట్లాడాలనుకుంటున్నారేమో. దయచేసి ఇప్పుడే వారికి ఫోన్ చేసి చూడండి.'
    },
    summary_title: {
      en: 'Summary for the family', hi: 'परिवार के लिए सारांश', te: 'కుటుంబానికి సారాంశం'
    },
    // ---- screen labels ----
    ui_tab_setup: { en: 'Family setup', hi: 'परिवार सेटअप', te: 'కుటుంబ సెటప్' },
    ui_tab_home: { en: 'Help now', hi: 'अभी मदद', te: 'ఇప్పుడే సహాయం' },
    ui_tab_sim: { en: 'Call Pukar', hi: 'पुकार को कॉल', te: 'పుకార్‌కు కాల్' },
    ui_name: { en: "Senior's name", hi: 'वरिष्ठ का नाम', te: 'సీనియర్ పేరు' },
    ui_language: { en: 'Language', hi: 'भाषा', te: 'భాష' },
    ui_record: { en: 'Record your message', hi: 'अपना संदेश रिकॉर्ड करें', te: 'మీ సందేశాన్ని రికార్డ్ చేయండి' },
    ui_stop: { en: 'Stop recording', hi: 'रिकॉर्डिंग रोकें', te: 'రికార్డింగ్ ఆపండి' },
    ui_recorded: { en: 'Message recorded (kept in this page only)', hi: 'संदेश रिकॉर्ड हुआ (केवल इसी पेज में)', te: 'సందేశం రికార్డ్ అయింది (ఈ పేజీలో మాత్రమే)' },
    ui_no_recording: { en: 'No recording. Pukar will show typed text instead.', hi: 'रिकॉर्डिंग नहीं है। पुकार लिखा हुआ संदेश दिखाएगा।', te: 'రికార్డింగ్ లేదు. పుకార్ టైప్ చేసిన సందేశం చూపిస్తుంది.' },
    ui_mic_denied: { en: 'Microphone not available. Typed text will be used.', hi: 'माइक्रोफ़ोन उपलब्ध नहीं। लिखा हुआ संदेश इस्तेमाल होगा।', te: 'మైక్రోఫోన్ అందుబాటులో లేదు. టైప్ చేసిన సందేశం వాడతాం.' },
    ui_code: { en: 'Secret code word', hi: 'गुप्त कोड शब्द', te: 'రహస్య కోడ్ పదం' },
    ui_phone: { en: 'Family phone number', hi: 'परिवार का फ़ोन नंबर', te: 'కుటుంబ ఫోన్ నంబర్' },
    ui_senior_phone: { en: 'Senior phone number (risk-flag demo)', hi: 'वरिष्ठ का फ़ोन नंबर (रिस्क-फ्लैग डेमो)', te: 'సీనియర్ ఫోన్ నంబర్ (రిస్క్ ఫ్లాగ్ డెమో)' },
    ui_family_email: { en: 'Family email (optional, mailto demo only)', hi: 'परिवार ईमेल (वैकल्पिक, केवल mailto डेमो)', te: 'కుటుంబ ఇమెయిల్ (ఐచ్ఛికం, mailto డెమో మాత్రమే)' },
    ui_bank_name: { en: 'Saved bank branch or RM name (optional)', hi: 'सहेजी हुई बैंक शाखा या RM का नाम (वैकल्पिक)', te: 'సేవ్ చేసిన బ్యాంక్ శాఖ లేదా RM పేరు (ఐచ్ఛికం)' },
    ui_bank_phone: { en: 'Bank branch or RM phone (optional)', hi: 'बैंक शाखा या RM फ़ोन (वैकल्पिक)', te: 'బ్యాంక్ శాఖ లేదా RM ఫోన్ (ఐచ్ఛికం)' },
    ui_bank_email: { en: 'Verified bank fraud email (optional)', hi: 'सत्यापित बैंक फ्रॉड ईमेल (वैकल्पिक)', te: 'ధృవీకరించిన బ్యాంక్ మోసం ఇమెయిల్ (ఐచ్ఛికం)' },
    ui_cyber_email: { en: 'Cybersecurity contact email (optional)', hi: 'साइबर सुरक्षा संपर्क ईमेल (वैकल्पिक)', te: 'సైబర్ భద్రతా సంప్రదింపు ఇమెయిల్ (ఐచ్ఛికం)' },
    ui_save: { en: 'Save setup', hi: 'सेटअप सहेजें', te: 'సెటప్ సేవ్ చేయండి' },
    ui_sample: { en: 'Practice with sample setup', hi: 'नमूना सेटअप से अभ्यास करें', te: 'నమూనా సెటప్‌తో సాధన చేయండి' },
    ui_consent_title: { en: 'Consent and anti-abuse demo', hi: 'सहमति और दुरुपयोग रोकथाम का डेमो', te: 'సమ్మతి, దుర్వినియోగ నివారణ డెమో' },
    ui_consent_note: { en: 'Use test details and the demo OTP 1234. This simulates consent on this page. No verification message is sent. In a live deployment, every family and bank branch contact must give double-opt-in OTP consent, and the sending number must be whitelisted under TRAI DLT and Truecaller Verified Business, before any alert is activated. This prevents spam and abuse.', hi: 'परीक्षण के लिए नमूना विवरण और डेमो OTP 1234 इस्तेमाल करें। इस पेज पर सहमति का अभ्यास होता है। कोई सत्यापन संदेश नहीं भेजा जाता। वास्तविक सेवा में हर परिवार और बैंक शाखा संपर्क को डबल-ऑप्ट-इन OTP सहमति देनी होगी, और भेजने वाला नंबर TRAI DLT व Truecaller Verified Business में वाइटलिस्ट होना चाहिए, तभी कोई अलर्ट चालू होगा। इससे स्पैम और दुरुपयोग रुकता है।', te: 'పరీక్ష వివరాలు, డెమో OTP 1234 వాడండి. ఈ పేజీలో సమ్మతిని అనుకరిస్తాం. ధృవీకరణ సందేశం పంపబడదు. నిజమైన సేవలో ప్రతి కుటుంబ, బ్యాంక్ శాఖ సంప్రదింపు డబుల్-ఆప్ట్-ఇన్ OTP సమ్మతి ఇవ్వాలి, పంపే నంబర్ TRAI DLT మరియు Truecaller Verified Business లో వైట్‌లిస్ట్ అయి ఉండాలి; అప్పుడే అలర్ట్‌లు ఆన్ అవుతాయి. ఇది స్పామ్, దుర్వినియోగాన్ని అడ్డుకుంటుంది.' },
    ui_consent_code: { en: 'Demo consent OTP (1234)', hi: 'सहमति का डेमो OTP (1234)', te: 'డెమో సమ్మతి OTP (1234)' },
    ui_consent_error: { en: 'Enter the demo OTP 1234 to save this setup.', hi: 'सेटअप सहेजने के लिए डेमो OTP 1234 डालें।', te: 'సెటప్ సేవ్ చేయడానికి డెమో OTP 1234 నమోదు చేయండి.' },
    ui_family_message: { en: 'Family reassurance message (optional)', hi: 'परिवार का हौसला देने वाला संदेश (वैकल्पिक)', te: 'కుటుంబం నుంచి ధైర్యం చెప్పే సందేశం (ఐచ్ఛికం)' },
    ui_hyd_demo: { en: 'Load Hyderabad demo profile', hi: 'हैदराबाद डेमो प्रोफ़ाइल लोड करें', te: 'హైదరాబాద్ డెమో ప్రొఫైల్ లోడ్ చేయండి' },
    ui_more_options: { en: 'More setup options', hi: 'और सेटअप विकल्प', te: 'మరిన్ని సెటప్ ఎంపికలు' },
    ui_home_eyebrow: { en: 'Pukar help line', hi: 'पुकार सहायता लाइन', te: 'పుకార్ సహాయ లైన్' },
    ui_home_title: { en: 'Need help now?', hi: 'अभी मदद चाहिए?', te: 'ఇప్పుడు సహాయం కావాలా?' },
    ui_home_explain: { en: 'Tap one button. Pukar will ask simple questions and help you stop the scam.', hi: 'एक बटन दबाइए। पुकार सरल सवाल पूछेगा और ठगी रोकने में मदद करेगा।', te: 'ఒక బటన్ నొక్కండి. పుకార్ సులభమైన ప్రశ్నలు అడిగి మోసాన్ని ఆపడంలో సహాయం చేస్తుంది.' },
    ui_home_call: { en: 'I Need Help', hi: 'मुझे मदद चाहिए', te: 'నాకు సహాయం కావాలి' },
    ui_home_practice: { en: 'Practise with Family', hi: 'परिवार के साथ अभ्यास', te: 'కుటుంబంతో సాధన' },
    ui_unsure: { en: 'Not sure', hi: 'पक्का नहीं', te: 'నాకు తెలియదు' },
    ui_sim_statement: { en: 'This web app simulates the proposed Pukar phone service. It is not connected to a real phone line, SMS or WhatsApp.', hi: 'यह वेब ऐप प्रस्तावित पुकार फ़ोन सेवा का सिमुलेशन है। यह किसी असली फ़ोन लाइन, SMS या WhatsApp से जुड़ा नहीं है।', te: 'ఈ వెబ్ యాప్ ప్రతిపాదిత పుకార్ ఫోన్ సేవను అనుకరిస్తుంది. ఇది నిజమైన ఫోన్ లైన్, SMS లేదా WhatsAppకు కనెక్ట్ కాలేదు.' },
    ui_console_open: { en: 'Demo console (for evaluators)', hi: 'डेमो कंसोल (मूल्यांकन के लिए)', te: 'డెమో కన్సోల్ (మూల్యాంకనం కోసం)' },
    ui_console_close: { en: 'Hide demo console', hi: 'डेमो कंसोल छिपाएँ', te: 'డెమో కన్సోల్ దాచండి' },
    ui_state_speaking: { en: 'Pukar is speaking', hi: 'पुकार बोल रहा है', te: 'పుకార్ మాట్లాడుతోంది' },
    ui_state_listening: { en: 'Listening to you', hi: 'आपको सुन रहा है', te: 'మీ మాట వింటోంది' },
    ui_state_thinking: { en: 'Thinking', hi: 'सोच रहा है', te: 'ఆలోచిస్తోంది' },
    ui_state_waiting: { en: 'Waiting for your answer', hi: 'आपके जवाब का इंतज़ार', te: 'మీ సమాధానం కోసం ఎదురుచూస్తోంది' },
    ui_state_done: { en: 'Finished. You can start again.', hi: 'पूरा हुआ। आप फिर से शुरू कर सकते हैं।', te: 'పూర్తయింది. మళ్లీ మొదలుపెట్టవచ్చు.' },
    ui_home_scenario: { en: 'Simulated scam scenario', hi: 'नकली ठगी परिदृश्य', te: 'అనుకరణ మోసం సన్నివేశం' },
    ui_scenario_label: { en: 'Illustrative scenario only. No real call is made, intercepted or disconnected.', hi: 'केवल उदाहरण के लिए। कोई असली कॉल नहीं की जाती, रोकी या काटी नहीं जाती।', te: 'ఉదాహరణ మాత్రమే. నిజమైన కాల్ చేయడం, అడ్డుకోవడం లేదా కట్ చేయడం జరగదు.' },
    ui_scenario_arrest: { en: 'Someone says you are under arrest.', hi: 'कोई कहता है कि आप गिरफ़्तार हैं।', te: 'ఎవరో మీరు అరెస్ట్ అయ్యారని చెబుతున్నారు.' },
    ui_stop_line: { en: 'STOP > DISCONNECT > PUKAR', hi: 'रुकें > कॉल काटें > पुकार', te: 'ఆపండి > కట్ చేయండి > పుకార్' },
    ui_home_chat: { en: 'Use chat instead', hi: 'चैट इस्तेमाल करें', te: 'బదులుగా చాట్ వాడండి' },
    ui_home_more: { en: 'More options', hi: 'और विकल्प', te: 'మరిన్ని ఎంపికలు' },
    ui_home_who: { en: 'In a real rollout, Pukar alerts the saved family contact. This demo sends nothing. Practice uses a safe sample.', hi: 'असली उपयोग में पुकार सेव किए परिवार संपर्क को अलर्ट करेगा। यह डेमो कुछ नहीं भेजता। अभ्यास सुरक्षित नमूना इस्तेमाल करता है।', te: 'నిజమైన వినియోగంలో పుకార్ సేవ్ చేసిన కుటుంబ సంప్రదింపుకు అలర్ట్ పంపుతుంది. ఈ డెమో ఏమీ పంపదు. సాధన సురక్షిత నమూనాను వాడుతుంది.' },
    ui_home_setup_first: { en: 'Family setup is needed once before Pukar can help. Save the family contact, then return to Help now.', hi: 'पुकार मदद करे उससे पहले परिवार सेटअप एक बार करना होगा। परिवार संपर्क सेव करें, फिर अभी मदद पर लौटें।', te: 'పుకార్ సహాయం చేయడానికి ముందు కుటుంబ సెటప్ ఒక్కసారి అవసరం. కుటుంబ సంప్రదింపును సేవ్ చేసి, తర్వాత ఇప్పుడే సహాయానికి తిరిగి రండి.' },
    ui_family_views: { en: 'Pukar for family', hi: 'परिवार के लिए पुकार', te: 'కుటుంబం కోసం పుకార్' },
    ui_demo_views: { en: 'Demo and pilot tools', hi: 'डेमो और पायलट टूल', te: 'డెమో మరియు పైలట్ సాధనాలు' },
    ui_feature_demo: { en: 'Feature-phone demo', hi: 'फ़ीचर फ़ोन डेमो', te: 'ఫీచర్ ఫోన్ డెమో' },
    ui_other_phone_demo: { en: 'Another-phone demo', hi: 'दूसरे फ़ोन का डेमो', te: 'వేరే ఫోన్ డెమో' },
    ui_pre_call: { en: 'Before the call (demo)', hi: 'कॉल से पहले (डेमो)', te: 'కాల్ ముందు (డెమో)' },
    ui_demo_options: { en: 'Demo: pretend she answered', hi: 'डेमो: मानिए उन्होंने जवाब दिया', te: 'డెమో: ఆమె సమాధానం ఇచ్చినట్లు అనుకోండి' },
    ui_chat_setup_options: { en: 'Family setup checklist', hi: 'परिवार सेटअप सूची', te: 'కుటుంబ సెటప్ జాబితా' },
    ui_chat_alert_options: { en: 'Family alerts (demo)', hi: 'परिवार अलर्ट (डेमो)', te: 'కుటుంబ అలర్ట్‌లు (డెమో)' },
    ui_need_fields: { en: 'Please fill the name, code word and phone number.', hi: 'कृपया नाम, कोड शब्द और फ़ोन नंबर भरें।', te: 'దయచేసి పేరు, కోడ్ పదం, ఫోన్ నంబర్ నింపండి.' },
    ui_saved: { en: 'Setup saved in this page.', hi: 'सेटअप इस पेज में सहेजा गया।', te: 'సెటప్ ఈ పేజీలో సేవ్ అయింది.' },
    ui_pukar_number: { en: 'Pukar number (placeholder)', hi: 'पुकार नंबर (नमूना)', te: 'పుకార్ నంబర్ (నమూనా)' },
    ui_wa_link: { en: 'Sample WhatsApp link (not opened)', hi: 'नमूना व्हाट्सऐप लिंक (खोला नहीं गया)', te: 'నమూనా వాట్సాప్ లింక్ (తెరవలేదు)' },
    ui_setup_first: { en: 'Please save the family setup first.', hi: 'कृपया पहले परिवार सेटअप सहेजें।', te: 'దయచేసి ముందు కుటుంబ సెటప్ సేవ్ చేయండి.' },
    ui_calling_from: { en: 'Calling from', hi: 'कहाँ से कॉल', te: 'ఎక్కడి నుండి కాల్' },
    ui_own: { en: 'Her own phone', hi: 'उनका अपना फ़ोन', te: 'వారి సొంత ఫోన్' },
    ui_other: { en: 'Another phone', hi: 'दूसरा फ़ोन', te: 'వేరే ఫోన్' },
    ui_ic_title: { en: 'Before the call: she is on a video call', hi: 'कॉल से पहले: वे वीडियो कॉल पर हैं', te: 'కాల్ ముందు: వారు వీడియో కాల్‌లో ఉన్నారు' },
    ui_ic_sim: { en: 'SIMULATION: a fake officer on a video call', hi: 'नकल: वीडियो कॉल पर नकली अफ़सर', te: 'అనుకరణ: వీడియో కాల్‌లో నకిలీ అధికారి' },
    ui_ic_officer: { en: '"Do not hang up. Do not tell anyone!"', hi: '"कॉल मत काटो। किसी को मत बताओ!"', te: '"కాల్ కట్ చేయవద్దు. ఎవరికీ చెప్పవద్దు!"' },
    ui_ic_speed_h: { en: 'Saved contact and speed dial', hi: 'सेव संपर्क और स्पीड डायल', te: 'సేవ్ చేసిన కాంటాక్ట్ మరియు స్పీడ్ డయల్' },
    ui_ic_speed: { en: 'Save “Pukar – STOP” on speed-dial key 9. Hang up and call Pukar.', hi: '“पुकार – STOP” को स्पीड-डायल कुंजी 9 पर सेव करें। कॉल काटें और पुकार को कॉल करें।', te: '“పుకార్ – STOP”ను స్పీడ్-డయల్ కీ 9లో సేవ్ చేయండి. కాల్ కట్ చేసి పుకార్‌కు కాల్ చేయండి.' },
    ui_ic_has: { en: 'She has', hi: 'उनके पास', te: 'వారి దగ్గర' },
    ui_ic_one: { en: 'Only this phone', hi: 'सिर्फ़ यही फ़ोन', te: 'ఈ ఫోన్ మాత్రమే' },
    ui_ic_two: { en: 'A second phone or landline nearby', hi: 'पास में दूसरा फ़ोन या लैंडलाइन', te: 'దగ్గరలో మరో ఫోన్ లేదా ల్యాండ్‌లైన్' },
    ui_ic_hangup: { en: 'Hang up the video call', hi: 'वीडियो कॉल काटें', te: 'వీడియో కాల్ కట్ చేయండి' },
    ui_ic_dial2: { en: 'Call Pukar from the other phone', hi: 'दूसरे फ़ोन से पुकार को फ़ोन करें', te: 'మరో ఫోన్ నుండి పుకార్‌కు ఫోన్ చేయండి' },
    ui_ic_ended: { en: 'Video call ended. Now call "Pukar - STOP".', hi: 'वीडियो कॉल कट गई। अब "Pukar - STOP" को फ़ोन करें।', te: 'వీడియో కాల్ ముగిసింది. ఇప్పుడు "Pukar - STOP"కు ఫోన్ చేయండి.' },
    ui_ic_note: { en: 'Prototype: no real video call is hung up or dialled. Whether a phone call pauses or drops a WhatsApp or Skype video call is not verified; the pilot must test it.', hi: 'प्रोटोटाइप: कोई असली वीडियो कॉल नहीं कटती। फ़ोन कॉल से WhatsApp या Skype की वीडियो कॉल रुकती या कटती है या नहीं, यह जाँचा नहीं गया है; पायलट में परखना होगा।', te: 'ప్రోటోటైప్: నిజమైన వీడియో కాల్ ఏదీ కట్ కాదు. ఫోన్ కాల్ వల్ల WhatsApp లేదా Skype వీడియో కాల్ ఆగుతుందా, కట్ అవుతుందా అనేది ధృవీకరించలేదు; పైలట్‌లో పరీక్షించాలి.' },
    ui_call: { en: 'Call Pukar', hi: 'पुकार को कॉल करें', te: 'పుకార్‌కి కాల్ చేయండి' },
    ui_practice: { en: 'Practice mode', hi: 'अभ्यास मोड', te: 'సాధన మోడ్' },
    ui_hangup: { en: 'Hang up', hi: 'फ़ोन काटें', te: 'కాల్ కట్ చేయండి' },
    ui_yes: { en: '1 Yes', hi: '1 हाँ', te: '1 అవును' },
    ui_no: { en: '2 No', hi: '2 नहीं', te: '2 కాదు' },
    ui_mic: { en: 'Mic', hi: 'माइक', te: 'మైక్' },
    ui_mic_on: { en: 'Listening... tap to stop', hi: 'सुन रहा है... रोकने के लिए दबाएँ', te: 'వింటోంది... ఆపడానికి నొక్కండి' },
    ui_mic_starting: { en: 'Starting microphone…', hi: 'माइक शुरू हो रहा है…', te: 'మైక్ ప్రారంభమవుతోంది…' },
    ui_mic_buttons: { en: 'Mic paused after two missed answers. Use 1 for Yes or 2 for No.', hi: 'दो बार जवाब नहीं सुनाई दिया। हाँ के लिए 1 या नहीं के लिए 2 दबाएँ।', te: 'రెండుసార్లు సమాధానం వినిపించలేదు. అవును కోసం 1 లేదా కాదు కోసం 2 నొక్కండి.' },
    ui_mic_idle: { en: 'The microphone works during a call or practice. Start one first.', hi: 'माइक कॉल या अभ्यास के दौरान काम करता है। पहले एक शुरू कीजिए।', te: 'మైక్ కాల్ లేదా సాధన సమయంలో పనిచేస్తుంది. ముందు ఒకటి మొదలుపెట్టండి.' },
    ui_mic_none: { en: 'Voice not available in this browser. Use the buttons.', hi: 'इस ब्राउज़र में आवाज़ उपलब्ध नहीं। बटन इस्तेमाल करें।', te: 'ఈ బ్రౌజర్‌లో వాయిస్ లేదు. బటన్లు వాడండి.' },
    ui_family_panel: { en: 'Family alerts', hi: 'परिवार को सूचना', te: 'కుటుంబానికి అలర్ట్' },
    ui_no_alerts: { en: 'No alerts yet.', hi: 'अभी कोई सूचना नहीं।', te: 'ఇంకా అలర్ట్‌లు లేవు.' },
    ui_type_here: { en: 'Type here', hi: 'यहाँ लिखें', te: 'ఇక్కడ టైప్ చేయండి' },
    ui_send: { en: 'Send', hi: 'भेजें', te: 'పంపండి' },
    ui_amount: { en: 'Amount', hi: 'राशि', te: 'మొత్తం' },
    ui_time: { en: 'Time', hi: 'समय', te: 'సమయం' },
    ui_step_start: { en: 'Step 2. She calls Pukar', hi: 'चरण 2. वे पुकार को कॉल करती हैं', te: 'దశ 2. ఆమె పుకార్\u200cకి కాల్ చేస్తారు' },
    ui_step_call: { en: 'What Pukar says', hi: 'पुकार क्या कहता है', te: 'పుకార్ ఏమి చెబుతుంది' },
    ui_step_answers: { en: 'Her answers', hi: 'उनके जवाब', te: 'ఆమె సమాధానాలు' },
    ui_ans_feature: { en: 'She is on a basic phone and answers with the keypad. The keypad appears when the call starts.', hi: 'वे साधारण फ़ोन पर हैं और कीपैड से जवाब देती हैं। कॉल शुरू होने पर कीपैड दिखता है।', te: 'ఆమె సాధారణ ఫోన్‌లో ఉన్నారు, కీప్యాడ్‌తో సమాధానం ఇస్తారు. కాల్ మొదలైనప్పుడు కీప్యాడ్ కనిపిస్తుంది.' },
    ui_ans_smart: { en: 'She answers with the Yes and No buttons, or by speaking into the Mic.', hi: 'वे हाँ या नहीं बटन से, या माइक में बोलकर जवाब देती हैं।', te: 'ఆమె అవును లేదా కాదు బటన్లతో, లేదా మైక్\u200cలో మాట్లాడి సమాధానం ఇస్తారు.' },
    ui_demo_help: { en: 'Type what she would say, or test a silent or unclear answer. Use this when the microphone does not work.', hi: 'जो वे बोलतीं वह लिखें, या चुप्पी या अस्पष्ट जवाब आज़माएँ। माइक न चले तो इसका उपयोग करें।', te: 'ఆమె చెప్పేది టైప్ చేయండి, లేదా నిశ్శబ్దం లేదా అస్పష్ట సమాధానం పరీక్షించండి. మైక్ పనిచేయకపోతే దీన్ని వాడండి.' },
    ui_mic_blocked: { en: 'The microphone did not work (not allowed here). Use the Yes and No buttons, or open this page in its own browser tab.', hi: 'माइक्रोफ़ोन काम नहीं कर रहा (यहाँ अनुमति नहीं है)। हाँ और नहीं बटन इस्तेमाल करें, या इस पेज को अलग ब्राउज़र टैब में खोलें।', te: 'మైక్రోఫోన్ పనిచేయలేదు (ఇక్కడ అనుమతి లేదు). అవును, కాదు బటన్లు వాడండి, లేదా ఈ పేజీని వేరే బ్రౌజర్ ట్యాబ్\u200cలో తెరవండి.' },
    ui_restart: { en: 'Start over', hi: 'फिर से शुरू करें', te: 'మళ్లీ మొదలుపెట్టండి' },
    ui_restarting: { en: 'Restarting…', hi: 'फिर से शुरू हो रहा है…', te: 'మళ్లీ మొదలవుతోంది…' },
    ui_lang_hint: { en: 'Language changed. Press "Start over" to run it again in this language.', hi: 'भाषा बदली। इस भाषा में फिर चलाने के लिए "फिर से शुरू करें" दबाएँ।', te: 'భాష మారింది. ఈ భాషలో మళ్లీ నడపడానికి "మళ్లీ మొదలుపెట్టండి" నొక్కండి.' },
    ui_demo: { en: 'Test helper: pretend she spoke (not part of the product)', hi: 'परीक्षण सहायक: मान लें उन्होंने बोला (उत्पाद का हिस्सा नहीं)', te: 'పరీక్ష సహాయకం: ఆమె మాట్లాడినట్లు ఊహించండి (ఉత్పత్తిలో భాగం కాదు)' },
    ui_sim_say: { en: 'Say (simulated)', hi: 'बोलें (नकली)', te: 'చెప్పండి (నకిలీ)' },
    ui_sim_silence: { en: 'Simulate silence', hi: 'चुप्पी दिखाएँ', te: 'నిశ్శబ్దం చూపండి' },
    ui_sim_lowconf: { en: 'Simulate noisy speech', hi: 'शोर वाली आवाज़ दिखाएँ', te: 'శబ్దంతో కూడిన మాట చూపండి' },
    ui_ended: { en: 'Call ended', hi: 'कॉल समाप्त', te: 'కాల్ ముగిసింది' },
    ui_no_phone_saved: { en: '(no number saved)', hi: '(कोई नंबर सहेजा नहीं)', te: '(నంబర్ సేవ్ చేయలేదు)' },
    ui_practice_banner: { en: 'PRACTICE with family - not a real call, no alert is sent', hi: 'अभ्यास परिवार के साथ - असली कॉल नहीं, कोई अलर्ट नहीं जाएगा', te: 'కుటుంబంతో సాధన - నిజమైన కాల్ కాదు, ఏ అలర్ట్ వెళ్లదు' },
    ui_tab_chat: { en: 'WhatsApp view', hi: 'व्हाट्सऐप व्यू', te: 'వాట్సాప్ వ్యూ' },
    ui_chat_p1: { en: '1. Family phone: five-minute setup', hi: '1. परिवार का फ़ोन: पाँच मिनट का सेटअप', te: '1. కుటుంబ ఫోన్: ఐదు నిమిషాల సెటప్' },
    ui_chat_p2: { en: "2. Senior's phone: Pukar speaks first", hi: '2. वरिष्ठ का फ़ोन: पुकार पहले बोलता है', te: '2. సీనియర్ ఫోన్: పుకార్ ముందు మాట్లాడుతుంది' },
    ui_chat_p3: { en: '3. Family phone: instant alert', hi: '3. परिवार का फ़ोन: तुरंत सूचना', te: '3. కుటుంబ ఫోన్: తక్షణ అలర్ట్' },
    ui_setup_for: { en: 'Set up Pukar for {name}', hi: '{name} के लिए पुकार सेटअप करें', te: '{name} కోసం పుకార్ సెటప్ చేయండి' },
    ui_her: { en: 'her', hi: 'उनके', te: 'వారి' },
    ui_nothing_installed: { en: 'Nothing is installed on her phone.', hi: 'उनके फ़ोन में कुछ इंस्टॉल नहीं होता।', te: 'వారి ఫోన్‌లో ఏమీ ఇన్‌స్టాల్ చేయనవసరం లేదు.' },
    ui_st_save: { en: 'Save the Pukar number in her contacts', hi: 'पुकार का नंबर उनके संपर्कों में सहेजें', te: 'పుకార్ నంబర్‌ను వారి కాంటాక్ట్స్‌లో సేవ్ చేయండి' },
    ui_st_speed: { en: 'Save “Pukar – STOP” on speed-dial key 9', hi: '“पुकार – STOP” को स्पीड-डायल कुंजी 9 पर सेव करें', te: '“పుకార్ – STOP”ను స్పీడ్-డయల్ కీ 9లో సేవ్ చేయండి' },
    ui_st_pin: { en: 'Pin the Pukar chat at the top', hi: 'पुकार चैट को सबसे ऊपर पिन करें', te: 'పుకార్ చాట్‌ను పైన పిన్ చేయండి' },
    ui_st_record: { en: 'Record your message in your own voice', hi: 'अपनी आवाज़ में संदेश रिकॉर्ड करें', te: 'మీ స్వంత గొంతులో సందేశం రికార్డ్ చేయండి' },
    ui_st_code: { en: 'Choose a secret code word', hi: 'एक गुप्त कोड शब्द चुनें', te: 'రహస్య కోడ్ పదం ఎంచుకోండి' },
    ui_st_family: { en: 'Add family numbers for alerts', hi: 'सूचना के लिए परिवार के नंबर जोड़ें', te: 'అలర్ట్‌ల కోసం కుటుంబ నంబర్లు జోడించండి' },
    ui_st_manual: { en: 'Do this on her phone, then tick it.', hi: 'यह उनके फ़ोन पर करें, फिर टिक करें।', te: 'ఇది వారి ఫోన్‌లో చేసి, టిక్ చేయండి.' },
    ui_st_from_setup: { en: 'Fill this on the Family setup screen.', hi: 'इसे परिवार सेटअप स्क्रीन पर भरें।', te: 'దీన్ని కుటుంబ సెటప్ స్క్రీన్‌లో నింపండి.' },
    ui_finish: { en: 'Finish setup', hi: 'सेटअप पूरा करें', te: 'సెటప్ పూర్తి చేయండి' },
    ui_finished: { en: 'Setup complete. Pukar is ready.', hi: 'सेटअप पूरा। पुकार तैयार है।', te: 'సెటప్ పూర్తైంది. పుకార్ సిద్ధంగా ఉంది.' },
    ui_finish_missing: { en: 'Some steps are not done yet.', hi: 'कुछ चरण अभी बाकी हैं।', te: 'కొన్ని దశలు ఇంకా పూర్తి కాలేదు.' },
    ui_open_chat: { en: 'Open Pukar chat', hi: 'पुकार चैट खोलें', te: 'పుకార్ చాట్ తెరవండి' },
    ui_chat_name: { en: 'Pukar', hi: 'पुकार', te: 'పుకార్' },
    ui_reply_yes: { en: 'Yes', hi: 'हाँ', te: 'అవును' },
    ui_reply_no: { en: 'No', hi: 'नहीं', te: 'కాదు' },
    ui_chat_type: { en: 'Type a message', hi: 'संदेश लिखें', te: 'సందేశం టైప్ చేయండి' },
    ui_chat_est: { en: 'Voice-note lengths shown are estimates.', hi: 'दिखाई गई वॉइस-नोट की अवधि अनुमानित है।', te: 'చూపిన వాయిస్-నోట్ నిడివులు అంచనాలు.' },
    ui_chat_start: { en: 'Press "Open Pukar chat". Pukar speaks first.', hi: '"पुकार चैट खोलें" दबाएँ। पुकार पहले बोलता है।', te: '"పుకార్ చాట్ తెరవండి" నొక్కండి. పుకార్ ముందు మాట్లాడుతుంది.' },
    ui_dev_title: { en: 'Step 1. Her phone (DEMO)', hi: 'चरण 1. उनका फ़ोन (डेमो)', te: 'దశ 1. వారి ఫోన్ (డెమో)' },
    ui_dev_feature: { en: 'Feature phone', hi: 'फ़ीचर फ़ोन', te: 'ఫీచర్ ఫోన్' },
    ui_dev_smart: { en: 'Smartphone call', hi: 'स्मार्टफ़ोन कॉल', te: 'స్మార్ట్‌ఫోన్ కాల్' },
    ui_dev_wa: { en: 'Smartphone WhatsApp', hi: 'स्मार्टफ़ोन व्हाट्सऐप', te: 'స్మార్ట్‌ఫోన్ వాట్సాప్' },
    ui_dev_note_feature: { en: 'Voice call and keys only. No screen: nothing is read on her phone. Nothing is installed.', hi: 'सिर्फ़ फ़ोन कॉल और कुंजियाँ। स्क्रीन नहीं। कुछ इंस्टॉल नहीं होता।', te: 'వాయిస్ కాల్, కీలు మాత్రమే. స్క్రీన్ లేదు. ఏదీ ఇన్‌స్టాల్ కాదు.' },
    ui_dev_note_smart: { en: 'Voice call. Keypad works too. Nothing is installed; WhatsApp is optional, not the safe default.', hi: 'फ़ोन कॉल। कीपैड भी चलता है। कुछ इंस्टॉल नहीं होता; व्हाट्सऐप वैकल्पिक है, सुरक्षित डिफ़ॉल्ट नहीं।', te: 'వాయిస్ కాల్. కీప్యాడ్ కూడా పనిచేస్తుంది. ఏదీ ఇన్‌స్టాల్ కాదు; వాట్సాప్ ఐచ్ఛికం, సురక్షిత డిఫాల్ట్ కాదు.' },
    ui_obs: { en: 'DEMO observer strip: for viewers only. Not shown on her phone.', hi: 'डेमो दर्शक पट्टी: सिर्फ़ देखने वालों के लिए। उनके फ़ोन पर नहीं दिखती।', te: 'డెమో పరిశీలకుల పట్టీ: చూసేవారికి మాత్రమే. వారి ఫోన్‌లో కనిపించదు.' },
    ui_keys: { en: 'Keys: 1 yes, 2 no, 0 repeat. Code: digits then #, * clears.', hi: 'कुंजियाँ: 1 हाँ, 2 नहीं, 0 दोहराएँ। कोड: अंक फिर #, * मिटाता है।', te: 'కీలు: 1 అవును, 2 కాదు, 0 మళ్ళీ. కోడ్: అంకెలు తర్వాత #, * తుడుస్తుంది.' },
    ui_pin: { en: 'Keypad code (digits, for a feature phone)', hi: 'कीपैड कोड (अंक, फ़ीचर फ़ोन के लिए)', te: 'కీప్యాడ్ కోడ్ (అంకెలు, ఫీచర్ ఫోన్ కోసం)' },
    ui_need_pin: { en: 'Set a keypad code in Setup first (feature phone).', hi: 'पहले सेटअप में कीपैड कोड डालें (फ़ीचर फ़ोन)।', te: 'ముందు సెటప్‌లో కీప్యాడ్ కోడ్ పెట్టండి (ఫీచర్ ఫోన్).' },
    ui_fam_chan: { en: 'How the family member gets the alert', hi: 'परिवार को सूचना कैसे मिले', te: 'కుటుంబానికి అలర్ట్ ఎలా వెళ్ళాలి' },
    ui_fam_card: { en: 'Smartphone alert card', hi: 'स्मार्टफ़ोन अलर्ट कार्ड', te: 'స్మార్ట్‌ఫోన్ అలర్ట్ కార్డ్' },
    ui_fam_sms: { en: 'SMS (feature phone)', hi: 'SMS (फ़ीचर फ़ोन)', te: 'SMS (ఫీచర్ ఫోన్)' },
    ui_fam_voice: { en: 'Automated voice call', hi: 'स्वचालित फ़ोन कॉल', te: 'ఆటోమేటిక్ వాయిస్ కాల్' },
    ui_fam_wa: { en: 'WhatsApp message', hi: 'व्हाट्सऐप संदेश', te: 'వాట్సాప్ సందేశం' },
    ui_sms_info: { en: 'SMS: {n} characters, {p} part(s)', hi: 'SMS: {n} अक्षर, {p} भाग', te: 'SMS: {n} అక్షరాలు, {p} భాగాలు' },
    ui_info: { en: 'About', hi: 'जानकारी', te: 'గురించి' },
    ui_minimize: { en: 'Hide bar ▲', hi: 'बार छुपाएँ ▲', te: 'బార్ దాచు ▲' },
    ui_expand: { en: 'Show bar ▼', hi: 'बार दिखाएँ ▼', te: 'బార్ చూపు ▼' },
    ui_tab_setup_s: { en: 'Setup', hi: 'सेटअप', te: 'సెటప్' },
    ui_tab_sim_s: { en: 'Call', hi: 'कॉल', te: 'కాల్' },
    ui_tab_chat_s: { en: 'WhatsApp', hi: 'व्हाट्सऐप', te: 'వాట్సాప్' },
    ui_tab_coord_s: { en: 'Family view', hi: 'परिवार दृश्य', te: 'కుటుంబ వీక్షణ' },
    hero_setup_t: { en: 'Set up Pukar for a loved one', hi: 'अपनों के लिए पुकार सेट करें', te: 'మీ ఆప్తుల కోసం పుకార్ సెటప్ చేయండి' },
    hero_setup_s: { en: 'Five minutes, once: their name, your voice, a secret code word, and one family number. Nothing is installed on their phone.', hi: 'पाँच मिनट, एक बार: उनका नाम, आपकी आवाज़, एक गुप्त कोड शब्द और परिवार का एक नंबर। उनके फ़ोन में कुछ इंस्टॉल नहीं होता।', te: 'ఐదు నిమిషాలు, ఒక్కసారి: వారి పేరు, మీ గొంతు, ఒక రహస్య కోడ్ పదం, కుటుంబ నంబర్ ఒకటి. వారి ఫోన్‌లో ఏమీ ఇన్‌స్టాల్ చేయరు.' },
    hero_sim_t: { en: 'Call Pukar', hi: 'पुकार को कॉल करें', te: 'పుకార్‌కు కాల్ చేయండి' },
    hero_sim_s: { en: 'If something feels wrong, call Pukar. Use Practice first if she wants to rehearse safely.', hi: 'कुछ गलत लगे तो पुकार को कॉल करें। सुरक्षित अभ्यास के लिए पहले अभ्यास इस्तेमाल करें।', te: 'ఏదైనా తప్పుగా అనిపిస్తే పుకార్‌కు కాల్ చేయండి. సురక్షితంగా సాధన చేయాలనుకుంటే ముందుగా సాధన వాడండి.' },
    hero_chat_t: { en: 'WhatsApp-style chat demo', hi: 'व्हाट्सऐप जैसा चैट डेमो', te: 'వాట్సాప్ లాంటి చాట్ డెమో' },
    hero_chat_s: { en: 'A WhatsApp-style demo inside this page, not real WhatsApp. Pukar speaks first. Answer Yes or No and watch the family alert appear.', hi: 'यह इसी पेज में व्हाट्सऐप जैसा डेमो है, असली व्हाट्सऐप नहीं। पुकार पहले बोलता है। हाँ या नहीं कहें और परिवार का अलर्ट देखें।', te: 'ఇది ఈ పేజీలోనే వాట్సాప్ లాంటి డెమో, నిజమైన వాట్సాప్ కాదు. పుకార్ ముందు మాట్లాడుతుంది. అవును లేదా కాదు చెప్పండి, కుటుంబ అలర్ట్ చూడండి.' },
    hero_coord_t: { en: 'Pilot households', hi: 'पायलट परिवार', te: 'పైలట్ కుటుంబాలు' },
    hero_coord_s: { en: 'Who is set up and which alerts went out. Demo only, kept in this page.', hi: 'कौन सेट अप है और कौन से अलर्ट गए। केवल डेमो, इसी पेज में।', te: 'ఎవరు సెటప్ అయ్యారు, ఏ అలర్ట్‌లు వెళ్లాయి. డెమో మాత్రమే, ఈ పేజీలోనే.' },
    ui_tab_coord: { en: 'Family & bank view', hi: 'परिवार और बैंक दृश्य', te: 'కుటుంబం & బ్యాంక్ వీక్షణ' },
    ui_coord_title: { en: 'Pilot coordinator (DEMO, one household, memory only)', hi: 'पायलट समन्वयक (डेमो, एक परिवार, सिर्फ़ मेमोरी)', te: 'పైలట్ సమన్వయకర్త (డెమో, ఒక కుటుంబం, మెమరీ మాత్రమే)' },
    ui_coord_none: { en: 'No household set up yet.', hi: 'अभी कोई परिवार सेट नहीं।', te: 'ఇంకా కుటుంబం సెటప్ కాలేదు.' },
    ui_coord_alerts: { en: 'alerts', hi: 'सूचनाएँ', te: 'అలర్ట్‌లు' },
    ui_no_voice: { en: 'This device has no voice for this language, so Pukar cannot speak. Please read the captions. The buttons still work.', hi: 'इस डिवाइस में इस भाषा की आवाज़ नहीं है, इसलिए पुकार बोल नहीं सकता। कृपया नीचे लिखा पढ़ें। बटन काम करते हैं।', te: 'ఈ పరికరంలో ఈ భాషకు వాయిస్ లేదు, కాబట్టి పుకార్ మాట్లాడలేదు. దయచేసి కింద రాసినది చదవండి. బటన్లు పనిచేస్తాయి.' },
    ui_prototype: { en: "Prototype: what you enter stays in this page. Voice input may use your browser's online speech service. No real phone, WhatsApp or SMS.", hi: 'प्रोटोटाइप: जो आप लिखते हैं वह इसी पेज में रहता है। आवाज़ पहचान आपके ब्राउज़र की ऑनलाइन सेवा का उपयोग कर सकती है। असली फ़ोन, व्हाट्सऐप या SMS नहीं।', te: 'ప్రోటోటైప్: మీరు నమోదు చేసినది ఈ పేజీలోనే ఉంటుంది. వాయిస్ ఇన్‌పుట్ మీ బ్రౌజర్ ఆన్‌లైన్ స్పీచ్ సేవను వాడవచ్చు. నిజమైన ఫోన్, వాట్సాప్, SMS లేవు.' },
    ui_hold_title: { en: 'Hold-to-call (feature phone demo)', hi: 'दबाए रखकर कॉल (फ़ीचर फ़ोन डेमो)', te: 'నొక్కి ఉంచి కాల్ (ఫీచర్ ఫోన్ డెమో)' },
    ui_hold_help: { en: 'Hold the saved key for one second to call Pukar. Key 1 is usually voicemail, so use 2 to 9.', hi: 'पुकार को कॉल करने के लिए सेव की हुई कुंजी एक सेकंड दबाए रखिए। कुंजी 1 आम तौर पर वॉइसमेल होती है, इसलिए 2 से 9 चुनिए।', te: 'పుకార్‌కి కాల్ చేయడానికి సేవ్ చేసిన కీని ఒక సెకను నొక్కి ఉంచండి. కీ 1 సాధారణంగా వాయిస్‌మెయిల్, కాబట్టి 2 నుండి 9 వాడండి.' },
    ui_hold_key: { en: 'Key to hold (2 to 9)', hi: 'दबाए रखने की कुंजी (2 से 9)', te: 'నొక్కి ఉంచే కీ (2 నుండి 9)' },
    ui_hold_short: { en: 'Short press: nothing happens. Hold the key for one second.', hi: 'छोटा दबाव: कुछ नहीं होगा। कुंजी एक सेकंड दबाए रखिए।', te: 'చిన్నగా నొక్కితే ఏమీ కాదు. కీని ఒక సెకను నొక్కి ఉంచండి.' },
    ui_hold_vm: { en: 'Key 1 is usually voicemail on phones. Choose a key from 2 to 9.', hi: 'कुंजी 1 आम तौर पर वॉइसमेल होती है। 2 से 9 में से चुनिए।', te: 'కీ 1 సాధారణంగా వాయిస్‌మెయిల్. 2 నుండి 9 లో ఒకటి ఎంచుకోండి.' },
    ui_hold_other: { en: 'No Pukar number is saved on this key.', hi: 'इस कुंजी पर पुकार का नंबर सेव नहीं है।', te: 'ఈ కీపై పుకార్ నంబర్ సేవ్ కాలేదు.' },
    ui_hold_called: { en: 'Held for one second: calling Pukar.', hi: 'एक सेकंड दबाया: पुकार को कॉल हो रहा है।', te: 'ఒక సెకను నొక్కారు: పుకార్‌కి కాల్ అవుతోంది.' }
    ,ui_wispr_title: { en: 'Wispr Flow Real-Time Cleanup', hi: 'Wispr Flow रियल-टाइम क्लीनअप', te: 'Wispr Flow రియల్-టైమ్ క్లీనప్' }
    ,ui_wispr_help: { en: 'Demo only: press a sample panicked, mixed-language sentence. Pukar cleans it on this device and shows what it understood. It counts as her answer only at a yes or no question.', hi: 'सिर्फ़ डेमो: घबराहट वाला मिला-जुला वाक्य दबाइए। पुकार उसे इसी डिवाइस पर साफ़ करता है और दिखाती है कि क्या समझा। यह तभी उनका जवाब माना जाता है जब हाँ या नहीं वाला सवाल हो।', te: 'డెమో మాత్రమే: కంగారుగా మాట్లాడిన మిశ్రమ భాష వాక్యాన్ని నొక్కండి. పుకార్ దాన్ని ఈ పరికరంలోనే శుభ్రపరిచి, ఏం అర్థమైందో చూపిస్తుంది. అవును లేదా కాదు ప్రశ్న వద్ద మాత్రమే అది ఆమె సమాధానంగా లెక్కించబడుతుంది.' }
    ,ui_wispr_te: { en: 'Test Telugu-English panic', hi: 'तेलुगु-अंग्रेज़ी घबराहट जाँचें', te: 'తెలుగు-ఇంగ్లీష్ ఆందోళన పరీక్షించండి' }
    ,ui_wispr_hi: { en: 'Test Hindi-English panic', hi: 'हिंदी-अंग्रेज़ी घबराहट जाँचें', te: 'హిందీ-ఇంగ్లీష్ ఆందోళన పరీక్షించండి' }
    ,ui_wispr_en: { en: 'Test English panic', hi: 'अंग्रेज़ी घबराहट जाँचें', te: 'ఇంగ్లీష్ ఆందోళన పరీక్షించండి' }
    ,ui_wispr_raw: { en: 'Raw whispered input', hi: 'कच्चा फुसफुसाया इनपुट', te: 'ముడి మెల్లని ఇన్‌పుట్' }
    ,ui_wispr_clean: { en: 'Cleaned structured intent', hi: 'साफ़ संरचित इरादा', te: 'శుభ్రపరిచిన నిర్మిత ఉద్దేశం' }
    ,ui_wispr_intent: { en: 'Detected intent', hi: 'पहचाना इरादा', te: 'గుర్తించిన ఉద్దేశం' }
    ,ui_wispr_latency: { en: 'Local cleanup latency', hi: 'स्थानीय क्लीनअप विलंब', te: 'స్థానిక క్లీనప్ ఆలస్యం' }
    ,ui_bank_flag_title: { en: 'DPDP-safe bank branch risk flag', hi: 'DPDP-सुरक्षित बैंक शाखा रिस्क फ्लैग', te: 'DPDP-సురక్షిత బ్యాంక్ శాఖ రిస్క్ ఫ్లాగ్' }
    ,ui_simulation: { en: 'SIMULATION', hi: 'सिमुलेशन', te: 'అనుకరణ' }
    ,ui_never_account: { en: 'Account number: NEVER COLLECTED', hi: 'खाता नंबर: कभी नहीं लिया गया', te: 'ఖాతా నంబర్: ఎప్పుడూ సేకరించలేదు' }
    ,ui_never_aadhaar: { en: 'Aadhaar: NEVER COLLECTED', hi: 'आधार: कभी नहीं लिया गया', te: 'ఆధార్: ఎప్పుడూ సేకరించలేదు' }
    ,ui_never_otp: { en: 'OTP/PIN: NEVER COLLECTED', hi: 'OTP/PIN: कभी नहीं लिया गया', te: 'OTP/PIN: ఎప్పుడూ సేకరించలేదు' }
    ,ui_email_summary: { en: 'Draft email to family', hi: 'परिवार को ईमेल ड्राफ्ट', te: 'కుటుంబానికి ఇమెయిల్ డ్రాఫ్ట్' }
    ,ui_email_bank: { en: 'Draft email to bank fraud contact', hi: 'बैंक फ्रॉड संपर्क को ईमेल ड्राफ्ट', te: 'బ్యాంక్ మోసం సంప్రదింపుకు ఇమెయిల్ డ్రాఫ్ట్' }
    ,ui_email_cyber: { en: 'Draft email to cybersecurity contact', hi: 'साइबर सुरक्षा संपर्क को ईमेल ड्राफ्ट', te: 'సైబర్ భద్రతా సంప్రదింపుకు ఇమెయిల్ డ్రాఫ్ట్' }
    ,ui_mail_intro: { en: 'Email drafts for this alert. Each opens your own email app with the summary filled in. Pukar sends nothing itself.', hi: 'इस अलर्ट के लिए ईमेल ड्राफ्ट। हर एक आपके अपने ईमेल ऐप में सार भरकर खुलता है। पुकार खुद कुछ नहीं भेजता।', te: 'ఈ అలర్ట్ కోసం ఇమెయిల్ డ్రాఫ్ట్‌లు. ప్రతిదీ సారాంశంతో మీ స్వంత ఇమెయిల్ యాప్‌ను తెరుస్తుంది. పుకార్ స్వయంగా ఏమీ పంపదు.' }
    ,ui_say_label: { en: 'Speak with Wispr Flow or Type Here', hi: 'Wispr Flow से बोलें या यहाँ लिखें', te: 'Wispr Flow తో మాట్లాడండి లేదా ఇక్కడ టైప్ చేయండి' }
    ,ui_say_ph: { en: 'Press Wispr Flow hotkey & speak in Telugu, Hindi, or English...', hi: 'Wispr Flow हॉटकी दबाएँ और तेलुगु, हिन्दी या अंग्रेज़ी में बोलें...', te: 'Wispr Flow హాట్‌కీ నొక్కి తెలుగు, హిందీ లేదా ఇంగ్లీష్‌లో మాట్లాడండి...' }
    ,ui_intent_yes: { en: 'Heard: yes', hi: 'सुना: हाँ', te: 'విన్నది: అవును' }
    ,ui_intent_no: { en: 'Heard: no', hi: 'सुना: नहीं', te: 'విన్నది: కాదు' }
    ,ui_intent_scam: { en: 'Heard: signs of a scam (counted as yes)', hi: 'सुना: ठगी के संकेत (हाँ माना गया)', te: 'విన్నది: మోసం సంకేతాలు (అవునుగా లెక్కించాం)' }
    ,ui_intent_unclear: { en: 'Not sure what you meant. Please say yes or no.', hi: 'समझ नहीं आया। कृपया हाँ या नहीं बोलिए।', te: 'అర్థం కాలేదు. దయచేసి అవును లేదా కాదు అని చెప్పండి.' }
    ,ui_demo_phone: { en: 'Demo: choose her phone type', hi: 'डेमो: उनका फ़ोन चुनिए', te: 'డెమో: వారి ఫోన్ రకం ఎంచుకోండి' }
    ,ui_say_waiting: { en: 'Waiting for your words…', hi: 'आपके शब्दों का इंतज़ार है…', te: 'మీ మాటల కోసం ఎదురుచూస్తున్నాం…' }
    ,ui_say_empty: { en: 'Nothing to send yet. Hold the Wispr Flow key, speak, then press Send.', hi: 'अभी भेजने के लिए कुछ नहीं है। Wispr Flow की कुंजी दबाकर बोलिए, फिर भेजें दबाइए।', te: 'ఇంకా పంపడానికి ఏమీ లేదు. Wispr Flow కీ నొక్కి పట్టి మాట్లాడి, ఆ తర్వాత పంపండి నొక్కండి.' }
    ,ui_say_ended: { en: 'The call has ended. Start again to continue.', hi: 'कॉल ख़त्म हो गई है। फिर से शुरू कीजिए।', te: 'కాల్ ముగిసింది. మళ్ళీ మొదలుపెట్టండి.' }
    ,ui_mic_busy: { en: 'The microphone is busy or missing. Another app (for example Wispr Flow) may be using it. Use the box or the buttons.', hi: 'माइक्रोफ़ोन व्यस्त है या नहीं मिल रहा। कोई और ऐप (जैसे Wispr Flow) इसे इस्तेमाल कर रही हो सकती है। बॉक्स या बटन इस्तेमाल कीजिए।', te: 'మైక్రోఫోన్ బిజీగా ఉంది లేదా కనబడలేదు. వేరే యాప్ (ఉదాహరణకు Wispr Flow) దీన్ని వాడుతుండవచ్చు. బాక్స్ లేదా బటన్లు వాడండి.' }
    ,ui_mic_network: { en: 'The speech service cannot be reached. Use the box or the buttons.', hi: 'स्पीच सेवा तक पहुँच नहीं हो पा रही। बॉक्स या बटन इस्तेमाल कीजिए।', te: 'స్పీచ్ సేవ అందుబాటులో లేదు. బాక్స్ లేదా బటన్లు వాడండి.' }
    ,ui_mic_failed: { en: 'The microphone did not start. Try again, or use the box or the buttons.', hi: 'माइक्रोफ़ोन शुरू नहीं हुआ। फिर कोशिश कीजिए, या बॉक्स या बटन इस्तेमाल कीजिए।', te: 'మైక్రోఫోన్ మొదలవలేదు. మళ్ళీ ప్రయత్నించండి, లేదా బాక్స్ లేదా బటన్లు వాడండి.' }
    ,code_ok: { en: 'Code accepted.', hi: 'कोड सही है।', te: 'కోడ్ సరైనది.' }
    ,ui_code_label: { en: 'Say or type the secret code word', hi: 'गुप्त कोड शब्द बोलिए या लिखिए', te: 'రహస్య కోడ్ పదం చెప్పండి లేదా టైప్ చేయండి' }
    ,ui_wispr_notsent: { en: 'Shown only. Pukar is not asking a yes or no question now, so nothing was sent.', hi: 'सिर्फ़ दिखाया गया। पुकार अभी हाँ या नहीं वाला सवाल नहीं पूछ रहा, इसलिए कुछ भेजा नहीं गया।', te: 'చూపించడానికి మాత్రమే. పుకార్ ఇప్పుడు అవును లేదా కాదు ప్రశ్న అడగడం లేదు, కాబట్టి ఏదీ పంపబడలేదు.' }
    ,ui_dev_help: { en: 'Pick the kind of phone she has. Feature phone: keys only. Hold the saved key to call, then use the keypad (1 yes, 2 no, 0 say it again). Smartphone: Yes and No buttons. WhatsApp: the chat view.', hi: 'चुनिए कि उनके पास कौन-सा फ़ोन है। फ़ीचर फ़ोन: सिर्फ़ कुंजियाँ। कॉल के लिए सेव की हुई कुंजी दबाए रखें, फिर कीपैड (1 हाँ, 2 नहीं, 0 दोहराएँ)। स्मार्टफ़ोन: हाँ और नहीं बटन। व्हाट्सऐप: चैट दृश्य।', te: 'వారి దగ్గర ఏ ఫోన్ ఉందో ఎంచుకోండి. ఫీచర్ ఫోన్: కీలు మాత్రమే. కాల్ కోసం సేవ్ చేసిన కీని నొక్కి పట్టుకోండి, తర్వాత కీప్యాడ్ (1 అవును, 2 కాదు, 0 మళ్లీ చెప్పండి). స్మార్ట్\u200cఫోన్: అవును, కాదు బటన్లు. వాట్సాప్: చాట్ వీక్షణ.' }
    ,ui_mic_why_audio: { en: 'The microphone did not start listening. Check that it is allowed and not in use by another app (for example Wispr Flow).', hi: 'माइक्रोफ़ोन ने सुनना शुरू नहीं किया। देखिए कि वह चालू है और कोई दूसरा ऐप (जैसे Wispr Flow) उसे इस्तेमाल नहीं कर रहा।', te: 'మైక్రోఫోన్ వినడం మొదలుపెట్టలేదు. అది అనుమతించబడిందో, మరో యాప్ (ఉదా. Wispr Flow) వాడటం లేదో చూడండి.' }
    ,ui_mic_why_nosound: { en: 'The microphone is on but no sound reached it. Check that the right microphone is selected and its volume is up.', hi: 'माइक्रोफ़ोन चालू है पर कोई आवाज़ नहीं पहुँची। देखिए कि सही माइक्रोफ़ोन चुना है और उसकी आवाज़ बढ़ी हुई है।', te: 'మైక్రోఫోన్ ఆన్\u200cలో ఉంది కానీ శబ్దం చేరలేదు. సరైన మైక్రోఫోన్ ఎంచుకున్నారో, వాల్యూమ్ ఉందో చూడండి.' }
    ,ui_mic_why_nowords: { en: 'Sound was heard but no words could be made out. Speak a little slower and closer, or use the box or the buttons.', hi: 'आवाज़ सुनाई दी पर शब्द समझ नहीं आए। थोड़ा धीरे और पास से बोलिए, या बॉक्स या बटन इस्तेमाल कीजिए।', te: 'శబ్దం వినిపించింది కానీ మాటలు అర్థం కాలేదు. కొంచెం నెమ్మదిగా, దగ్గరగా మాట్లాడండి, లేదా బాక్స్ లేదా బటన్లు వాడండి.' }
    ,ui_code_demo: { en: 'Demo only: the code word is ({code}). A real call never shows it.', hi: 'सिर्फ़ डेमो के लिए: कोड शब्द ({code}) है। असली कॉल में यह कभी नहीं दिखता।', te: 'డెమో కోసం మాత్రమే: కోడ్ పదం ({code}). నిజమైన కాల్‌లో ఇది ఎప్పుడూ కనిపించదు.' }
  };

  const LANGS = ['te', 'hi', 'en'];
  function t(lang, key, vars) {
    const row = S[key];
    if (!row) throw new Error('missing string key: ' + key);
    let s = row[lang] || row.en;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
    return s;
  }
  P.strings = { S, LANGS, t, SPEECH_LANG: { te: 'te-IN', hi: 'hi-IN', en: 'en-IN' },
    LANG_LABEL: { te: 'తెలుగు', hi: 'हिन्दी', en: 'English' } };
  if (typeof module !== 'undefined') module.exports = P.strings;
})();
