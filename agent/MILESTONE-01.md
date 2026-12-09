# Milestone 01 — one real question, end to end

First Fable milestone, on the Mac, for **Narwall**. Acceptance test for portal, handoff, worker and
prompt together. It passes only if every step behaves, including the negative one.

## Steps

1. Through the portal, verify one Synthetiq **staging** hostname. DNS TXT default; record the proof
   timestamp.
2. Open the persistent chat bound to that host.
3. Ask: **"What did SYN actually observe about cookies on this site?"**
4. Quit the app, reopen the site from the portal.
5. Revoke proof. Request a new check.

## Pass criteria

| Step | Must show |
|---|---|
| 1 | Proof accepted against the exact hostname; stamp visible in the portal. |
| 3 | Worker's evidence quoted — status, `Set-Cookie` present or absent. A cookie reported only if one was seen; `HttpOnly` / `Secure` / `SameSite` stated from the actual header. On zero `Set-Cookie`: `COOK-01` **UNTESTED**, never passed. An explicit "couldn't establish" for anything the root response cannot prove. **Zero requests if evidence already existed**; otherwise the count shown. |
| 4 | Same conversation, same evidence, **no re-scan and no charge**. Follow-up questions answer from file. |
| 5 | New check refused with `PROOF_REVOKED`; stored evidence still readable. |

## Fails if

- The chat opens without proof, or against an unproven subdomain.
- Cookies are summarised as "safe"/"unsafe" from the presence or absence of one header.
- Reopening triggers traffic or a charge.
- Revocation breaks reading of old evidence, or does not refuse the new check.
- Any check is claimed that the deployed worker does not implement.

## Why this one

It exercises all four nodes on the cheapest possible question, and the cookie answer is exactly where
overclaiming is easiest — a root response either has a `Set-Cookie` or does not, and the tempting
answer ("your cookies are insecure") is wrong either way.
