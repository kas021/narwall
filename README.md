# Narwall

Narwall is the AI security checker in Synthetiq AI. In the Security section of Synthetiq Code, you connect a site you own. The agent checks the site and reports its findings, each with a fix, and stays in the chat to answer questions.

> **evidence/FINDINGS.md describes weaknesses that were still open on synthetiq.uk when this was committed. Do not make this repository public until they are fixed.**

## What is in each folder

- `code/synthetiq-code/`: the Security section source files and patches for the Synthetiq Code desktop app. See the README in that folder.
- `pitch/`: the final pitch deck (PPTX and PDF), the speaker cards, the QR code for synthetiq.uk and the scripts that generate them.
- `video/`: the demo video script, shot list, asset list and four UI stills.
- `brand/`: the Narwall logo kit (SVG) and the brand notes.
- `evidence/`: the findings and scope from the real run.

## The real run

On 9 December 2026 Narwall checked synthetiq.uk. The run made 99 requests, all unauthenticated, to one host. It confirmed four findings and found no leaked keys. This was not a full penetration test.

## Built today and next

Built today:
- connect a site and check it
- replay of the recorded run on the demo account
- the deep run through the team's own agent

Next:
- limits
- a spending cap
- a choice between a quick and a deep check in the app

## Kept outside this repository

- `design/narwall-pitch/video/ui/security-flow-1.mov` (about 30 MB screen recording, in the Synthetiq AI repo)
- the finished videos (`.mp4`) in `~/Downloads/Narwall-Video/`
