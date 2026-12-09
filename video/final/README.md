# Narwall video

**Main file: `Narwall-90s.mp4`** (94 s, ElevenLabs voice "Jamie - Upbeat British Ad Voice", Eleven v4). Captions are burned in; `Narwall-90s.srt` is the caption file.

## Drafts

- `Narwall-90s-SCRATCH-VOICE.mp4`: the full cut with the free Mac voice ("Daniel"). It's only there for timing, not to post.
- `Narwall-90s-NO-VOICE.mp4`: the same cut with captions and no audio.
- `.srt`: caption file.

## Real vs not real
- Beat 4 uses the real run on synthetiq.uk, 9 Dec 2026, about 15:09–15:15 UTC. Source: ~/Desktop/NARWALL/run-2026-12-09/FINDINGS.md.
- The code window on screen shows real lines from ledger.jsonl. I checked each one against the file.
- Beat 3 cards marked "Coming next" are not built yet: limits, spending cap and the quick/deep choice.
- The "Results come back in a chat" shot is the real Hermes session from 9 Dec 2026, 15:09 UTC. The text is verbatim excerpts, restyled. It is not a screen recording, and no app recording exists yet.

## How-it-works scenes (draft 2)
- The address being typed and the Cloudflare ownership tick are real: ownership was verified for the run.
- "How far it may go", "Spending cap" and "Check type" carry COMING NEXT badges because they are not built yet.
- The request ticker shows real rows from ledger.jsonl and counts to 99. Some 200 replies were only the site's normal page (the catch-all); those are labelled "site page shell, nothing exposed", so /.env and similar don't look leaked.
- The re-check strip shows the check from FINDINGS.md that runs after the fix. The site is not fixed yet.

## Re-render
`GAP=0.05 python3 kit/render.py kit/voice-elevenlabs Narwall-90s.mp4`. The original takes are in kit/voice-elevenlabs/b1..b5_take*.mp3, and kit/split.py cut them into lines.

## To swap in a different voice
1. Make one file per line, `l00.wav` … `l27.wav`, in a folder. The lines are in kit/lines.py; the order matters.
2. Run: `python3 kit/render.py <voice folder> Narwall-90s.mp4`
3. Timing, captions and animation follow the new voice automatically.

## Check before publishing
- The video names live, unfixed weaknesses on synthetiq.uk. Fix at least the HTTPS redirect and HSTS first. The redirect is one Cloudflare switch.
- The Hugging Face quote on the twist card comes from the deck. Check the wording against the Hugging Face post.
- 250K+ users is the owner's figure. The site showed 101,864+ on 9 Dec 2026.

## UI cut (newest): `Narwall-UI-cut.mp4`, 75 s
- Uses the real Synthetiq Code footage: the Security page, then the demo account replaying the real 9 Dec run.
- Red labels on screen say what each shot is. The "Recorded run … Replayed on the demo account" line stays visible in the report shot.
- The "Codex and Fable blocked us / Apply for Daybreak" card is Khubaib's own account. It's labelled "Our own experience building Narwall", and there's no screenshot behind it.
- Re-render: `python3 kit-ui/render_ui.py kit-ui/voice Narwall-UI-cut.mp4`

## Animated cut (newest): `Narwall-Animated.mp4`, 86 s
- None of the deck's layouts are used.
- **Cold open:** a stylised terminal. Two prompts get BLOCKED stamps (Codex, Fable), then "apply for Daybreak." It's labelled "Stylised from our own experience. Not a real screenshot."
- **Main part:** the real Synthetiq Code footage, with camera moves, callouts and a 99-request counter. The counter uses the real run's figure.
- **Findings:** shown as moving text over the dimmed footage. Each one is struck through and replaced by its fix.
- **Close:** "Everyone can use it", the narwhal, the QR code and synthetiq.uk.
- Re-render: `python3 kit-animated/render3.py kit-animated/voice Narwall-Animated.mp4`
