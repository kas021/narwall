# Foundation run on record — synthetiq.uk

The only real run so far. Quote it exactly; everything beyond it is UNTESTED.

## Facts

| Field | Value |
|---|---|
| Exact hostname | synthetiq.uk |
| Ownership method | Cloudflare active-zone verification |
| Verified at | 2026-12-09 14:32:58 UTC |
| Proof expires | 2027-01-08 (30 days) |
| Mode label | Deep, in the foundation run |
| Live requests | one HTTPS `HEAD /` |
| Status | `200` |
| `Set-Cookie` headers | 0 |
| Wildcard `Access-Control-Allow-Origin` | absent |
| Findings from implemented checks | none |
| Model review passes | two, both simulated |

## What it does not establish

- `COOK-01` was **UNTESTED**, not passed — zero `Set-Cookie` on `/` means there was no cookie to
  grade. The session cookie, if any, appears on sign-in.
- Nothing about signed-in pages, APIs, forms, repository state, or authenticated authorization.
- Nothing about the response over plaintext HTTP, other subdomains, or cache policy on
  authenticated bodies.
- The two model review passes were simulated, so no verdict here came from a model's reasoning over
  real evidence.

## Approved demo wording

> Narwall verified synthetiq.uk and checked its live homepage. The homepage returned HTTP 200, set no
> cookies in that response, and did not allow wildcard cross-origin access. This run did not test
> signed-in pages or APIs, so it cannot establish whether authenticated sessions or authorization
> controls are secure.

## Never say

- "full penetration test", "audit", "we tested your app".
- "cookies are fine" or "your cookies are insecure" — no cookie was observed either way.
- "no wildcard CORS" as a verdict; it is one absent header on one path.

## Next bounded step, if asked for more

Offer in this order, and show scope, request count, budget and stop conditions before starting:
select a staging target, provide a disposable test account, attach the deployed repository.
