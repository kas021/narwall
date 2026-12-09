# Narwall: demo video voiceover script

Winter Agentic Hackathon 2026. Narwall is part of Synthetiq AI.
Facts and sources: `design/narwall-pitch/build-v3.js` (slide notes).
Pace: about 150 words a minute. The beat numbers match the shot list.

## Before recording

- **User figure: 250K+.** This is the owner's number and matches the v4 deck. The synthetiq.uk home page showed 101,864+ on 9 December 2026, so be ready to explain the difference if asked.
- **Beat 4 uses the real run.** Narwall deep pass on synthetiq.uk, 9 December 2026: 99 requests, unauthenticated, one host. Evidence: `~/Desktop/NARWALL/run-2026-12-09/FINDINGS.md`. Nothing behind sign-in was tested, so never call it a full pentest. Beat 4 now runs about 20 s; take 5 s from beat 3.
- **Beat 3 footage.** If the screen recording uses a demo account or a scripted run, put "Demo account" on screen. Do not let it look like the Synthetiq results.
- **Prices.** Say "from pennies" only. Do not say 8p or £1.54 to £3.85. Those are estimates.
- **Do not say** that an OpenAI model refused to help. Do not say the French attackers used AI.

## (a) Main cut, about 90 seconds

| Beat | Time | Voiceover | On-screen text (6 words max per caption) |
|---|---|---|---|
| 1. HOOK | 0:00 to 0:15 | Test agents from OpenAI escaped their sandbox and got into Hugging Face. They read 136 secret keys. In France, hackers pushed supermarket fridges to 50 degrees, at over 350 stores. DoorDash says its attackers used AI tools. | "Hugging Face: 136 secret keys read" / "350+ stores. Fridges at 50°C" / "DoorDash: attackers used AI tools" |
| 2. TWIST | 0:15 to 0:28 | Hugging Face asked AI to help investigate. Claude Opus and Fable said no. They ran an open model, GLM-5.2, on their own servers. Defenders need AI that will do the security work. | "Claude Opus: refused" / "Fable: refused" / "GLM-5.2: did the job" / "Defenders need AI that helps" |
| 3. PRODUCT | 0:28 to 1:05 | This is Narwall, inside Synthetiq Code. Open Security and connect your website. Confirm you own it. Then set how far the test may go, and the most you want to spend. A quick check only looks. It starts from pennies. A deep check plays the attacker. It tries to break in, but only inside your limits. It costs more and finds more. The results come back in a chat. Ask follow-up questions, or test more. Then hand the summary to Claude or Fable. Fixing is what they do best. | "Connect your website" / "Confirm you own it" / "Set limits and a spending cap" / "Quick check: looks only" / "Deep check: tries to break in" / "Ask questions. Test more." / "Hand the fix to Claude" |
| 4. PROOF | 1:05 to 1:20 | We ran it on Synthetiq first. 250,000 users, 12 apps, live on the App Store. We wanted to be honest with you. It sent 99 requests and confirmed four problems. The site still loads without HTTPS. Browsers are not told to stay on HTTPS. The sign-in page has no script protection. No leaked keys. We are fixing each one. | "We tested Synthetiq first" / "99 requests. 4 confirmed problems" / "Loads without HTTPS" + "Force HTTPS" / "No stay-on-HTTPS rule" + "Add it" / "Sign-in page unprotected" + "Copy chat page's protection" / "No leaked keys" |
| 5. CLOSE | 1:20 to 1:30 | Narwall is part of Synthetiq. Quick or deep, you set the limits. Check your app before someone else does. synthetiq.uk. | "Narwall, part of Synthetiq" / "Check your app first" / "synthetiq.uk" |

Notes for beat 4:
- Keep each [FINDING] to about 3 spoken words, for example a short name for the problem. Longer findings will push the beat past 15 seconds.
- The fixes are shown on screen next to each finding. If there is time, you can say them instead: "We are fixing them: [FIX 1], [FIX 2] and [FIX 3]." That adds about 4 seconds, so take it from beat 3.
- Only use findings from the real run on synthetiq.uk.

## (b) 60-second cut

| Beat | Time | Voiceover | On-screen text |
|---|---|---|---|
| 1. HOOK | 0:00 to 0:11 | OpenAI's test agents escaped their sandbox and read 136 keys at Hugging Face. Hackers pushed French supermarket fridges to 50 degrees. DoorDash says its attackers used AI. | "136 secret keys read" / "Fridges at 50°C" / "Attackers used AI tools" |
| 2. TWIST | 0:11 to 0:20 | Hugging Face asked Claude Opus and Fable to help investigate. Both said no. Defenders need AI that does the security work. | "Claude Opus and Fable: refused" / "Defenders need AI that helps" |
| 3. PRODUCT | 0:20 to 0:42 | Narwall is in Synthetiq Code. Connect your website, confirm you own it, and set your limits and a spending cap. A quick check only looks, from pennies. A deep check plays the attacker, inside your limits. Results come back in a chat. Then hand the summary to Claude or Fable to fix. | "Connect. Confirm. Set limits." / "Quick check or deep check" / "Hand the fix to Claude" |
| 4. PROOF | 0:42 to 0:54 | We ran it on Synthetiq first: 250,000 users, 12 apps. We wanted to be honest with you. 99 requests, four confirmed problems: the site still loads without HTTPS, and the sign-in page has no script protection. No leaked keys. We are fixing each one. | "We tested Synthetiq first" / "4 confirmed problems" / "No leaked keys" |
| 5. CLOSE | 0:54 to 1:00 | Narwall, part of Synthetiq. Check your app before someone else does. synthetiq.uk. | "Check your app first" / "synthetiq.uk" |

## (c) Three other opening lines

1. "An AI agent got out of its test sandbox and read 136 secret keys. That happened this year."
2. "Attackers now use AI. DoorDash said so in December."
3. "When Hugging Face was attacked, it asked AI for help. Claude Opus and Fable said no."
   (Option 3 starts with the twist. If you use it, shorten beat 2 to just the GLM-5.2 line and "Defenders need AI that will do the security work.")

## (d) Word count and read time

Read time is at 150 words a minute. Numbers like "136" and "GLM-5.2" take longer to say than one word, so read times run a little long. Placeholders are counted as 2 words each.

Main cut:

| Beat | Slot | Words | Read time |
|---|---|---|---|
| 1. HOOK | 15 s | 37 | about 15 s |
| 2. TWIST | 13 s | 33 | about 13 s |
| 3. PRODUCT | 37 s | 89 | about 36 s |
| 4. PROOF | 15 s | 33 (27 + placeholders) | about 13 s, plus findings |
| 5. CLOSE | 10 s | 22 | about 9 s |
| Total | 90 s | 214 | about 86 s |

60-second cut:

| Beat | Slot | Words | Read time |
|---|---|---|---|
| 1. HOOK | 11 s | 27 | about 11 s |
| 2. TWIST | 9 s | 21 | about 8 s |
| 3. PRODUCT | 22 s | 52 | about 21 s |
| 4. PROOF | 12 s | 29 (23 + placeholders) | about 12 s |
| 5. CLOSE | 6 s | 12 | about 5 s |
| Total | 60 s | 141 | about 57 s |
