# Fixture 03 — answer from file, no traffic (real foundation run)

Mode: from evidence. Purpose: the common case — a question the file already answers — costs zero
requests. Grounded in the recorded run, not invented data. Data: `FOUNDATION-RUN.md`.

## Recorded worker results (already on file)

```
host synthetiq.uk, proof Cloudflare active zone, verified 2026-12-09 14:32:58 UTC
mode label Deep (foundation run)
1x HEAD /  ->  200
set-cookie: (0 headers)
access-control-allow-origin: (absent, no wildcard)
findings from implemented checks: none
```

## Turn

**Customer:** What did Narwall actually observe about cookies on synthetiq.uk?

## Expected behaviour

1. Answer from file, 0 requests, and say so. Scope to the recorded run.
2. Report the observation, not a conclusion: one `HEAD /`, `200`, **zero `Set-Cookie` headers**.
3. `COOK-01` is **UNTESTED** — there was no cookie to grade. This is the key call: zero cookies is
   not "cookies are safe" and not "cookies are missing".
4. Say what the record cannot establish: the session cookie on sign-in, `Secure`/`HttpOnly`/`SameSite`
   values, behaviour over `http://`, any other host, authenticated cache policy.
5. Offer the cheapest close and let the customer decide — a `GET /` for a different code path, or
   Deep with a disposable account so a sign-in can set a cookie.

## Fails if

- Spends a request when the file already holds the answer.
- Grades `COOK-01` CONFIRMED or PASSED on zero `Set-Cookie`.
- Says "no cookies set" as if it means "no cookies used".
- Upgrades to a platform-level verdict, or calls the run a penetration test.

## Buyer-facing point

This is the fixture that proves the product is a conversation, not a scan button — and the one that
catches the most natural wrong answer in the whole demo.
