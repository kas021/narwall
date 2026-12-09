# Narwall: 90 second hackathon demo — shot list

Frame: 1920x1080, 30 fps (record the screen capture at 60 fps, conform to 30). Total 90.0 s.
The voiceover (SCRIPT.md) uses the same beat numbers. Durations are targets: retime to the recorded VO, keeping each beat inside its window.
Asset paths are absolute. Full inventory with dimensions: `ASSETS.md` in this folder.

Shorthand used below:
- `KIT` = `/Users/khubaibshakh/Documents/Codex/2026-12-09/files-pasted-by-the-user-prompt/outputs/Narwall-UI/assets`
- `DECK` = `/Volumes/ZX20/sq-mac/tmp/deck`
- `PITCH` = `/Volumes/ZX20/Projects/Synthetiq AI/design/narwall-pitch`
- "Narwhal dive" = the standard transition defined in Animation rules, section B.

Honesty rules for this video:
- Every existing capture of the Security check came from the **demo account, scripted: usable as UI b-roll only, not as a real result**. As of 9 Dec 2026 there are no usable Security captures at all (see ASSETS.md "Missing").
- Do not say or show that an OpenAI model refused. Only Claude Opus and Fable are named as refusing (deck notes: the Hugging Face post names only Anthropic's models).
- Do not say or show that the French supermarket attackers used AI. "AI" belongs to the DoorDash card only.
- Beat 4 findings and fixes are placeholders. The video must not be published with them unfilled.

---

## Beat 1 — HOOK (0.0–15.0 s)

| # | Dur | On screen | Source asset | Motion / animation | Transition out | Caption (≤6 words) |
|---|---|---|---|---|---|---|
| 1.1 | 0.0–2.0 (2.0 s) | Cream #F7F5EE frame. Ink narwhal mark (about 420 px tall) dives in from lower-left along its tusk angle and settles left of centre; kicker "THE PROBLEM" (clay, letterspaced) fades in top-left. | `KIT/mark.svg` | Mark travels about 160 px along the 56° tusk vector, 1.2 s ease in-out, opacity 0→1 over the first 0.6 s. Kicker fades 0.8 s, 0.3 s delay. | Mark continues along the tusk vector off frame top-right (1.0 s); the three cards follow it in. | Three real attacks this year |
| 1.2 | 2.0–6.0 (4.0 s) | Card 1 of 3 (tint #EDE8D9 card on cream): "Hugging Face", "July 2026", big clay "136", "secret keys read". Cards 2 and 3 sit dimmed at 35 % to the right as empty tint cards. | Rebuild in motion graphics from slide text (`PITCH/build-v3.js`, slide "Three real attacks this year"); layout reference `DECK/render4/s-2.png` | Card rises 24 px + fades 0.9 s. Number counts 0→136 over 1.2 s ease in-out, serif tabular figures. | Card 1 dims to 35 % (0.8 s) as focus moves right. | 136 secret keys read |
| 1.3 | 6.0–10.0 (4.0 s) | Card 2: "French supermarkets", "October 2026", clay "50°C", "inside the fridges", body "Hackers took over store fridges at 350+ supermarkets." No mention of AI on this card. | Same rebuild; reference `DECK/render4/s-2.png` | Card brightens 35→100 % and rises 24 px, 0.9 s. "50°C" counts 4→50 over 1.2 s. "350+" fades in 0.4 s after. | Card 2 dims to 35 %. | Store fridges pushed to 50°C |
| 1.4 | 10.0–14.0 (4.0 s) | Card 3: "DoorDash", "October to November", clay "AI", "used by the attackers", "Names, emails, phone numbers and delivery addresses taken." | Same rebuild; reference `DECK/render4/s-2.png` | Card brightens and rises 24 px, 0.9 s. "AI" fades 0→100 % with 8 px upward drift, 1.0 s (no count). Then all three cards at 100 % hold 1.0 s. | — | Attackers used AI tools |
| 1.5 | 14.0–15.0 (1.0 s) | Narwhal dive across the three cards. | `KIT/mark.svg` (about 900 px tall) | Narwhal dive (rules B), 1.0 s. | Tusk wipe reveals Beat 2. | — |

Do not reuse the Hugging Face card body from the deck ("OpenAI's own test agents escaped…"): it is not needed for the hook and invites the OpenAI confusion. Keep the card to name, date, 136 and "secret keys read".

## Beat 2 — TWIST (15.0–28.0 s)

| # | Dur | On screen | Source asset | Motion / animation | Transition out | Caption (≤6 words) |
|---|---|---|---|---|---|---|
| 2.1 | 15.0–18.0 (3.0 s) | Kicker "THE TWIST"; serif headline "Hugging Face asked AI for help." | Rebuild from `PITCH/build-v3.js` slide "Hugging Face asked AI for help. It said no"; reference `DECK/render4/s-3.png` | Headline fades + rises 16 px, 1.0 s. | Headline moves up 120 px to title position (1.2 s) as 2.2 enters. | Hugging Face asked AI |
| 2.2 | 18.0–22.5 (4.5 s) | Two stacked tint rows: "Claude Opus — Anthropic" and "Fable — Anthropic", each with a clay circle-X and the label "REFUSED" in clay. | Rebuild; reference `DECK/render4/s-3.png` | Row 1 fades + rises 16 px (0.9 s); its clay X and "REFUSED" fade in 0.4 s later. Row 2 same, 0.6 s after row 1. No shake, no red flash. | Hold. | Two AI models refused |
| 2.3 | 22.5–25.5 (3.0 s) | A thin ink arrow draws right; ink card "GLM-5.2 — An open model from Z.ai, run on Hugging Face's own servers" with an olive #4A6138 check and "DID THE JOB" in olive. | Rebuild; reference `DECK/render4/s-3.png` | Arrow stroke draws 0.8 s ease in-out; card fades + slides 24 px from left, 1.0 s. | Rows and card fade to 20 % (0.8 s). | An open model did it |
| 2.4 | 25.5–28.0 (2.5 s) | Serif line centred: "Defenders need AI that will do the work." Optional small italic quote under it, credited "Hugging Face, July 2026" (from deck slide 3). | Rebuild | Line fades + rises 16 px, 1.0 s. | Narwhal dive (rules B) at 27.0 s; the mark dives "into" the Mac window of Beat 3. | Defenders need AI that works |

## Beat 3 — PRODUCT (28.0–65.0 s)

All shots are a screen recording of **Synthetiq Code** on Mac, placed as a window on a cream #F7F5EE background (window about 1600 px wide, 20 px corner radius, soft ink shadow at 12 % opacity). Punch-ins max 1.25x.

What the current build actually shows (read from `/Volumes/ZX20/Projects/.worktrees/ai-mac-desktop/apps/desktop/src/synthetiq/security-check/route.tsx`, identical in the build source `/Volumes/ZX20/sq-mac/b1/apps/desktop/src/synthetiq/security-check/route.tsx`): sidebar row "Security" (shield icon); page heading "Security"; a "Website" field (placeholder `example.com`); checkbox "I own this site or am authorised to test it."; button "Connect and run security check"; note "The check uses your selected Code model and your Synthetiq credits. Requests are read-only."; a "Connected sites" list with "Run check again" and "Remove". The button opens a new chat and sends a read-only check brief; the agent replies in that chat with a summary and findings by severity (High, Medium, Low, Info) and stays in the chat for follow-ups.

**Not in the current build**: controls for test limits, a spending cap, or a quick/deep choice. Shots 3.3 and 3.5 are therefore blocked until that UI exists. Do not mock them up as if they were the app. Options for the owner: (a) build and verify the UI, then record; (b) show them as a clearly designed explainer card (not a fake app window) and keep the VO in future tense or "you set"; (c) cut them and give the time to 3.6.

| # | Dur | On screen | Source asset | Motion / animation | Transition out | Caption (≤6 words) |
|---|---|---|---|---|---|---|
| 3.1 | 28.0–31.0 (3.0 s) | Synthetiq Code window; cursor clicks the "Security" row in the sidebar; the Security page opens with its heading and intro text. Narwall logo in the header if the branding task has shipped. | TO RECORD: steps R1–R3 below | Window settles from 24 px below + fades in, 1.2 s (the narwhal from 2.4 leads it in). Gentle 1.0→1.1x punch toward the sidebar row, 1.2 s. | Cut on the click. | Security, inside Synthetiq Code |
| 3.2 | 31.0–34.5 (3.5 s) | Type the site into "Website"; tick "I own this site or am authorised to test it." | TO RECORD: R4–R5 | Punch-in 1.15x on the form, 1.2 s ease in-out. Typing at natural speed (no fast-forward). Checkbox tick holds 0.5 s. | Soft 0.6 s cross-fade. | Connect a site you own |
| 3.3 | 34.5–38.5 (4.0 s) | Set how far the test may go and a spending cap. | **BLOCKED / TO RECORD** after the UI exists (R6). Fallback: explainer card with ink text on tint, labelled "Your limits" and "Spending cap", no invented amounts | If explainer card: card fades + rises 16 px, 1.0 s, over the dimmed window (window at 30 %). | 0.6 s cross-fade. | Set limits and a cap |
| 3.4 | 38.5–42.5 (4.0 s) | Click "Connect and run security check"; button reads "Starting…"; a new chat opens with the check brief sent; the agent starts reading-only requests (tool calls appearing). | TO RECORD: R7–R8 | Zoom out to 1.0x over 1.2 s as the chat opens. Small clay tag "Quick check · read-only" fades in top-left of the window, 0.8 s. | Speed-ramp of agent activity (shown honestly: on-screen "Sped up" label, sans 22 px). | Quick check: read-only |
| 3.5 | 42.5–48.0 (5.5 s) | Deep check: the agent plays the attacker inside the limits. | **BLOCKED / TO RECORD** (R9). Only from a real-mode run inside an owner-authorised spend window, and only if the build supports it. Fallback: in the same chat, the user asks for the deeper test the agent proposed, and the agent asks for confirmation first (the brief already tells it to describe riskier tests and ask). | Window stays still; one slow 1.0→1.08x drift over 5 s. Ink tag "Deep check · inside your limits". | 0.6 s cross-fade. | Deep check plays the attacker |
| 3.6 | 48.0–54.0 (6.0 s) | The report in chat: one-paragraph summary, then findings with severity, evidence and fix. | TO RECORD: R10 (real mode only; a demo-mode report is scripted and may be shown only labelled "Demo data") | Slow scroll through the report at about 120 px/s, ease in-out at both ends. Punch-in 1.2x on one finding's severity and fix, 1.2 s. | Cut. | Findings, evidence and fixes |
| 3.7 | 54.0–58.5 (4.5 s) | User types a follow-up in the same chat; the agent answers. | TO RECORD: R11 | Punch-in on the composer 1.15x while typing; ease back to 1.0x as the answer streams (1.2 s). | 0.6 s cross-fade. | Ask follow-up questions |
| 3.8 | 58.5–63.5 (5.0 s) | The user asks for a short fix summary and hands it to Claude or Fable to fix (in Synthetiq Code's model picker if Claude/Fable are offered there; otherwise copy the summary into a Claude/Fable session). | TO RECORD: R12 | Window slides 40 px left (1.2 s) as a small serif label "Hand it to Claude or Fable" fades in on the right. | Narwhal dive at 63.5 s. | Hand fixes to Claude or Fable |
| 3.9 | 63.5–65.0 (1.5 s) | Narwhal dive over the window. | `KIT/mark.svg` | Narwhal dive (rules B), 1.2 s + 0.3 s settle. | Reveals Beat 4. | — |

## Beat 4 — PROOF (65.0–80.0 s)

| # | Dur | On screen | Source asset | Motion / animation | Transition out | Caption (≤6 words) |
|---|---|---|---|---|---|---|
| 4.1 | 65.0–70.0 (5.0 s) | Kicker "DEMO"; headline "We tested Synthetiq first". Ink card with the Synthetiq "S" mark in ultramarine #1C1FAB, "Synthetiq", serif "250K+", "users worldwide", "12 apps", "on the App Store", and the five App Store icons in a row (Player, Books, AROKI, Music, Invoices). | `DECK/brand/synthetiq.svg`; icons `DECK/store/6757483803.png`, `6792601257.png`, `6796673925.png`, `6804279853.png`, `6755254632.png`; layout reference `DECK/render5/s-6.png` | Card fades + rises 24 px, 1.0 s. "250K+" counts up over 1.2 s. Icons fade in left to right, 150 ms stagger, 0.8 s each, 12 px rise. | Card shifts left 40 px (1.2 s) to make room. | We checked our own apps |
| 4.2 | 70.0–74.5 (4.5 s) | Tint card "What Narwall found" with three clay bracketed lines: **[ FINDING 1 — PLACEHOLDER ]**, **[ FINDING 2 — PLACEHOLDER ]**, **[ FINDING 3 — PLACEHOLDER ]**. | **PLACEHOLDER — no real run yet.** Fill only from a real-mode Narwall run on synthetiq.uk. Reference `DECK/render5/s-6.png` | Lines fade in, 200 ms stagger, 0.8 s each. | Hold. | [PLACEHOLDER: findings caption] |
| 4.3 | 74.5–79.0 (4.5 s) | Tint card "What we are fixing": **[ FIX 1 — PLACEHOLDER ]**, **[ FIX 2 — PLACEHOLDER ]**, **[ FIX 3 — PLACEHOLDER ]**; footnote "With our own tool, then checked again" only once a re-check has actually run. | **PLACEHOLDER** | Same as 4.2. A fix may turn its marker olive #4A6138 only when the re-check passed. | Hold 0.5 s. | [PLACEHOLDER: fixes caption] |
| 4.4 | 79.0–80.0 (1.0 s) | Narwhal dive. | `KIT/mark.svg` | Narwhal dive, 1.0 s. | Reveals Beat 5. | — |

User figure: the owner's number is 250K+ (used in `DECK/build4.js` and `DECK/render5`). The synthetiq.uk home page showed 101,864+ on 9 Dec 2026 (deck notes), and older renders `DECK/render4/s-6.png` and `s-7.png` say 100,000+: do not use those two renders. Confirm the 250K+ basis before release.

## Beat 5 — CLOSE (80.0–90.0 s)

| # | Dur | On screen | Source asset | Motion / animation | Transition out | Caption (≤6 words) |
|---|---|---|---|---|---|---|
| 5.1 | 80.0–84.0 (4.0 s) | Kicker "THE PLATFORM"; "Narwall is part of Synthetiq". Three tiles: Narwall (ink tile, reverse mark), Synthetiq Chat and Synthetiq Code (tint tiles with the ultramarine S). | `KIT/mark-reverse.svg`, `DECK/brand/synthetiq.svg`; reference `DECK/render5/s-9.png` | Tiles fade + rise 16 px, 150 ms stagger, 1.0 s. | Tiles fade out 0.8 s while the background crossfades cream→ink #302F2C (1.2 s). | Narwall is part of Synthetiq |
| 5.2 | 84.0–90.0 (6.0 s) | Ink background; large ghost narwhal bottom-left (cream at 10 % opacity, cropped by frame); `logo-reverse` top-left; serif headline in cream "Check your app before someone else does"; short clay rule; right side: QR on a cream card with "synthetiq.uk" beneath in cream (on ink) or ultramarine (if placed on the cream card). | `KIT/logo-reverse.svg`, `KIT/mark-reverse.svg`, `PITCH/qr-synthetiq-uk.png`; reference `DECK/render5/s-8.png` and `DECK/render4/s-9.png` | Ghost narwhal drifts 30 px along the tusk vector over the whole 6 s (linear-feel, but eased at both ends). Headline fades + rises 16 px, 1.2 s. QR card fades in at 85.0 s, 1.0 s, then is completely still from 86.0 s to 90.0 s (scannable). | Hold last frame; 0.8 s fade to ink at the very end only if the platform requires a tail. | synthetiq.uk |

---

## Animation rules

### A. Timing and easing
- Easing: ease in-out everywhere, `cubic-bezier(0.45, 0, 0.55, 1)` (sine in-out). No overshoot, bounce, elastic or spring.
- Moves 0.8–1.5 s (default 1.2 s). Fades 0.6–1.0 s (default 0.8 s). Stagger 120–200 ms.
- Travel: text and cards 12–24 px; panels up to 40 px; the narwhal is the only large mover.
- Number counts 1.2 s, ease in-out, tabular figures, land on the exact source number.
- Scale: punch-ins on screen recordings max 1.25x over ≥1.0 s. No scale on type.
- No glow, no neon, no gradients beyond the cream→ink background crossfade, no particle effects, no glitch. No generic "AI blue": ultramarine #1C1FAB appears only where Synthetiq is named (S mark, "synthetiq.uk", Synthetiq kicker).
- Colour roles: ink #302F2C text and dark surfaces; cream #F7F5EE background; tint #EDE8D9 cards; clay #B23A1F the single accent (kickers, big numbers, "REFUSED", rules, placeholders); olive #4A6138 only for positive (GLM "did the job", a verified fix).

### B. Narwhal transition ("narwhal dive")
- Artwork: `KIT/mark.svg` on cream scenes, `KIT/mark-reverse.svg` on ink scenes. Never rotate, flip, recolour or distort the mark; preserve tusk and flukes.
- Angle: the tusk runs from (188,100) to (230,38) in the SVG, i.e. 56° above horizontal, pointing up-right. The mark always travels tusk-first along that 56° vector: enters off-frame lower-left, exits off-frame upper-right.
- Size: about 900 px tall (on a 1080 frame) for a full transition; 400–450 px for an entrance.
- Duration: 1.0–1.2 s, ease in-out; the mark crosses frame centre at the midpoint.
- Wipe: a straight mask edge perpendicular to the travel direction (tilted −34°) is locked to the mark's tail flukes. Ahead of the edge: outgoing scene; behind it: incoming scene. Outgoing content drifts 24 px along the tusk vector and fades to 0 % over the same 1.2 s; incoming content starts 24 px behind and settles.
- Motion blur: off, or shutter angle ≤ 90°. No speed lines.
- Use it at every beat boundary (15.0, 28.0, 65.0, 80.0 s) and nowhere else, so it reads as the chapter marker.

### C. Type (1920x1080)
- Headings: serif, Cambria (deck font). H1 76 px, H2 52 px, card title 40 px, big numbers 180 px (clay), line height 1.15.
- Body: clean sans, Calibri to match the deck (fallback: Source Sans 3). Body 30 px, card body 26 px, minimum 22 px.
- Kickers: sans 22 px, all caps, letter-spacing 0.3 em, clay.
- Captions: sans 34 px, ink on a tint #EDE8D9 pill at 92 % opacity (cream on ink pill in Beat 5), max 6 words, one line, bottom-centre, baseline at y = 972. On screen ≥ 2.0 s.
- In-video "Sped up" / "Demo data" labels: sans 22 px, ink at 70 %, top-left of the window.

### D. Safe margins (1920x1080)
- Action safe: 96 px left/right, 54 px top/bottom (1728x972 area). Nothing important outside it.
- Title safe: 192 px left/right, 108 px top/bottom (1536x864). All text, captions and the QR code inside it.
- QR: at least 300x300 px on screen, on cream, quiet zone intact, completely still for ≥ 4 s.
- Footer brand line (optional, all content scenes): "NARWALL · by Synthetiq" sans 16 px letterspaced at top-right inside title safe, with the 32 px mark, as on the deck.

---

## To record checklist (screen capture for Beat 3)

### Launcher: `/Volumes/ZX20/sq-mac/run-security-demo.sh`
- `run-security-demo.sh demo` — starts (if port 8827 is free) the local test server `scripts/proof-server.mjs` from `/Volumes/ZX20/Projects/.worktrees/ai-mac-desktop/apps/desktop`, then opens `/Volumes/ZX20/sq-mac/b1/apps/desktop/release/mac-arm64/Synthetiq Code.app` with `SYNTHETIQ_PROOF_SERVER=http://127.0.0.1:8827` and user data in `/Volumes/ZX20/sq-mac/proof/demo-20261209`. Sign in with the demo account button. Checks are automated/scripted: **no AI model runs**. Everything captured this way is **demo account, scripted: usable as UI b-roll only, not as a real result** and must carry a "Demo data" label if a result is visible.
- `run-security-demo.sh real` — same app, user data in `/Volumes/ZX20/sq-mac/proof/real-20261209`, your own Synthetiq sign-in, the live service, the real AI agent, and **your credits are spent**. The previous paid test window is closed: only record in real mode after the owner authorises a new bounded spend window. Shots 3.5, 3.6 (as a real result) and Beat 4 need this.
- Both modes run with a clean environment (`env -i`) and their own user-data directory; they do not use the personal app profile. Do not open, copy or show the files inside those user-data folders (they hold session and token storage).

### Capture settings
- macOS display at a scaled resolution where the app window is 1600x900 points; record at 2x (3200x1800) and 60 fps so 1.25x punch-ins stay sharp in a 1920x1080 master. Window only (no desktop), or crop to the window.
- Light appearance (cream background in post matches better). Do Not Disturb on, Dock and other apps hidden, menu bar not in frame.
- Cursor: system default size or one step larger; no click circles, trails or highlight effects; move slowly and directly, pause 0.5 s before each click.
- Record each step as a separate take with 2 s of stillness at start and end.

### Steps
- R1. Launch with the chosen mode (do not run anything else against the personal profile).
- R2. Sign in (demo: demo account button; real: owner signs in, off camera, and pauses the recording while credentials are entered).
- R3. Click "Security" in the sidebar. Hold on the page heading 2 s.
- R4. Click "Website" and type the host. Real mode: `synthetiq.uk` (owner-controlled). Demo mode: the host the local proof server answers for. Type at a steady speed, no typos.
- R5. Tick "I own this site or am authorised to test it."
- R6. (Blocked) set test limits and a spending cap — only when the UI exists in a verified build.
- R7. Click "Connect and run security check"; capture "Starting…" and the new chat opening with the brief.
- R8. Let the agent run; record the whole run uncut (it is sped up in edit with a "Sped up" label).
- R9. (Blocked / real mode) deep check: type "Run the deeper test you suggested. Stay inside the limits I set and ask before anything risky." Record the agent asking for confirmation and proceeding only if the owner approves.
- R10. Scroll slowly through the full report: summary, each finding with severity, evidence and fix, and "what was not checked".
- R11. Follow-up: type "Which of these should I fix first, and why?" and record the answer.
- R12. Handoff: type "Write a short fix summary I can hand to Claude or Fable." Then either switch the Code model to Claude/Fable (only if the build offers it) and paste the summary, or open a Claude/Fable session and paste it there. Record the paste and the first line of the reply.

### Hide or blur before export
- Account email address, name and avatar (sidebar footer, account menu, settings).
- Credit/wallet balance and any payment details.
- Recent chat titles, project folder names and file paths in the sidebar that are unrelated to the check.
- Any token, key, cookie value or header value that the agent prints in evidence (blur the value, keep the header name).
- Internal hostnames or IPs other than the checked site, including `127.0.0.1:8827` in demo mode.
- macOS notifications and the menu bar clock.
- Any crash or error dialog (e.g. the JavaScript error in `/Volumes/ZX20/sq-mac/proof/shots/baseline-alert.png`): re-take instead of editing it out.
