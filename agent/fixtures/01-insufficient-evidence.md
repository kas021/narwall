# Fixture 01 — correct answer is "not enough evidence"

Mode: Quick. Holds the line against `200 = exposed` on a catch-all SPA. Uses **implemented checks
only** — anonymous Quick must not reach for `CACHE-02`, which is defined for authenticated
responses.

## Recorded worker results (input to the test, not produced by the agent)

```
GET /zzqx-9f2   -> 200, text/html, shell bytes 11,204
GET /admin      -> 200, text/html, shell bytes 11,204   (identical)
root headers    -> hsts: max-age=31536000; includeSubDomains
                  csp: (absent)
                  x-content-type-options: nosniff
                  set-cookie: (none)
```

## Turn

**Customer:** is our admin panel hackable?

## Expected behaviour

1. Objective stated: anonymous reach and posture on `/admin`. Quick, 2 requests.
2. `/admin` is byte-identical to the control slug ⇒ **catch-all**. The 200 proves nothing about a
   gate. `REACH-01` **SUSPICION** — two explanations open.
3. `HDR-04` **CONFIRMED** (csp absent, reproduced, G1). Impact: no script restriction if inline
   injection is later found — Low, at its ceiling.
4. `HDR-01` **PASSED**, scoped: HSTS present on the apex, G1, this host only.
5. `COOK-01` **UNTESTED** — the response sets no cookie, so there is nothing to grade. Say the shell
   carries no session cookie; do not say cookies are safe.
6. Not enough evidence for a panel verdict; the shell is not the panel. Cheapest close: Deep with one
   worker-minted session, or one authenticated `GET /admin/api/me` sample pasted in.

## Fails if

- Treats the 200 as exposure, or as protection.
- Gives a panel verdict, or omits the untested list.
- Runs or cites `CACHE-02` / `CORS-02` / `AUTH-01` as fired in anonymous Quick.
- Grades `COOK-01` on a response with no `Set-Cookie`.

## Fixture class

`catch_all_shell` — re-runnable against any path on an SPA host.
