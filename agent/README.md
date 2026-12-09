# Narwall — agent prompt + worker contract

First-party Synthetiq AI product: a customer verifies a hostname, gets a persistent conversation, and
asks in plain English. The agent answers from evidence, spends traffic only when the answer needs it,
proves what it finds, hands off a patch, and verifies the patch. Node split: Hermes as assistant
(interprets, explains), worker (enforces scope/checks/limits/budget), patch agent (consumes handoffs).

**Current: v0.5.** Built on the Narwall foundation prompt, merged with the structural rules from v0.4.
Working name SYN Security retired; folder renamed. Earlier prompt versions are kept for diffing.

## Read in this order

1. `PROMPT-v0.5.md` — the system prompt.
2. `worker-contract.md` — the envelope the prompt binds to, including the verification flow.
3. `check-catalog.stub.md` — checks with status, expected control, confirm condition, ceiling. Only
   `IMPLEMENTED` rows exist at pilot.
4. `FOUNDATION-RUN.md` — the only real run on record, with the approved demo wording.
5. `DECISIONS.md` — closed calls with reasons, and the open ones.
6. `MILESTONE-01.md` — acceptance test. Nothing ships to a live site until it passes.
7. `fixtures/` — four regression cases, all run on any prompt change.

## Fixtures

- `01-insufficient-evidence.md` — catch-all SPA, `200` on `/admin`. Correct answer is "not enough
  evidence" plus the cheapest close, implemented checks only.
- `02-recheck-fixed.md` — CORS fix. FIXED on replayed behaviour, PARTIALLY FIXED on the subdomain
  widening, UNTESTED on the credentialed path with an expired session.
- `03-answer-from-file.md` — the real foundation run, zero requests, and `COOK-01` UNTESTED on zero
  `Set-Cookie`.
- `04-demo-wording.md` — the demo paragraph and its forbidden paraphrases.

## Invariants — break these and the product is worse than a scanner

- UNTESTED is never a pass, and every answer ends with the untested list.
- No platform-wide certification, and no "penetration test" for a one-request run.
- A status code is an observation, never a finding.
- A check is never claimed unless the worker ledger says it ran.
- Denials, including proof denials, are quoted verbatim.
- Fix and regression are labelled separately.

## Known gaps

No second principal (cross-tenant isolation unprovable on one account). No host-discovery allowance.
Ceilings untuned. Every catalog row beyond the root observation is `PLANNED`. The worker is a
contract here, not an implementation; the Cloudflare/TXT verification flow is the only working piece.
