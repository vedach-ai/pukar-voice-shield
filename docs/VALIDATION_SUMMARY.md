# Pukar validation summary (release candidate)

Pukar is a browser simulation of a proposed phone service. It does not use real telephony and sends no real alerts.

## What was checked on this build
- Public unit tests (`tests/engine.test.js`): 36 of 36 pass.
- Browser walk-through of the app (69 checks, English, Hindi, Telugu): see the result recorded in the release note for this commit.
- Scenario matrix, 237 cases in English, Hindi and Telugu (typed text, voice text, keypad) at each question and at the other-phone code step: 230 pass. The previous public build passed 182.
- A single answer that covers several questions (for example "the CBI officer on a video call told me to pay") is now acknowledged. Pukar gives the safety message and the family message, then asks only what is still unknown, and waits.

## Known gaps (shipped as they are)
- If a single answer at the second question also says money was already sent, the third question is still asked once before the 1930 guidance. One extra question; nothing is missed.
- A Hindi sentence saying the police did *not* ask for money is read as a payment request. It errs on the safe side.
- Wrong code word three times on another phone ends the call without questions and alerts the family (design is under review).

## Not checked
Real handsets, real seniors, Wispr Flow itself, listening to every recorded clip, and native-speaker review of the Hindi and Telugu wording.
