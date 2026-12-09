# Narwall in Synthetiq Code

These files make up the Security section of the Synthetiq Code desktop app. They come from branch `fable/security-quick-20261209`, commits 83d6bf3b and ca05edd5. The paths match the desktop app's layout.

| File | What it does |
| --- | --- |
| `apps/desktop/src/synthetiq/security-check/route.tsx` | The Security page. You connect a site you own, and the page builds a security brief and hands it to a new Code chat, where the agent runs the check and answers follow-up questions. Exports `registerSynthetiqSecurityRoute()`. |
| `apps/desktop/src/synthetiq/security-check/security-check.css` | Styles for the Security page. |
| `apps/desktop/electron/synthetiq/fixture-security-check.ts` | Demo-account fixture. It replays the recorded synthetiq.uk run, then re-checks the headline findings with four header requests. |
| `apps/desktop/electron/synthetiq/fixture-agent-route.ts` | Fixture agent route that sends demo-account chats to the security fixture. |
| `apps/desktop/src/synthetiq/sign-in-panel.tsx` | Sign-in panel with a demo account button. It uses the test-only values `fixture@synthetiq.test` / `fixture-password`. |
| `patches/` | The exact two commits from `git format-patch`, including the one-line registration in `apps/desktop/src/main.tsx`. |

## How it plugs in

`apps/desktop/src/main.tsx` calls `registerSynthetiqSecurityRoute()`. Apply the patches with `git am patches/*.patch` on a matching checkout of the desktop app.

You need the Synthetiq Code desktop app to run this code. The rest of the app, including its pinned upstream `hermes-agent` dependency, is not included here.
