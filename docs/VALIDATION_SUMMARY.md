# Pukar validation summary (release candidate 3)

Pukar is a browser simulation of a proposed phone service. It does not use real telephony and sends no real alerts.

## What was checked on this build
- Public unit tests (`tests/engine.test.js`): 36 of 36 pass.
- Browser walk-through of the app (69 checks, English, Hindi, Telugu): 69 of 69 pass on this tree.
- Scenario matrix, 237 cases in English, Hindi and Telugu (typed text, voice text, keypad) at each question and at the other-phone code step: 236 pass. The oldest public build passed 182.
- Phone-width check (390x844): no horizontal scroll and no tap target under 44 px on home, call and practice screens. This was an emulated browser, not a real phone.
- Landing page simplified: branding, language, I Need Help, Practise with Family and the simulation note; other options sit under "More options". Senior-view browser checks (landing, Practice, illustrative scam call, Disconnect to Get Help, console, Wispr box): all pass in the emulated browser.
- A plain everyday purchase (for example soap or tea) said at the money question is no longer read as money lost to a scam; the question is asked again. Only a short list of everyday items is recognised.
- A single answer that covers several questions (for example "the CBI officer on a video call told me to pay") is now acknowledged. Pukar gives the safety message and the family message, then asks only what is still unknown, and waits.

## Known gaps (shipped as they are)
- If a person says only "it is like a digital scam" (no arrest or payment words) as the first answer, the first question is asked again. The second unclear answer ends with callback advice and a family alert; nothing is declared safe.
- A Hindi sentence saying the police did *not* ask for money is read as a payment request, so the scam warning plays when it should not (a false alarm, not a missed threat).
- Wrong code word three times on another phone ends the call without questions and alerts the family (design is under review).

- An everyday item that is not on that short list, said as "I paid for it", can still be read as money sent.
- A sentence reporting a threat ("it is like a digital scam") at the first question is not yet recognised as a report; see above.

## Not checked
Microphone use on real Android phones (the built-in microphone failed once on a tester's phone; the typing box, Android keyboard dictation and the buttons work).
Real handsets, real seniors, Wispr Flow itself, listening to every recorded clip, and native-speaker review of the Hindi and Telugu wording.
