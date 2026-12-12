# Pukar demo guide

Start with the demo profile: Family setup, then **Load Hyderabad demo profile** (name Savitri), or open `index.html?sample=1&view=sim` (name Lakshmi). The demo secret code word is `mango` and is shown in brackets for demonstration only. Change language with the three buttons at the top; every step works in Telugu, Hindi and English.

## The basic flow (what a senior sees)

1. **Home.** Choose **Calling from: her own phone / another phone**, then **Call Pukar now**, **Practice** or **WhatsApp chat**.
2. **Call.** Pukar greets her and asks if someone is scaring her or asking for money. She answers with `1 Yes` / `2 No` (click them, or press the **1** or **2** key on your keyboard when you are not typing in a box; in feature-phone mode the keys press the on-screen keypad, and **0** says it again), the **Mic**, or the Wispr Flow / type box. Her answer appears in the transcript at once.
3. **From another phone**, Pukar first asks for the secret code word (type it or say it; it shows as dots). Three wrong tries end the call and alert the family.
4. **Ending.** Pukar tells her to stop, not to pay or share an OTP, to hang up and call her family, and what to do if they call back. If money was sent it points to 1930 and prepares a short summary.
5. **Family and bank.** The Family & bank view screen shows the alerts, the four-field Bank Risk Flag and three draft emails. Practice sends nothing.

## The demo panels on the Call screen

These are collapsed, dashed-border panels marked "Demo". They are not part of what a senior sees; they let a tester see every behavior without a real phone.

| Panel | What it shows | When |
|---|---|---|
| Before the call (demo) | A fake video call from a "police officer", then hanging up and calling Pukar | before the call |
| Demo: choose her phone type | Feature phone (keys only; hold the saved key for one second to call, then a keypad: 1 yes, 2 no, 0 say it again), smartphone (Yes/No buttons), or WhatsApp only | before the call |
| Demo: pretend she answered | Type a line she would say, simulate silence, or a low-confidence hearing | during the call |
| Wispr Flow Real-Time Cleanup | Three panicked, mixed-language sample sentences. Shows what was said, the cleaned text, what Pukar understood and the time. A sample counts as her answer only at a yes/no question | during the call |

**Try it (about a minute each).** Before the call: open "Before the call (demo)" and press **Hang up the video call and call Pukar**. Phone type: press **Feature phone**, hold the **9** pad for one second, then use the keypad `1`, `1`, `2` to reach the end. Test helpers: during a call type `yes` and press the say button; press **silence** twice and see the family alert. Wispr cleanup: press the Telugu, Hindi and English samples in turn.

## What is simulated

Voice is the browser's speech and the recorded clips; telephony, messages and alerts are shown on screen. The real Wispr Flow app, real Hindi and Telugu recognition on a handset, and a real feature phone have not been verified.
