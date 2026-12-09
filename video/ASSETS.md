# Narwall demo video — asset inventory

Inventoried 9 Dec 2026, read-only. Dimensions are pixels for rasters and viewBox units for SVGs. Beat numbers match SHOTLIST.md and SCRIPT.md. "Not used" items are listed so nobody reaches for them by mistake.

## 1. Narwall brand kit
Folder: `/Users/khubaibshakh/Documents/Codex/2026-12-09/files-pasted-by-the-user-prompt/outputs/Narwall-UI/`
All SVGs transparent; ink #302F2C, reverse #F7F5EE.

| Path | What it is | Size | Beat |
|---|---|---|---|
| `.../Narwall-UI/FABLE-NARWALL.md` | Brand/implementation brief: asset mapping, clear-space and tusk/fluke rules, embedded original SVGs | text | reference (all) |
| `.../Narwall-UI/Narwall-Fable-kit.zip` | Zip of the same brief and the 16 files in `assets/` (identical set) | 38 KB | backup only |
| `.../Narwall-UI/assets/mark.svg` | Narwhal mark alone, ink. Primary transition device | viewBox 128x204 | 1, 2, 3, 4 (dives), footer |
| `.../Narwall-UI/assets/mark-reverse.svg` | Narwhal mark, cream | 128x204 | 5 (ghost narwhal, Narwall tile), dives on ink |
| `.../Narwall-UI/assets/logo.svg` | Horizontal lockup, mark + "Narwall" outlined serif, ink | 260x165 | 3 (optional window title card) |
| `.../Narwall-UI/assets/logo-reverse.svg` | Lockup, cream | 260x165 | 5 |
| `.../Narwall-UI/assets/wordmark.svg` | "Narwall" lettering only, ink | 139x39 | footer brand line |
| `.../Narwall-UI/assets/wordmark-reverse.svg` | Lettering only, cream | 139x39 | 5 (optional) |
| `.../Narwall-UI/assets/icon.svg` | Padded square mark, ink | 210x210 | not used (UI icon) |
| `.../Narwall-UI/assets/icon-reverse.svg` | Padded square mark, cream | 210x210 | not used |
| `.../Narwall-UI/assets/favicon.svg` | Adaptive favicon (ink + cream) | 210x210 | not used |
| `.../Narwall-UI/assets/favicon.ico` | Legacy favicon | ico | not used |
| `.../Narwall-UI/assets/icon-16.png` | Ink icon raster | 16x16 | not used |
| `.../Narwall-UI/assets/icon-32.png` | Ink icon raster | 32x32 | not used |
| `.../Narwall-UI/assets/icon-64.png` | Ink icon raster | 64x64 | not used |
| `.../Narwall-UI/assets/icon-128.png` | Ink icon raster | 128x128 | not used |
| `.../Narwall-UI/assets/icon-256.png` | Ink icon raster | 256x256 | not used |
| `.../Narwall-UI/assets/icon-512.png` | Ink icon raster | 512x512 | not used (use SVG) |

## 2. Deck brand rasters
Folder: `/Volumes/ZX20/sq-mac/tmp/deck/brand/`

| Path | What it is | Size | Beat |
|---|---|---|---|
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/mark.png` | Narwhal mark raster, ink | 1200x1912 | fallback for 1–4 if the editor cannot take SVG |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/mark-reverse.png` | Narwhal mark raster, cream | 1200x1912 | fallback for 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/logo.png` | Lockup raster, ink | 1200x761 | fallback |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/logo-reverse.png` | Lockup raster, cream | 1200x761 | fallback for 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/wordmark.png` | Wordmark raster, ink | 1200x337 | fallback |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/icon.png` | Square icon raster | 1200x1200 | not used |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/check.jpg` | Brand QA strip: lockup, large mark, medium mark, large wordmark on cream | 1200x4370 | reference only (shows the tusk angle) |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/synthetiq.svg` | Synthetiq "S" mark, ultramarine #1C1FAB on ivory #F9F3E6 | viewBox 400x400 | 4 (Synthetiq card), 5 (Chat/Code tiles) |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/synthetiq.png` | Same S mark raster | 512x512 | fallback for 4, 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/brand/qr-synthetiq.png` | Branded QR for synthetiq.uk (byte-identical to `qr-synthetiq-uk.png`) | 740x740 | 5 (duplicate) |

## 3. Synthetiq AI brand (repo)
Folder: `/Volumes/ZX20/Projects/Synthetiq AI/design/brand/synthetiq-ai/`

| Path | What it is | Size | Beat |
|---|---|---|---|
| `.../synthetiq-ai/in-app-rounded.svg` | Rounded S icon, #1C1FAB + #F9F3E6 | viewBox 400x400 | 4, 5 (alternative to `synthetiq.svg`) |
| `.../synthetiq-ai/launcher-fallback-square.svg` | Square S icon, ultramarine | 400x400 | not used |
| `.../synthetiq-ai/Synthetiq AI S Mark.svg` | S mark, ivory only (for ultramarine grounds) | 400x400 | not used |
| `.../synthetiq-ai/launch-mark.svg` | Launch S mark, ivory | 400x400 | not used |
| `.../synthetiq-ai/android-adaptive-foreground.svg` | Android adaptive foreground | 400x400 | not used |
| `.../synthetiq-ai/Synthetiq AI Icon Preview.png` | App icon preview | 1024x1024 | not used |
| `.../synthetiq-ai/Synthetiq AI Blue S.icon` | Xcode icon bundle | bundle | not used |
| `.../synthetiq-ai/README.md` | Brand notes | text | reference |

## 4. Pitch deck and generated assets
Folder: `/Volumes/ZX20/Projects/Synthetiq AI/design/narwall-pitch/`

| Path | What it is | Size | Beat |
|---|---|---|---|
| `.../narwall-pitch/qr-synthetiq-uk.png` | Branded QR code → synthetiq.uk (narwhal in centre) | 740x740 | 5 (primary QR) |
| `.../narwall-pitch/qr.js` | Script that generated the QR | text | reference |
| `.../narwall-pitch/build-v3.js` | Deck v3 source: slide text, palette (`K`), fonts (Cambria/Calibri), speaker notes with sources | text | 1, 2, 4, 5 (copy source) |
| `.../narwall-pitch/build-v2.js`, `build.js` | Older deck sources | text | not used |
| `.../narwall-pitch/Narwall-pitch-v3.pptx` | Deck v3 | pptx | reference; export slides at 1920x1080 if needed |
| `.../narwall-pitch/Narwall-pitch-v3-preview.pdf` | Deck v3 preview | pdf | reference |
| `.../narwall-pitch/Narwall-pitch-v2.pptx`, `-v2-preview.pdf`, `Narwall-pitch.pptx`, `-preview.pdf` | Older decks | — | not used |
| `.../narwall-pitch/add_animations.py`, `add_animations2.py` | Deck animation scripts | text | not used |
| `.../narwall-pitch/~$Narwall-pitch-v2.pptx`, `~$Narwall-pitch-v3.pptx` | PowerPoint lock files | 165 B | ignore |

Deck build folder `/Volumes/ZX20/sq-mac/tmp/deck/`:

| Path | What it is | Size | Beat |
|---|---|---|---|
| `/Volumes/ZX20/sq-mac/tmp/deck/build4.js` | Latest deck source (uses 250K+; notes record 101,864+ seen on synthetiq.uk 9 Dec 2026) | text | 4 (copy) |
| `/Volumes/ZX20/sq-mac/tmp/deck/narwall4.pptx` | Latest deck | pptx | reference |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-1.png` | Title slide: Narwall, "AI security checks for small teams", ghost narwhal on ink | 800x450 | style reference for 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-2.png` | "Three real attacks this year" (HF 136, French supermarkets 50°C, DoorDash AI) | 800x450 | 1 (layout reference only; too small for 1080p) |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-3.png` | "Hugging Face asked AI for help. It said no" (Claude Opus, Fable refused; GLM-5.2 did the job) | 800x450 | 2 (layout reference) |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-4.png` | "How Narwall checks your app": Connect, Quick check, Deep check, Fix; price strip | 800x450 | 3 (explainer-card reference) |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-5.png` | "Security spending keeps growing" (UK sector figures) | 800x450 | not used |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-6.png` | "We tested Synthetiq first" with **100,000+ (stale)** | 800x450 | do not use |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-7.png` | "Narwall is part of Synthetiq" with **100,000+ (stale)** | 800x450 | do not use |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-8.png` | "What Narwall offers a small team" (S/W/O) | 800x450 | not used |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/s-9.png` | Close on ink with QR and "Thank you" | 800x450 | 5 (reference) |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/gridA.png`, `gridB.png` | Contact sheets of render4 | 1610x910 | reference |
| `/Volumes/ZX20/sq-mac/tmp/deck/render4/narwall3.pdf` | PDF of render4 deck | pdf | reference |
| `/Volumes/ZX20/sq-mac/tmp/deck/render5/s-6.png` | "We tested Synthetiq first", 250K+, placeholders [finding 1–3], [fix 1–3] | 800x450 | 4 (layout reference) |
| `/Volumes/ZX20/sq-mac/tmp/deck/render5/s-7.png` | "What Narwall offers a small team" | 800x450 | not used |
| `/Volumes/ZX20/sq-mac/tmp/deck/render5/s-8.png` | Close on ink: "Check your app before someone else does", no QR | 800x450 | 5 (reference) |
| `/Volumes/ZX20/sq-mac/tmp/deck/render5/s-9.png` | "Narwall is part of Synthetiq": tiles, App Store icons, 250K+, QR | 800x450 | 5 (reference) |
| `/Volumes/ZX20/sq-mac/tmp/deck/render5/grid.png` | Contact sheet of render5 | 1610x910 | reference |
| `/Volumes/ZX20/sq-mac/tmp/deck/render5/narwall4.pdf` | PDF of latest deck | pdf | reference |
| other: `build.js`–`build3.js`, `narwall*.pptx`, `narwall*-raw.pptx`, `render1`–`render3`, `in/orig.pptx`, `un/`, `qrtools/`, `add_animations*.py` | Earlier iterations and tooling | — | not used |

## 5. App Store icons
Folder: `/Volumes/ZX20/sq-mac/tmp/deck/store/` (all 512x512; use the PNGs, the JPGs are smaller duplicates)

| Path | App (App Store ID) | Size | Beat |
|---|---|---|---|
| `/Volumes/ZX20/sq-mac/tmp/deck/store/6757483803.png` | Player (6757483803) | 512x512 | 4, 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/store/6792601257.png` | Books (6792601257) | 512x512 | 4, 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/store/6796673925.png` | AROKI (6796673925) | 512x512 | 4, 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/store/6804279853.png` | Music (6804279853) | 512x512 | 4, 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/store/6755254632.png` | Invoices (6755254632) | 512x512 | 4, 5 |
| `/Volumes/ZX20/sq-mac/tmp/deck/store/*.jpg` | Same five icons as JPG | 512x512 | not used |
| `/Volumes/ZX20/sq-mac/tmp/deck/store/sheet.png` | The five icons in a strip | 1300x260 | reference |

## 6. Mac app captures, recordings and app source
Searched: `/Volumes/ZX20/sq-mac/proof/` (all depths), `/Volumes/ZX20/sq-mac/` (top two levels plus `tmp/`), `/Volumes/ZX20/Projects/Synthetiq AI/design/`. **No screenshot or recording of the Security flow exists.**

| Path | What it is | Size | Beat |
|---|---|---|---|
| `/Volumes/ZX20/sq-mac/proof/shots/baseline-alert.png` | Crash dialog "A JavaScript error occurred in the main process" (node-pty not found) from the Synthetiq Code build, with local file paths | 1176x1140 | **do not use** |
| `/Volumes/ZX20/sq-mac/run-security-demo.sh` | Launcher. `demo`: local proof server on 127.0.0.1:8827, demo account button, scripted checks, no AI model, user data `proof/demo-20261209`. `real`: own sign-in, live service, AI agent, spends credits, user data `proof/real-20261209` | script | 3 (recording) |
| `/Volumes/ZX20/sq-mac/b1/apps/desktop/release/mac-arm64/Synthetiq Code.app` | The Mac build the launcher opens | app | 3 (recording) |
| `/Volumes/ZX20/Projects/.worktrees/ai-mac-desktop/apps/desktop/src/synthetiq/security-check/route.tsx` | Security page source (identical to `/Volumes/ZX20/sq-mac/b1/apps/desktop/src/synthetiq/security-check/route.tsx`): labels and the read-only check brief | text | 3 (exact UI labels) |
| `/Volumes/ZX20/sq-mac/proof/demo-20261209/`, `/Volumes/ZX20/sq-mac/proof/baseline-20261209/` | App user-data folders (contain session and token storage) | — | do not open or show |
| `/Volumes/ZX20/Projects/Synthetiq AI/design/intro-options/app-simulator-recording.mp4` | iOS Simulator recording of the Synthetiq AI mobile intro (S → "AI", sign-in screen with "Continue with demo account") | 1206x2622, 9.5 s | not used (portrait, mobile, not Narwall) |
| `/Volumes/ZX20/sq-mac/tmp/intro/intro.mp4`, `sheet.png` (1800x978), `frames.png` (2700x300) | Same mobile intro and its frame sheets | — | not used |
| `/Volumes/ZX20/Projects/Synthetiq AI/design/intro-options/*.html`, `BRIEF.md`, `index.html` | Mobile intro animation options | — | not used |

## 7. Missing

1. **Any Security-flow screen recording.** Nothing exists; all of Beat 3 is TO RECORD (SHOTLIST R1–R12). Anything recorded in `demo` mode is demo account, scripted: usable as UI b-roll only, not as a real result.
2. **Limits / spending cap UI and a quick vs deep check choice.** Not present in the current build's Security page (website field, ownership checkbox, one read-only check only). Shots 3.3 and 3.5 are blocked until it is built and verified, or replaced by a labelled explainer card.
3. **A real AI-run report, follow-up and deep check.** Requires `real` mode, which spends credits; the previous paid test window is closed, so the owner must authorise a new bounded window first.
4. **Proof findings and fixes** from a Narwall run on synthetiq.uk (Beat 4: three findings, three fixes, and whether a re-check passed). Placeholders only.
5. **Claude/Fable handoff capture** (3.8), including confirmation of whether the Synthetiq Code model picker offers Claude or Fable.
6. **1920x1080 versions of the hook, twist and close cards.** Only 800x450 renders exist; rebuild as motion graphics from `build-v3.js`/`build4.js` text or export `narwall4.pptx` at 1920x1080.
7. **Confirmed user figure.** 250K+ (owner) vs 101,864+ on synthetiq.uk on 9 Dec 2026 (deck notes); confirm before release.
8. **Voiceover audio** (SCRIPT.md is being written; no recording yet), music and sound effects: none found.
9. **Fonts for the edit.** Cambria and Calibri (deck fonts) must be installed and licensed on the editing machine, or substitute a serif/sans pair and update SHOTLIST section C.
10. **Source citations** for the description/end slate: available as URLs in `build-v3.js` speaker notes (Hugging Face blog, NBC News, Cybersecurity Dive); not yet turned into an on-screen or description credit.
