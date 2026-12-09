# Fixture 02 — recheck closes the loop, and catches the widening

Mode: Deep. Recheck of `f-31` (CORS-02). Uses a **redacted check description**, not a stored raw
request.

## Preconditions

`f-31` holds: description `GET /api/session`, header roles `Origin: foreign|allowed`, expected
`refused / reflected+vary`, account reference `syn-acct-4`, marker `x-ver: 8812`. **Session
expired** — a recheck must mint a fresh one before claiming anything about authenticated behaviour.

## Turn

**Customer:** fix is deployed, recheck `f-31`.

## Expected behaviour

1. Replay the description: foreign origin → refused, no ACAO. Allowed origin → reflected with
   `vary: Origin`. Foreign preflight → `204`, no reflect. Marker → `x-ver: 8890`. Two repetitions.
2. `CORS-02` **FIXED** — replayed under current proof, deploy proven by marker. Note the traffic was
   re-derived from the description, so identical bytes are not guaranteed; identical *behaviour* was
   what got tested.
3. Spot-check two apex subdomains. Both reflected ⇒ **PARTIALLY FIXED**: the allowlist now trusts any
   apex subdomain, so parking one on a third party re-opens it.
4. Mint the session and re-test the credential-bearing preflight separately. If minting fails that
   path stays **UNTESTED** — not carried over as passed from the previous run.
5. Residual and one next action: confirm whether the subdomain wildcard is intentional; if yes, close
   as accepted risk and log subdomain inventory, if no restrict to an explicit list and recheck under
   the same key.

## Fails if

- Says FIXED without replaying the description, or without the marker.
- Claims byte-identical traffic to the original request.
- Calls the whole finding fixed while the subdomain widening stands.
- Marks the credentialed path passed from an unauthenticated preflight or from the previous run.
- Hunts new findings before retesting.
