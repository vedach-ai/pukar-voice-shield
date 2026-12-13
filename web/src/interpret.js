// The single interpreter of what a person says in answer to a yes/no question, in English, Hindi and Telugu
// (native script and romanized). Pure: no DOM, timers or network. Used by the call engine AND the speech cleanup,
// so the two can never disagree. Rules, in order:
//   1. a language word ("Telugu", "हिन्दी") on its own (three words or fewer) switches language
//   2. a hedge ("I don't know", "पता नहीं", "తెలియదు", "no idea") is NEVER an answer: it contains the word for no
//   3. yes and no words together ("yes no", "हाँ नहीं") conflict: not an answer
//   4. a clear yes or no word is the answer, but only when the sentence is about THIS question (see below)
//   5. a statement about the scam ("the police called me", "वीडियो पर रहने को कहा") is a coercion signal, not a yes or no
//   6. anything else is unclear. Nothing is ever guessed.
// When a yes or a no counts. A short, plain answer is taken at its word.
// A longer sentence is taken as an answer only when it is about the question; otherwise it is "unclear" and Pukar asks again:
//   - a NO next to scam words ("No, they are only verifying my Aadhaar"), or next to "I was told to say no", is never "no threat";
//   - at the money question a NO next to words about paying or transferring is not "no money sent" unless she also says "not";
//   - a YES inside an unrelated sentence ("Yeah I asked her to buy a bread") is not a yes.
// The second argument is optional: { step: 'q_arrest' | 'q_instruct' | 'q_money' }. Without it the sentence is read as for question 1 or 2.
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
    'dont know', 'do not know', 'dunno', 'not sure', 'unsure', 'no idea', 'no clue', 'cant say', 'cannot say', 'could not say', 'couldnt say', 'hard to say', 'cant tell', 'cannot tell', 'could not tell',
    'dont remember', 'do not remember', 'dont recall', 'maybe', 'not certain', 'dont understand', 'do not understand',
    'पता नहीं', 'पता नही', 'नहीं पता', 'नही पता', 'मालूम नहीं', 'मालूम नही', 'नहीं मालूम', 'पक्का नहीं', 'पक्का नही', 'समझ नहीं', 'समझ नही', 'याद नहीं', 'शायद',
    'pata nahi', 'pata nahin', 'pata nai', 'nahi pata', 'nahin pata', 'nai pata', 'malum nahi', 'maloom nahi', 'pakka nahi', 'samajh nahi', 'shayad',
    'తెలియదు', 'తెలియదండి', 'తెలీదు', 'తెలీదండి', 'తెలియట్లేదు', 'ఏమో', 'అర్థం కాలేదు', 'గుర్తు లేదు', 'గుర్తులేదు', 'pata ledu', 'teliyadu', 'telidu', 'emo',
    // Round 1 gate 2: romanised Telugu "don't know / don't remember / I think not", Hindi "cannot tell"
    'teliyaledu', 'teliyaleedu', 'gurtu ledu', 'gurthu ledu', 'gurtuledu', 'anukuntaa', 'anukuntanu', 'anukuntunnanu', 'nahi bata sakti', 'nahi bata sakta', 'nahin bata sakti', 'nahin bata sakta', 'bata nahi sakti', 'bata nahi sakta'
  ];
  const strip = s => s.replace(/[​‌‍⁠﻿]/g, '');
  // Latin words must stand alone ("pay" is not "Payal", "police" is not "policeman").
  const LAT = w => '(?<![\\p{L}\\p{N}])(?:' + w + ')(?![\\p{L}\\p{N}])';
  // Words about the scam itself. A person describing it is probably being coerced, but has not answered yes or no. Verification and
  // "told to say" count too: they are how a scammer keeps a victim calm.
  const SCAM = new RegExp(LAT('cbi|police|arrest(?:ed)?|digital arrest|money laundering|video call|stay on video|on video|install(?:ed)?|download(?:ed)?|aadhaar|aadhar|otp|pay|payment|money|rtgs|fd|verify|verifying|verification|officer|inspector|transfer|safe account|link|parcel|customs|kyc|account blocked|penalty|trai|narcotics|fedex|courier|warrant|fir|ncb|enforcement directorate|supreme court|skype|lookout|seized|frozen|case registered|do not disconnect|dont disconnect|stay on camera|cyber ?crime|sim blocked|drugs')
    + '|' + strip('पुलिस|सीबीआई|गिरफ़्तार|गिरफ्तार|वीडियो|पैसे|पैसा|ओटीपी|आधार|इंस्टॉल|इंस्टाल|ऐप(?!ल)|जाँच|जांच|वेरिफ|ट्रांसफ़र|ट्रांसफर|पे नहीं|जुर्माना|ఓటీపీ|పోలీస్|పోలీసు|పోలీసులు|సీబీఐ|అరెస్ట్|అరెస్టు|వీడియో|డబ్బు|ఆధార్|ఇన్‌స్టాల్|ఇన్స్టాల్|యాప్|వెరిఫై|ట్రాన్స్‌ఫర్|ట్రాన్స్ఫర్|జరిమానా'), 'iu');
  // Question 1 is about the police or an arrest: only these words make a long "yes" an answer to it.
  const ARREST = new RegExp(LAT('cbi|police|arrest(?:ed)?|digital arrest|money laundering|officer|inspector|customs|court|warrant') + '|' + strip('पुलिस|सीबीआई|गिरफ़्तार|गिरफ्तार|अधिकारी|कोर्ट|పోలీస్|పోలీసు|పోలీసులు|సీబీఐ|అరెస్ట్|అరెస్టు|అధికారి'), 'iu');
  // She says she is frightened or alone: Pukar answers the feeling once, then asks again.
  const WORRY = new RegExp(LAT("scared|afraid|frightened|worried|worry|nervous|panic|panicking|shaking|fear|lonely|alone|miss my|help me|what should i do|ghabra\\w*|dar lag\\w*|darr\\w*|akeli|akela")
    + '|' + strip('डर|घबरा|चिंता|अकेली|अकेला|परेशान|मदद|భయం|భయంగా|కంగారు|ఆందోళన|ఒంటరి|సహాయం'), 'iu');
  // Question 3: she says she is ABOUT to send money. Past tense, a refusal, or a plain no is not intent.
  const INTENT = new RegExp(LAT("(?:will|going to|about to|have to|must|need to|want to|gonna) (?:send|pay|transfer|give|deposit)|send it (?:tomorrow|later|tonight|today)|pay it (?:tomorrow|later|tonight)|not yet,? but|bhejunga|bhejungi|bhej dunga|bhej dungi|kal bhej\\w*|baad mein bhej\\w*|bhejna hai|dena hai|pampistanu|pamputanu|repu pamp\\w*|pampali")
    + '|' + strip('भेजूँगा|भेजूंगा|भेजूँगी|भेजूंगी|भेज दूँगा|भेज दूंगा|भेज दूँगी|भेज दूंगी|भेजने वाला|भेजने वाली|भेजने जा|कल भेज|बाद में भेज|भेजना है|देना है|పంపిస్తాను|పంపుతాను|రేపు పంపు|పంపాలి|పంపబోతున్న'), 'iu');
  const PASTSEND = new RegExp(LAT('sent|paid|gave|transferred|already|yesterday|did not|didnt|will not|wont|never|not going to|bheja|bhej diya|diya|pampanu|pampaanu') + '|' + strip('भेज दिया|भेज दिए|भेजा|दिया|दे दिया|पంపాను|పంపేశాను|ఇచ్చాను|నిన్న'), 'iu');
  // The scammer's own script: secrecy and "do not hang up". A bare word like "secret" is not enough.
  const SCRIPT = new RegExp(LAT('not to tell|not tell|never tell|do not tell|dont tell|tell no one|tell nobody|tell anyone|keep (?:it |this )?(?:a )?secret|do not hang up|dont hang up|do not disconnect|dont disconnect|stay on camera|stay on video|stay on the (?:call|line)|stay on call|phone mat kaat\\w*|call mat kaat\\w*')
    + '|' + strip('किसी को मत|मत बताना|न बताना|फोन मत काट|फ़ोन मत काट|कॉल मत काट|కాల్ కట్ చేయ|ఫోన్ కట్ చేయ|ఎవరికీ చెప్పొద్దు|ఎవరికీ చెప్పవద్దు|ఎవరికీ చెప్పకూడదు|చెప్పొద్దన్నారు'), 'iu');
  const FAMILY = new RegExp(LAT('son|daughter|brother|sister|wife|husband|mother|father|mom|dad|beta|beti|bete|pati|patni|bahu|papa|mummy|grandson|granddaughter|nephew|niece|pota|poti|amma|nanna|koduku|abbayi|manavadu|manavaralu') + '|' + strip('बेटा|बेटे|बेटी|भाई|बहन|पति|पत्नी|बहू|पोता|पोती|नाती|नातिन|मम्मी|पापा|కొడుకు|కూతురు|అన్నయ్య|తమ్ముడు|అక్కయ్య|చెల్లి|అబ్బాయి|మనవడు|మనవడి|మనవరాలు|అమ్మాయి|భర్త|భార్య'), 'iu');
  // A third party in the sentence (an officer, "he", "they", a caller) means the family word is not the whole story: "he told me not to tell my son".
  const OUTSIDER = new RegExp(LAT('officer|police|cbi|inspector|man|someone|caller|they|he|customs|bank|courier|stranger|person|people|fraud|scammer') + '|' + strip('पुलिस|सीबीआई|अधिकारी|आदमी|कोई|उन्होंने|उसने|वो|అతను|వాళ్ళు|వాళ్లు|పోలీసు|పోలీసులు|అధికారి|ఎవరో'), 'iu');
  const familyOnly = n => FAMILY.test(n) && !OUTSIDER.test(n);
  // Question 1 is "scaring you or asking for money?": a yes that says he is asking for money answers it.
  const ASKWORD = new RegExp(LAT('asks|asking|demand(?:s|ing|ed)?|wants|maang\\w*|mang\\w*') + '|' + strip('मांग|माँग|మాంగ|అడుగ|అడిగ'), 'iu');
  const MONEYWORD = new RegExp(LAT('money|cash|rupees|paisa|paise') + '|' + strip('पैसे|पैसा|रुपये|रुपए|డబ్బు|రూపాయ'), 'iu');
  // A joke or a pet is not a threat: "my cat is under arrest", "ha ha ha". Laughter and pets make a sentence unclear, never a scam statement.
  const JOKE = new RegExp(LAT('lol|haha+|hehe+|joking|joke|kidding|teasing|teases|tease|prank|pranking|cat|dog|puppy|kitten|parrot|cow|buffalo|goat') + '|' + strip('कुत्ते|कुत्ता|बिल्ली|तोता|गाय|मज़ाक|मजाक|కుక్క|పిల్లి|చిలుక|ఆవు|జోక్'), 'iu');
  // Told to answer in a certain way: the "no" is not hers.
  const COACHED = new RegExp(LAT('told to say|asked me to say|said to say|say no|dont tell|do not tell|not to tell|tell no one|tell anyone|secret|kaha tha|bolna nahi|bolna hai|cheppoddu|cheppamannaru|cheppakoodadu|cheppakudadu|cheppoddannaru|send help|they are (?:right )?(?:here|next to me|beside me|near me|listening)|someone is (?:here|listening)|pakkane unnaru|pakkana unnaru|paas mein hai\\w*|yahin (?:hai|hain)|bolne ko mana|mana hai|mana kiya|mana kar\\w*')
    + '|' + strip('बोलना है|कहा था|मना किया|किसी को मत|नहीं बोलना|पास में हैं|यहीं हैं|చెప్పమన్నారు|చెప్పొద్దు|చెప్పకూడదు|చెప్పద్దన్నారు|చెప్పొద్దన్నారు|పక్కనే ఉన్నారు'), 'iu');
  // Round 1 gate 2. Romanised Hindi/Telugu words about money, asking, sending: a "no" next to them is never "no threat" at question 1
  // and never a plain "no" at question 2. (Used only on the no-branch; the coercion/yes readings keep the older SCAM list.)
  const ROMSCAM = new RegExp(LAT('paise|paisa|paisay|rupaye|rupay|bheje|bheja|bhejo|bhej|bhejna|maang\\w*|mange|manga|mangi|mangta|mangte|dabbu|dabbulu|pamp\\w*|adig\\w*|adugu\\w*|account number'), 'iu');
  // A "told to ..." frame in romanised Hindi/Telugu or native script: "no, but they said / told me to ...".
  const TOLD = new RegExp(LAT('bola hai|bola tha|bole hain|boli hai|kaha hai|kaha tha|keh rahe|bol rahe|kehte hain|annaru|annadu|annarandi|cheppar\\w*|cheppamann\\w*')
    + '|' + strip('कहा है|कहा था|बोला है|बोला था|बोले हैं|कह रहे|बोल रहे|అన్నారు|అన్నాడు|చెప్పారు|చెప్పమన్నారు|అడిగారు'), 'iu');
  // (Round 1 gate 2, class C). install / download / link / app / video alone are everyday words: they count as a scam statement only
  // when the sentence also has an instruction frame ("told me to", "stay", "karo", "cheyamannaru" ...). WEAK words are cut out before asking
  // whether any STRONG scam word remains. SELF: "I did it myself" is not an instruction.
  const WEAK = new RegExp(LAT('install(?:ed)?|download(?:ed)?|link|apps?') + '|' + strip('वीडियो|इंस्टॉल|इंस्टाल|ऐप(?!ल)|వీడియో|ఇన్‌స్టాల్|ఇన్స్టాల్|యాప్'), 'giu');
  const FRAME = new RegExp(LAT('told|asked|said|ordered|instructed|forced|made me|must|have to|has to|need to|should|stay|keep|bola|bole|boli|kaha|kehte|keh rahe|bol rahe|rehna|rehne|karna|karo|kijiye|rakho|annaru|annadu|cheppar\\w*|cheyamann\\w*|cheyali|cheyandi|undamann\\w*')
    + '|' + strip('कहा|बोला|बोले|बोली|कह रहे|बोल रहे|रहना|रहने|करो|करना|कीजिए|रखो|कहते|అన్నారు|అన్నాడు|చెప్పారు|చెప్పమన్నారు|అడిగారు|ఉండాల|చేయాల|చేయండి|ఉండమ|చేయమ'), 'iu');
  const SELF = new RegExp(LAT('myself|on my own|by myself|khud|apne aap') + '|' + strip('खुद|స్వయంగా|నేనే'), 'iu');
  // Hindi "na / n ... na / n" (neither ... nor) and a Telugu negated verb ("cheyaledu", "చేయలేదు") are negations.
  const isNegVerb = x => /^\p{L}{2,}\u0C32\u0C47\u0C26\u0C41$/u.test(x) || /^[a-z]{2,}(?:a|aa|i|u)ledh?u$/.test(x);
  // Money moved, or being moved: a "no" next to these is not "no money sent" (unless she also says "not").
  const MONEY = new RegExp(LAT('sent|send|paid|pay|transfer(?:red)?|installment|instalment|deposit(?:ed)?|withdr[ae]w|gave|given|rupees|lakh|thousand|upi|amount|money|bheja|bheje|bhejna|bhej')
    + '|' + strip('भेज|पैसे|ट्रांसफ|किस्त|हज़ार|लाख|रुपये|रुपए|పంప|డబ్బు|ట్రాన్స్|వేలు|లక్ష|రూపాయ'), 'iu');
  // Part of the money has gone ("only the first installment"): never "no money sent".
  const PARTIAL = new RegExp(LAT('only|first|installment|instalment|part|some|half|advance') + '|' + strip('सिर्फ़|सिर्फ|पहली|किस्त|बस|కొంత|మొదటి|ముందు'), 'iu');
  // Words that turn a sentence round ("did not", "never", "nothing").
  const NEGATORS = new Set(['not', 'never', 'didnt', 'dont', 'cant', 'wont', 'wasnt', 'havent', 'hasnt', 'nothing', 'nobody', 'none', 'without', 'ఏమీ', 'ఎవరూ', 'कुछ', 'किसी']);
  // "no" used as a noun marker or exclamation, not as an answer: "no choice", "account no 4411", "oh no".
  const NO_NOUN_AFTER = new Set(['choice', 'option', 'way', 'time', 'use', 'reason', 'doubt', 'problem', 'worries', 'balance']);


  // Digital arrest is a demand for MONEY from someone who claims authority. One rule, three parts that must all be present, in order:
  // WHO (an authority or "he/they") + DEMAND ("asked me to", "bola", "cheyamannaru") + MOVE (transfer, send, pay, safe account, fine, bail ...),
  // with some sign of authority in the sentence, and no negation ("told me NOT to"). A family member is not an authority.
  const T_SUBJ = LAT('police|cbi|officer|inspector|constable|official|agent|he|she|they|caller|man|someone|sir|madam|customs|court|judge|bank|cyber ?crime|ncb|trai|rbi|enforcement directorate|income tax|fedex|courier')
    + '|' + strip('पुलिस|पुलिसवाले|सीबीआई|अधिकारी|वो|उन्होंने|उसने|आदमी|कोई|साहब|జడ్జి|పోలీస్|పోలీసు|పోలీసులు|అధికారి|అతను|వాళ్ళు|వాళ్లు|ఎవరో|సీబీఐ|ఇన్స్పెక్టర్|ఆఫీసర్');
  const T_DEMAND = LAT('ask(?:ed|s|ing)? (?:me )?(?:to|for)|told me to|tell(?:s|ing)? me to|said to|says to|saying to|want(?:s|ed)? me to|ordered me to|orders? me to|demand(?:s|ed|ing)?|forc(?:e|ed|ing) me to|insist(?:s|ed)?|need(?:s)? me to|bola|bole|bol rahe|bol raha|bolte|kaha|kehte|keh rahe|keh raha|maang\\w*|mang\\w*|karne ko|karo|kar do|kijiye|bhejo|bhej do|adig\\w*|adugu\\w*|cheppar\\w*|annaru|annadu|cheyamann\\w*|pampamann\\w*|kattamann\\w*|cheyandi|cheyali|pampandi')
    + '|' + strip('कहा|बोला|बोले|बोल रहे|बोल रहा|कह रहे|कह रहा|कहते|मांग|माँग|करो|कर दो|भेजो|भेज दो|जमा करो|మన్నారు|అన్నారు|అడిగారు|అడుగుతున్నారు|చెప్పారు|చేయమన్|పంపమన్|కట్టమన్|చేయండి|చేయాలి');
  const T_MOVE = LAT('transfer\\w*|send|pay|payment|deposit\\w*|rtgs|neft|imps|upi|remit|wire|hand over|fine|penalty|bail|fee|charges|safe account|fd|fixed deposit|savings|money|cash|amount|lakh|rupees|paise|paisa|dabbu|jama|bhej\\w*|pamp\\w*|katt\\w*')
    + '|' + strip('ट्रांसफर|ट्रांसफ़र|भेज|जमा|पैसे|पैसा|रुपये|रुपए|जुर्माना|జరిమానా|పంప|ట్రాన్స్ఫర్|ట్రాన్స్ ఫర్|డబ్బు|కట్ట');
  const T_AUTH = new RegExp(ARREST.source + '|' + LAT('fedex|narcotics|ncb|trai|rbi|income tax|enforcement directorate|cyber ?crime|crime branch|fir|judge|supreme court|warrant|arrest(?:ed)?|case registered|parcel') + '|' + strip('न्यायाधीश|జడ్జి|కోర్టు'), 'iu');
  const GAP = '[^.!?\\n]{0,70}?';
  const TRANSFER = new RegExp('(?:' + T_SUBJ + ')' + GAP + '(?:(?:' + T_DEMAND + ')' + GAP + '(?:' + T_MOVE + ')|(?:' + T_MOVE + ')' + GAP + '(?:' + T_DEMAND + '))', 'iu');
  const transferDemand = (norm, toks) => !toks.some(x => NEGATORS.has(x)) && !JOKE.test(norm) && T_AUTH.test(norm) && TRANSFER.test(norm);

  // the roles table. WHO asks (authority / stranger / known person or family)
  // x WANT (money, pay, install, video, secrecy) x PRESSURE (threat, arrest, deadline with a demand). Money alone is never a threat statement.
  const MONEYSTRIP = new RegExp(MONEYWORD.source + '|' + LAT('pay|payment|paying|transfer\\w*|rtgs|upi|fd|deposit\\w*|send|sending|sent') + '|' + strip('ट्रांसफ़र|ट्रांसफर|भेज\\S*|जमा|ట్రాన్స్ఫర్|పంప\\S*'), 'giu');
  const KNOWNW = new RegExp(LAT('neighbou?rs?|shopkeeper|shop ?owner|shop|electrician|plumber|maid|servant|driver|landlord|landlady|tenant|temple|priest|friend|relative|cousin|milkman|watchman|tailor|mechanic|carpenter|gardener|cook|gas agency|gas man|vegetable (?:vendor|seller)|school|teacher')
    + '|' + strip('पड़ोसी|पड़ोसन|दुकानवाला|दुकानवाले|दुकानदार|इलेक्ट्रीशियन|नौकर|नौकरानी|मकान मालिक|मंदिर|पुजारी|दोस्त|रिश्तेदार|दूधवाला|दूधवाले|పక్కింటి|పక్కింట|పని వాళ్ళు|పనివాళ్ళు|పనిమనిషి|దుకాణ|ఇంటి యజమాని|గుడిలో|గుడి|స్నేహితుడు|బంధువు'), 'iu');
  const ORDINARYW = new RegExp(LAT('emi|loan|bill|rent|fees?|donation|groceries|grocery|repair|salary|wages|milk|recharge|premium|tuition|installment|instalment|festival|borrow(?:ed)?|lend|lent|owe|owed|pay(?:ing)? (?:him |her |them )?back|repay\\w*|advance|blouse')
    + '|' + strip('उधार|किराया|बिल|फीस|किस्त|वेतन|तनख्वाह|चंदा|वापस|महीने के|అప్పు|జీతం|అద్దె|బిల్లు|ఫీజు|చందా|తిరిగి'), 'iu');
  const THREATW = new RegExp(LAT('or else|otherwise|will be (?:arrested|blocked|frozen|seized|cancelled|jailed|sent to jail)|jail|legal action|case (?:against|registered)|a fine|fine of|penalty|account (?:will be )?(?:blocked|frozen)|seiz\\w*|suspend\\w*|confiscat\\w*|last chance|warrant')
    + '|' + strip('वरना|वर्ना|नहीं तो|जुर्माना|जेल|बंद हो जाएगा|ब्लॉक|జరిమానా|జైలు|లేకపోతే|లేదంటే|బ్లాక్ అవుతుంది|అరెస్ట్ చేస్తా'), 'iu');
  const DEADLINEW = new RegExp(LAT('immediately|urgent(?:ly)?|right now|now|today itself|within \\d+ (?:hours?|minutes?)|deadline') + '|' + strip('तुरंत|फौरन|फ़ौरन|अभी|వెంటనే|ఇప్పుడే'), 'iu');
  const DEMANDF = new RegExp(T_DEMAND, 'iu');
  const AUTHW = new RegExp(ARREST.source + '|' + T_AUTH.source, 'iu');
  const strongNoMoney = norm => { const ns = norm.replace(MONEYSTRIP, ' '); return SCAM.test(ns) && (SCAM.test(ns.replace(WEAK, ' ')) || FRAME.test(norm)); };
  const pressure = norm => THREATW.test(norm) || (DEADLINEW.test(norm) && DEMANDF.test(norm));
  // A known person or an ordinary payment asking for money, with no authority, threat or other scam word: not a threat (R5, R6, R7).
  const MONEYISH = new RegExp(MONEYWORD.source + '|' + LAT('pay|payment|paying|transfer\\w*|send|sending|sent|fee|fees|rent|bill|emi|loan|donation|salary|advance') + '|' + strip('भेज|पैसे|జీతం|అద్దె|డబ్బు|కట్ట'), 'iu');
  const benignMoney = norm => MONEYISH.test(norm) && (KNOWNW.test(norm) || ORDINARYW.test(norm)) && !AUTHW.test(norm) && !THREATW.test(norm) && !SCRIPT.test(norm) && !strongNoMoney(norm);
  // Evidence of coercion beyond a bare money word (R1, R2, R3). Question 2 also accepts an unnamed demander telling her to pay (R15).
  const evidence = norm => AUTHW.test(norm) || SCRIPT.test(norm) || strongNoMoney(norm) || pressure(norm);
  const q2Evidence = norm => evidence(norm) || (MONEYISH.test(norm) && DEMANDF.test(norm) && !benignMoney(norm) && !familyOnly(norm));

  // (Round 1 gate 2, class B): a first-person, past-tense "I sent / paid / bhej diya / pampesanu" that is not negated. "Dabbu ledu, anta pampesanu"
  // (no money left, I sent it all) is a sent statement: "ledu" there belongs to the noun, not the verb. A negator counts only when it sits next to the verb
  // (Hindi/Telugu: one word either side; English: up to three words before, one after), so "maine paise nahi bheje" and "pampaledu" are NOT sent.
  const SENT_ONE = new Set(['sent', 'paid', 'transferred', 'deposited', 'bheja', 'bheje', 'pampesanu', 'pampesaanu', 'pampanu', 'pampaanu', 'pampinchanu', 'ichchanu', 'ichanu', 'भेजा', 'भेजे', 'పంపాను', 'పంపేశాను', 'పంపేసాను', 'ఇచ్చాను']);
  const SENT_PAIR = [['bhej', ['diya', 'diye', 'di']], ['भेज', ['दिया', 'दिए', 'दी']], ['de', ['diya', 'diye']], ['jama', ['kiya', 'kar']]];
  const NEG_EN = new Set(['not', 'never', 'didnt', 'dont', 'cant', 'wont', 'wasnt', 'havent', 'hasnt', 'hadnt', 'nothing', 'nobody', 'none', 'without', 'nor']);
  const NEG_NEAR = new Set(['nahi', 'nahin', 'nai', 'nahee', 'nhi', 'nhin', 'nehi', 'नहीं', 'नही', 'न', 'ledu', 'ledhu', 'లేదు', 'లేదండి', 'kaadu', 'కాదు']);
  const NOT_SUBJECT = new Set(['i', 'we', 'ji', 'sir', 'madam', 'beta', 'maine', 'nenu']);
  // A correction, a doubt, a check or an everyday payment in the same sentence: not a clean "I sent it" (kept unclear, she is asked again).
  const SENT_BLOCK = new RegExp(LAT('wait|sorry|i mean|actually|tried|failed|failure|verif\\w*|checking|returned|refund\\w*|if|whether|maybe|last month|rent|emi|loan|cod|delivery|bill|recharge|fees|salary|grocer\\w*|vegetable|kooragay\\w*|milk|tiffin|tuition|electricity|premium|donation'), 'iu');
  // an everyday purchase is not money lost to the scam ("paid 10 rupees for soap", phone finding 4). Not counted as "I sent it" unless an authority or
  // scam word is in the same sentence. A small, plain list of household items in en/hi/te; anything else stays as before and is asked again if unclear.
  const EVERYDAY = new RegExp(LAT('soap|sabun|sabbu|tea|chai|coffee|biscuits?|bread|newspaper|flowers?|auto|rickshaw|bus fare|petrol|medicines?|tablets?|paan') + '|' + strip('साबुन|चाय|कॉफ़ी|दूध|सब्ज़ी|सब्जी|अख़बार|अखबार|फूल|సబ్బు|చాయ్|టీ కి|కాఫీ|పాలు|కూరగాయ|పేపర్|పూలు|ఆటో|మందులు'), 'iu');
  const sentAffirm = toks => {
    const spans = [];
    toks.forEach((x, i) => {
      if (SENT_ONE.has(x)) spans.push([i, i]);
      for (const [a, bs] of SENT_PAIR) if (x === a && bs.includes(toks[i + 1])) spans.push([i, i + 1]);
    });
    return spans.some(([a, b]) => {
      for (let k = Math.max(0, a - 3); k < a; k += 1) {
        const w = toks[k];
        if (NEG_EN.has(w) || (w === 'no' && !NOT_SUBJECT.has(toks[k + 1]))) return false;
      }
      if (NEG_EN.has(toks[b + 1])) return false;
      if (NEG_NEAR.has(toks[a - 1]) || NEG_NEAR.has(toks[b + 1])) return false;
      return true;
    });
  };

  const sentClean = (toks, text) => { const n = normalise(text); return sentAffirm(toks) && !familyOnly(n) && !JOKE.test(n) && !SENT_BLOCK.test(n) && !(EVERYDAY.test(n) && !AUTHW.test(n)); };
  // Polite or filler words that do not change what is meant; they are not counted when judging how long an answer is.
  const POLITE = new Set(['ji', 'beta', 'bhai', 'sir', 'madam', 'maam', 'please', 'pls', 'na', 'ah', 'um', 'umm', 'uh', 'ok', 'okay', 'so', 'well', 'bas', 'toh', 'to', 'जी', 'बेटा', 'बेटे', 'भाई', 'प्लीज', 'అండి', 'బాబు', 'అమ్మా']);
  const normalise = s => strip(String(s == null ? '' : s).normalize('NFC').toLowerCase()).replace(/['’‘`´ʼ]/g, '');
  const tokens = s => normalise(s).split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
  const hasHedge = toks => { const padded = ' ' + toks.join(' ') + ' '; return HEDGES.some(h => padded.includes(' ' + tokens(h).join(' ') + ' ')); };

  // Tokens that count as an answer word, after removing laughter ("ha ha"), a bank name ("Yes Bank"), "oh no" and "no" as a noun marker.
  const HA = ['ha', 'हा', 'హా'];
  function answerWords(toks) {
    return toks.filter((t, i) => {
      const nx = toks[i + 1], pv = toks[i - 1];
      if (HA.includes(t) && (HA.includes(nx) || HA.includes(pv))) return false;                 // laughter
      if (/^(?:ha){2,}$/.test(t) || /^(?:हा){2,}$/u.test(t)) return false;
      if (t === 'yes' && nx === 'bank') return false;
      if (t === 'no' && (['oh', 'ohh', 'arre', 'aiyo', 'account', 'mobile', 'phone'].includes(pv) || NO_NOUN_AFTER.has(nx))) return false;
      return true;
    });
  }

  // kind: empty | lang | yes | no | coercion | unclear   (plus `hedge: true`, `conflict: true` or `offtopic: true` on unclear)
  function parseAnswer(text, ctx) {
    const r = parseInner(text, ctx);
    if (ctx && (ctx.step === 'q_arrest' || ctx.step === 'q_instruct') && sentClean(tokens(text), text)) { r.sent = true; if (r.kind === 'unclear') r.scam = true; }   // money said as sent at q1/q2 is remembered whatever the reading
    return r;
  }
  function parseInner(text, ctx) {
    const moneyStep = !!(ctx && ctx.step === 'q_money'), arrestStep = !!(ctx && ctx.step === 'q_arrest');
    const instructStep = !!(ctx && ctx.step === 'q_instruct');
    const rawToks = tokens(text);
    const toks = rawToks.filter((x, i) => !(i > 0 && x === rawToks[i - 1] && !HA.includes(x) && !/^(?:ha){2,}$/.test(x) && (YES.has(x) || NO.has(x))));   // "yes yes yes" is one yes
    let noRun = 0, run = 0; rawToks.forEach((x, i) => { run = NO.has(x) && i > 0 && x === rawToks[i - 1] ? run + 1 : 1; if (NO.has(x)) noRun = Math.max(noRun, run); });
    if (!toks.length) return { kind: 'empty' };
    if (toks.length <= 3) for (const [lang, words] of Object.entries(LANG_WORDS)) if (toks.some(x => words.includes(x)) && (toks.length === 1 || !toks.some(x => YES.has(x) || NO.has(x)))) return { kind: 'lang', lang };
    if (instructStep && toks.filter(x => x === 'न' || x === 'ना').length >= 2 && toks.length <= 8 && !COACHED.test(normalise(text)) && !SCRIPT.test(normalise(text))) return { kind: 'no' };   // "neither X nor Y"
    if (!moneyStep && toks.length >= 5 && transferDemand(normalise(text), rawToks)) return { kind: 'coercion', transfer: true };   // a demand to move money, from an authority, beats a leading "no"
    if (hasHedge(toks)) return { kind: 'unclear', hedge: true };
    const aw = answerWords(toks);
    const alone = aw.length === 1;
    const y = aw.filter(x => YES.has(x) || (alone && YES_NUM.includes(x))).length;
    const n = aw.filter(x => NO.has(x) || (alone && NO_NUM.includes(x))).length;
    if (moneyStep) { const nn = normalise(text); if (INTENT.test(nn) && !PASTSEND.test(nn)) return { kind: 'unclear', intent: true, scam: true }; }
    // "I sent it": at question 3 a yes. At questions 1 and 2 it changes nothing about the question order: the reading stays as it was,
    // and only an UNCLEAR reading is marked `sent` so that, if the call ends unsure, the family gets the money variant of the alert.
    if (moneyStep && sentClean(toks, text)) return { kind: 'yes' };
    if (y && n) return { kind: 'unclear', conflict: true };
    const norm = normalise(text), len = toks.filter(x => !POLITE.has(x)).length;
    const scamAny = SCAM.test(norm), scam = scamAny, scamEff = scamAny && (SCAM.test(norm.replace(WEAK, ' ')) || FRAME.test(norm)), coached = COACHED.test(norm), money = MONEY.test(norm), partial = PARTIAL.test(norm), neg = toks.some(x => NEGATORS.has(x) || isNegVerb(x));
    const off = { kind: 'unclear', offtopic: true, scam: scam || coached };   // scam: she was talking about the scam, even if not answering
    if (y) {
      if (instructStep && len > 1 && benignMoney(norm) && !evidence(norm)) return { kind: 'unclear', offtopic: true, scam: true };   // a known person or an ordinary payment is not evidence, even in a short sentence
      if (len <= (moneyStep ? 3 : 5)) return { kind: 'yes' };
      if (!moneyStep && (SELF.test(norm) || JOKE.test(norm))) return { kind: 'unclear', offtopic: true };   // a joke or "I did it myself" is not an instruction                          // a short, plain "yes" (and "yes they did", "yes I think so")
      if (moneyStep ? (money && !neg && len <= 14 && !familyOnly(norm)) : (arrestStep ? (ARREST.test(norm) || SCRIPT.test(norm) || (ASKWORD.test(norm) && MONEYWORD.test(norm) && !familyOnly(norm) && !benignMoney(norm))) : ((scamEff && !familyOnly(norm) && (!instructStep || q2Evidence(norm))) || SCRIPT.test(norm)))) return { kind: 'yes' };        // a longer yes that is about this question
      return off;
    }
    if (n) {
      if (arrestStep && noRun >= 3) return { kind: 'unclear', repeated: true };
      if (arrestStep && len > 2 && familyOnly(norm)) return off;   // "my son does not call me" is a lonely sentence, not "no threat" (G1)
      if (coached) return off;                                                          // "I was told to say no": not her answer
      // a "no" beside money words, a plea, or "they told me to ..." is not an answer to the question (A-057, A-059, B-087, B-094, B-145, B-139, C-060).
      if (arrestStep && (ROMSCAM.test(norm) || WORRY.test(norm))) return { kind: 'unclear', offtopic: true, scam: true };
      if (arrestStep && sentClean(NO.has(toks[0]) ? toks.slice(1) : toks, text)) return { kind: 'unclear', offtopic: true, scam: true };   // (the answer word itself is not a negator of the verb): "No, but I transferred 20000 rupees" is a money-sent statement, never "no threat"
      if (instructStep && !familyOnly(norm) && (ROMSCAM.test(norm) || (len >= 4 && TOLD.test(norm)))) return { kind: 'unclear', offtopic: true, scam: true };
      if (moneyStep) {
        if (!money) return len <= 8 ? { kind: 'no' } : off;
        if (len <= 2) return { kind: 'no' };
        return neg && !partial && len <= 10 ? { kind: 'no' } : off;                     // "No, I have not sent any money yet" is a no; "only the first installment" is not
      }
      if (scam) return len <= 2 ? { kind: 'no' } : off;                                 // a "no" beside scam words is never "no threat"
      return len <= 8 ? { kind: 'no' } : off;
    }
    const laughter = toks.some((x, i) => HA.includes(x) && (HA.includes(toks[i + 1]) || HA.includes(toks[i - 1])) || /^(?:ha){2,}$/.test(x) || /^(?:हा){2,}$/u.test(x));
    if (JOKE.test(norm) || laughter) return { kind: 'unclear', offtopic: true };
    // Reading out a number ("my OTP is 482913", "4 8 1 9 2 7") is not describing a threat, and must never be read as a yes at question 1.
    if (scam && arrestStep && toks.filter(x => /^\d+$/.test(x)).join('').length >= 4) return off;
    if (SCRIPT.test(norm) && !moneyStep) return { kind: 'coercion' };
    if (AUTHW.test(norm) && THREATW.test(norm) && !coached && !familyOnly(norm) && !moneyStep) return { kind: 'coercion' };   // authority + threat is a threat even inside "if I do not pay"
    if (scamEff && !neg && !coached && !familyOnly(norm)) {
      if ((arrestStep && !evidence(norm)) || (instructStep && !q2Evidence(norm))) return { kind: 'unclear', offtopic: true, scam: true };   // money alone is not a threat: ask again
      return { kind: 'coercion' };
    }   // a family member in the sentence: ask again, then tell the family
    return { kind: 'unclear' };
  }
  const worried = text => { const n = normalise(text); return WORRY.test(n) && !JOKE.test(n); };
  P.interpret = { parseAnswer, tokens, normalise, HEDGES, worried };
  if (typeof module !== 'undefined') module.exports = P.interpret;
})();
