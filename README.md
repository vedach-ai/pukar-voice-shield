# Pukar (पुकार / పుకార్)

A browser prototype of a zero-install, voice-first circuit breaker for "digital arrest" scams, built for Indian seniors (60+) in **Telugu, Hindi and English**. A senior who is being pressured on a video call by a fake police or CBI officer hangs up and calls one saved number ("Pukar – STOP", speed-dial key `9`). Pukar asks three plain yes/no questions with giant `1 Yes` / `2 No` targets, tells her to stop and call 1930, and alerts the family (and, in a bank-facing simulation, a branch contact). Nothing is installed on her phone.

**This repository is a simulation.** It places no real calls and sends no real messages. See "What is simulated" below.

## Run it (no API keys, no build)

```bash
docker compose up
```

Then open <http://localhost:8080>. Or open `web/index.html` directly in a browser (works from `file://`; no server, no build, no network calls of its own). The app reads no environment variables and needs no keys.

## Try it (about 3 minutes)

1. **Family setup** → **Load Hyderabad demo profile**, then Save. The demo code word (`mango`) is shown on screen for demonstration only.
2. **Help now** → choose **Calling from: her own phone / another phone**, then **Practice** (no alerts, flags or emails fire), **Call Pukar now** or **Use WhatsApp instead**. From another phone Pukar asks for the secret code word first.
3. Answer with the on-screen `1 Yes` / `2 No` buttons, the keyboard keys **1** and **2** (**0** repeats on a feature phone), the **Mic**, or the answer box (typing, or dictating with Wispr Flow).
4. **Family & bank view** → the family alerts, the four-field simulated Bank Risk Flag, and three draft-email links that open your own email app.

Switch between **తెలుగు / हिन्दी / English** at any time. `docs/DEMO_GUIDE.md` explains the demo panels. Deep links: `web/index.html?sample=1&lang=te&view=sim` (also `view=chat`, `device=feature|smart|wa`, `caller=own|other`).

## Run the unit tests

```bash
node --test tests/engine.test.js
```

Node.js 18+, nothing to install. 36 tests of the triage engine: the three questions, alerts, practice isolation, the code word, wording in all three languages. These are the public tests; a larger internal suite is not published.

## The rules it keeps

- Three questions only. Pukar never accuses and never guesses: an unclear answer is asked again, then the family is told. Silence is never read as safe.
- It never asks for or stores an Aadhaar, OTP, PIN or account number. The simulated bank flag has exactly four fields (name, phone, time, risk type).
- Practice sends nothing. Pukar never calls first.

## What is simulated, and what is not verified

- Telephony, WhatsApp, SMS, family and bank alerts and the bank flag are shown on screen only.
- The voice is the browser's speech plus 102 recorded clips in `web/audio/`.
- The Telugu and Hindi text was written by Claude (an AI) and has NOT been reviewed by a native speaker.
- Not verified: real handsets, a real feature phone, real Hindi and Telugu speech recognition, the Wispr Flow app, use by real seniors.
- Known limits: any yes to question 1 plays the family message, even a bare `1`; a money demand from an unnamed person with no threat word is asked again and may end as "could not tell"; "yes" to question 1 then "no" to question 2 ends as "could not tell"; sarcasm is not detected.

## Layout

```
web/index.html, style.css, privacy.html, terms.html
web/src/engine.js       pure deterministic state machine (no DOM, timers, network)
web/src/interpret.js    the one answer interpreter
web/src/answers.js      routes Mic, answer box, typing and buttons into the engine
web/src/wisprCleanup.js local speech cleanup
web/src/bankRiskFlag.js minimal simulated bank risk flag
web/src/strings.js      te / hi / en text
web/src/voiceClips.js   plays the recorded lines (browser voice if a line has no clip)
web/src/adapters.js, chat.js, device.js, app.js   simulated telephony, alerts, UI
web/audio/              recorded Telugu, Hindi and English voice lines
tests/engine.test.js    public unit tests
Dockerfile, docker-compose.yml   nginx:alpine serving web/ on :8080
```

## Licence

Free to read, run and test under the PolyForm Noncommercial License 1.0.0 (`LICENSE`). Commercial use needs a separate licence from BVSK Ventures Pvt Ltd. Security reports: see `SECURITY.md`.
