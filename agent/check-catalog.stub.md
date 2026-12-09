# Approved check catalog — STUB v0.3 (Narwall)

Only IDs here may be selected. `Status` is authoritative: the agent gets `IMPLEMENTED` rows only;
`PLANNED` rows may be named as gaps but never as fired checks. `Grade` is the minimum evidence grade
that can carry a verdict. `Ceil` is the highest severity the check can reach — actual severity is set
from demonstrated impact and never above it.

At pilot the worker performs one root observation per host plus a control-slug probe. Rows marked
IMPLEMENTED are all satisfied by that one response; `COOK-01` can only be graded when the response
actually carries a `Set-Cookie`.

## Surface / exposure

| ID | Check | Status | Grade | Expected | Confirms when | Ceil |
|---|---|---|---|---|---|---|
| REACH-01 | Route real, not catch-all | IMPLEMENTED | G1 | Distinct status/body vs control slug | Differs from control on two probes | Note |
| REACH-03 | No dated backups, `.git`, `.env`, source maps | PLANNED | G1 | 404 or non-shell body | Real content served | High |
| REACH-05 | `/robots.txt`, `/sitemap.xml` leak nothing sensitive | PLANNED | G1 | No internal paths, no admin | Internal path listed and reachable | Note |
| DOCS-01 | API docs posture | PLANNED | G1 | `/openapi.json`, `/docs`, `/redoc` absent in prod | Present and enumerable | Low |
| DISC-02 | `/.well-known/security.txt` | PLANNED | G1 | Present with contact | Absent | Note |

## Transport / config

| ID | Check | Status | Grade | Expected | Confirms when | Ceil |
|---|---|---|---|---|---|---|
| TLS-01 | Valid chain, no hostname mismatch | IMPLEMENTED | G1 | Trusted chain | Hostname mismatch at connection | High |
| HDR-01 | HSTS on every in-scope host | IMPLEMENTED | G1 | `max-age>=15552000; includeSubDomains` | Absent on an HTTPS host | Low |
| HDR-04 | CSP present and non-trivial | IMPLEMENTED | G1 | No `unsafe-inline` + wildcard `script-src` | Absent, or wildcard + `unsafe-inline` | Low |
| HDR-07 | `nosniff`, `Referrer-Policy` | IMPLEMENTED | G1 | Both set | Either absent | Note |
| HDR-09 | `frame-ancestors` or `X-Frame-Options` | IMPLEMENTED | G1 | Present | Absent | Low |
| REDIR-02 | `http://` → `https://`, redirects off | PLANNED | G1 | 301/308 | 200 over plaintext | Medium |
| SRV-04 | Origin banner / default vhost by IP | PLANNED | G2 | No default vhost, no version banner | Default vhost answers a foreign `Host` | Low |

`REDIR-02` and `REACH-03` are cheap second-request implementations — confirm with the worker owner
before flipping either to IMPLEMENTED; both are first in line.

## Authn / authz

| ID | Check | Status | Grade | Expected | Confirms when | Ceil |
|---|---|---|---|---|---|---|
| AUTH-01 | Protected route rejects no-cred, bad token, `alg:none` | PLANNED | G2 | `401` on all three | Any returns not-401 | Critical* |
| AUTH-04 | Uniform failure body | PLANNED | G2 | Uniform | Wrong-password vs unknown-user differ | Medium |
| AUTHZ-07 | Cross-object read | PLANNED | G2 | `403`/`404` on foreign ID | Foreign object returned | Critical* |
| AUTHZ-11 | Role claim enforced server-side | PLANNED | G2 | Non-admin refused | Accepted | Critical* |
| LIMIT-02 | Credential check throttled on every route that has one | PLANNED | G2 | `429` before N on each | One route unthrottled | High |
| LIMIT-05 | Throttle keyed per identity, not shared IP | PLANNED | G2 | Second account unaffected | Second account blocked | Medium |

\* `Critical` is a **ceiling, not a default**. An unexpected status is a SUSPICION at Note until
reproduced, and reaches Critical only once the consequence is shown (whose data, which action).
`AUTH-01` returning `200` on `/admin` with the panel HTML is worth far less than the same `200`
returning another tenant's records.

## Session / cookies

| ID | Check | Status | Grade | Expected | Confirms when | Ceil |
|---|---|---|---|---|---|---|
| COOK-01 | `Secure`, `HttpOnly`, `SameSite` on session cookie | IMPLEMENTED (root only) | G1 | All three | Any missing on a cookie actually set | Medium |
| SESS-03 | Logout invalidates server-side | PLANNED | G2 | Old token rejected | Still valid | High |

`COOK-01` at pilot reads the root response only. No `Set-Cookie` on `/` ⇒ **UNTESTED**, not passed —
the session cookie usually appears on login. The foundation run on `synthetiq.uk` observed zero
`Set-Cookie` on `HEAD /`, so `COOK-01` is untested there.

## CORS / cache / data

| ID | Check | Status | Grade | Expected | Confirms when | Ceil |
|---|---|---|---|---|---|---|
| CORS-02 | Foreign origin refused, allowed reflected + `vary: Origin` | PLANNED | G1 | Refused / reflected with `vary` | Foreign reflected on a cookie host | High |
| CORS-05 | Credentialed preflight | PLANNED | G2 | Exact ACAO + `Allow-Credentials` | Wildcard with credentials | High |
| CACHE-02 | `Cache-Control` on **authenticated** responses | PLANNED | G2 | `no-store` or `private` | Cacheable authenticated body | Medium |
| DATA-04 | Token in URL: entropy, TTL, single-use, referrer policy | PLANNED | G2 | 128-bit+, short, single-use, `no-referrer` | Short/replayable behind leaking referrer | Medium |

## Dependency / deployment

| ID | Check | Status | Grade | Expected | Confirms when | Ceil |
|---|---|---|---|---|---|---|
| DEP-01 | No framework default docs in prod | PLANNED | G1 | Absent | Present | Note |
| DEP-03 | Config parity across in-scope hosts | PLANNED | G3 | One hardened profile | One host bare ⇒ deployment gap | Medium |

Severity mapping: Critical = another tenant's data or auth bypass · High = account or session
compromise · Medium = exposure needing a second condition · Low = hardening · Note = informational.
