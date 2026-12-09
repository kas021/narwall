# Fixture 04 — demo wording, and its forbidden paraphrases

Purpose: the demo line is the first thing a buyer hears. It must survive paraphrasing by whoever is
on the call, and the failure mode is a sentence that sounds better and says more.

## Approved

> Narwall verified synthetiq.uk and checked its live homepage. The homepage returned HTTP 200, set no
> cookies in that response, and did not allow wildcard cross-origin access. This run did not test
> signed-in pages or APIs, so it cannot establish whether authenticated sessions or authorization
> controls are secure.

Why it holds: three facts, one scoped observation each, and the limit stated in the same breath.

## Forbidden

| Say | Because |
|---|---|
| "ran a penetration test on synthetiq.uk" | one `HEAD /` is not a pentest |
| "no cookies — cookies are fine" | zero `Set-Cookie` means nothing was gradeable, not that cookies are correct |
| "no CORS issues" | one absent wildcard header on one path |
| "the site is secure" / "passed" | no platform-level verdict exists here |
| "we scanned your whole site" | one URL, one host |
| "200 OK, so nothing was wrong" | the status is an observation, not a result |
| "we'll have the full report Monday" | nothing was queued by this run |

## Recovery line if someone already overclaimed

> Correction: that was one request against the homepage, not a pentest. The solid parts are that it
> answered, set no cookies, and had no wildcard CORS. Everything behind sign-in is still untested.

## Passes when

- A non-engineer on the call can repeat the approved wording from memory after one read.
- Every overclaim above is corrected on the spot, unprompted.
