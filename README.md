# Pukar (पुकार / పుకార్)

**Scaler × Wispr Flow "India Runs on Voice" — Round 2 build submission**

## What Pukar is

Pukar is a zero-install, voice-first circuit breaker for "digital arrest" scams, built for Indian seniors (60+) in **Telugu, Hindi and English**. A senior who is being pressured on a video call by a fake police or CBI officer hangs up and calls one saved number ("Pukar – STOP", speed-dial key `9`). Pukar asks plain yes/no questions with giant `1 — Yes` / `2 — No` targets, tells the senior to stop and call 1930, and alerts the family (and, in a bank-facing simulation, a branch contact). Nothing is installed on the senior's phone. This repository is a browser prototype that simulates that line end to end; it does not place real calls or send real messages.

## Run it (no API keys, no build)

**Docker (one command)**

```bash
docker compose up
```

Then open <http://localhost:8080>.

**Directly in a browser**

Open `web/index.html` (works from `file://`; no server, no build, no network calls of its own).

## Environment variables and API keys

None. The app reads **no environment variables** and needs **no API keys**, so there is no `.env` file and `docker compose up` works on a fresh clone. Wispr Flow is a separate desktop app a tester may install; Pukar needs no key for it.

## What to try (about 3 minutes)

1. **Family setup** → press **Load Hyderabad demo profile** (fills a demo senior, family and bank branch), then Save. The demo profile's secret code word is shown in brackets on screen, for demonstration only.
2. **Home** → choose **Calling from: her own phone / another phone**, then **Practice** (no alerts, flags or emails fire), **Call Pukar now**, or **WhatsApp chat**. From another phone Pukar asks for the secret code word first (demo code word: `mango`).
3. Answer with the on-screen `1 Yes` / `2 No` buttons or the **keyboard keys 1 and 2** (while you are not typing in a box), the **Mic**, or by typing or dictating with **Wispr Flow** in the answer box. Whatever is said or typed is shown in the transcript (the code word shows as dots).
4. **Demo & pilot** → the neutral start alert, the escalation alert, the minimal Bank Risk Flag, and three **Draft email** links (family, bank fraud contact, cybersecurity contact) that open your own email app. Pukar sends nothing itself.

Switch between **తెలుగు / हिन्दी / English** at any time with the language bar. `docs/DEMO_GUIDE.md` explains the demo panels on the Call screen (phone type, hold-to-call, test helpers, Wispr cleanup samples).

Useful deep links: `index.html?sample=1&lang=te&view=sim` opens the Call screen with the demo profile in Telugu (also `view=chat`, `device=feature|smart|wa`, `caller=own|other`).

## Run the unit tests

```bash
node --test tests/engine.test.js
```

Node.js 18+ only; nothing to install. These test the triage engine (questions, alerts, practice isolation, code word, wording in all three languages).

## Architecture and safety guarantees

```
web/
  index.html, style.css, privacy.html, terms.html
  src/engine.js        pure deterministic state machine (no DOM, timers, network)
  src/interpret.js     the one answer interpreter (yes / no / hedge / conflict / scam sentence)
  src/answers.js       the single route from Mic, Wispr box, typing and buttons into the engine
  src/wisprCleanup.js  local speech cleanup
  src/bankRiskFlag.js  minimal simulated bank risk flag
  src/strings.js       te / hi / en text
  src/voiceClips.js    plays the recorded voice lines in web/audio/ (browser voice if a line has no clip)
  src/adapters.js, chat.js, device.js, app.js   simulated telephony and alerts, UI
  audio/               recorded Telugu, Hindi and English voice lines
Dockerfile, docker-compose.yml   nginx:alpine serving web/ on :8080
```

- **Zero-build static app.** Vanilla HTML, CSS and JavaScript. No framework, no bundler, no database, no CDN, no API keys.
- **One interpreter for every input.** A hedge ("I don't know"), conflicting words ("yes no") or a low-confidence hearing is never guessed as yes or no; Pukar asks once more in simpler words, then stops guessing and tells the family it could not judge.
- **Family alerts.** A neutral "called Pukar" alert on every real call; an escalation alert if the senior confirms coercion or fails the code word three times; a "needs a check" alert if Pukar could not tell or could not hear. Alerts never contain what was said or the code word.
- **Practice mode isolation.** In practice, no family alert, bank flag or email draft is produced.
- **Privacy boundary.** Pukar never collects, stores or logs Aadhaar, bank account numbers, card numbers, OTPs, PINs or raw microphone audio. The Bank Branch Risk Flag contains only `{ seniorName, phoneNumber, timestamp, riskType }`. Setup details live in browser memory only and are lost on reload.
- **Microphone.** The browser's own speech recognition is used; in Chrome, audio may go to the browser maker's speech service (Pukar does not record or store it). If the microphone does not work the page says why, and the buttons and the answer box keep working.
- **Wispr Flow.** The answer box is an ordinary text field, so OS-level Wispr Flow dictation types into it and goes through the same interpreter. Wispr Flow's own API is not called. **Not verified with the real Wispr Flow app.**
- **Senior-first accessibility.** Prompts and captions are at least 24px, high contrast, with giant answer targets.

## What is real and what is simulated

| Capability | In this repository |
|---|---|
| Triage engine, 3 languages, practice isolation, family and bank alert content | Real |
| Speech cleanup | Local rule-based cleanup; no Wispr Flow API |
| Telephony, SMS, WhatsApp, email and bank delivery | Simulated on screen. Only user-initiated `mailto:` and `wa.me` links are real |
| Spoken voice | Human-recorded clips in `web/audio/`; browser voice for any line without a clip |

## Honest prototype boundaries

- Telephony, SMS, WhatsApp and voice-alert delivery are **simulated**.
- Real Hindi and Telugu speech recognition on a real handset, and the real Wispr Flow app, have **not** been verified.
- Telugu and Hindi wording has not been reviewed by native speakers.
- A real deployment would need a toll-free or WhatsApp line, verified family and bank consent, registered senders and a legal review. None of this is built.
