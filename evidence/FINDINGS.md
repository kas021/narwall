# FINDINGS — synthetiq.uk, Deep pass, 2026-12-09

Run: Deep, unauthenticated. 96 paced requests + 3 out-of-band curls. No 429, no 5xx. Host is
Cloudflare-fronted (`172.67.155.48`, `104.21.88.251`), so origin attribution by IP was not possible
and every observation is G1 edge behaviour, not origin behaviour.

Labels: CONFIRMED requires the check ran, reproduced, expected-vs-observed recorded.
Severity is under the catalog ceiling and needs demonstrated impact.

---

## nw-01 — HTTP is served, not redirected — **CONFIRMED**, Medium

`http://synthetiq.uk/` answers `200` with the real page. No `3xx`, no `Location`. Reproduced 3×
across two clients (two probe requests, one `curl -I`).

| | |
|---|---|
| Expected | `301`/`308` to `https://` |
| Observed | `200 OK`, full body over plaintext (3,474 bytes) |
| Grade | G1 |
| Ceiling | Medium |

**Impact.** Every first visit and every hand-typed URL travels readable and modifiable. With no HSTS
(nw-02) there is no mechanism that would upgrade it later, so an on-path attacker can serve a
modified sign-in page and the browser never knows.

**Fix.** Cloudflare → SSL/TLS → Edge Certificates → *Always Use HTTPS* on. One toggle, no app change.

**Verify.** `curl -sI http://synthetiq.uk/ | head -1` must show `301` or `308` with `Location: https://…`.

**Not covered.** Whether a `308` preserves method and body on POST — retest `/account` submission
after the change.

---

## nw-02 — No HSTS — **CONFIRMED**, Low (Medium as the pair with nw-01)

`Strict-Transport-Security` absent on `/`, reproduced 3×.

| | |
|---|---|
| Expected | `max-age>=15552000; includeSubDomains` |
| Observed | header absent |
| Grade | G1 |

**Impact.** Alone, low: browsers still default to HTTPS for typed hostnames in most cases. Paired with
nw-01 it is the part that makes the downgrade sticky — nothing tells the browser to remember HTTPS.

**Fix.** `add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;` on the
marketing virtual host. Add `preload` only after `www` and every subdomain are HTTPS-only.

**Verify.** `curl -sI https://synthetiq.uk/ | grep -i strict-transport`.

---

## nw-03 — No CSP on the marketing profile, including `/account` — **CONFIRMED**, Low

`Content-Security-Policy` absent on `/`, `/account`, `/products`, `/values`, `/studio/`, `/redact`,
`/music` (7 routes; `/` and `/account` reproduced). `/account` is the sign-in route.

| | |
|---|---|
| Expected | a non-trivial CSP, or at minimum `object-src`/`base-uri` lockdown |
| Observed | no CSP header at all |
| Grade | G1 |

**Impact.** Nothing constrains script origin on the page that carries the Google/Apple sign-in flow.
One injected script tag runs; there is no second line of defence behind the bundle. Ceiling is Low
because exploitation still needs an injection point — that was not demonstrated here.

**Fix.** Copy the profile already proven on `/chat/`: `default-src 'self'; script-src 'self';
object-src 'none'; base-uri 'none'; frame-ancestors 'none'`, with `connect-src` limited to the
sign-in and API origins the page actually calls, then widen route by route.

**Verify.** `curl -sI https://synthetiq.uk/account | grep -i content-security-policy`, and load
`/account` with the console open — a sign-in must still complete.

---

## nw-04 — Two security profiles on one hostname — **CONFIRMED**, Medium

The same site serves two different postures:

| Route | CSP | Referrer-Policy | Cache-Control |
|---|---|---|---|
| `/chat/`, `/ai/` | present, strong (`object-src 'none'`, `frame-ancestors 'none'`) | `no-referrer` | `no-store` |
| `/`, `/account`, `/products`, `/values`, `/studio/`, `/redact`, `/music` | none | `strict-origin-when-cross-origin` | none |

Both carry `x-frame-options: DENY`, `nosniff`, `permissions-policy`. Neither carries HSTS.

**Impact.** This is the shape of the whole result: the capability exists and is deployed on two routes,
and the rest of the host never received it. It is a deployment gap, not missing knowledge — which
means the fix is copying a known-good config, not scoping new work.

**Fix.** Move the hardened header set into the shared edge rule for the host, then delete the
per-route duplicates so drift cannot reopen it.

**Verify.** Same header set on all seven bare routes; diff the two routes' response headers — they
should be identical apart from route-specific `connect-src`.

**Caveat.** Grade is G1 (header observation), not the G3 the catalog prefers for parity — no
repository or edge config was supplied.

---

## nw-05 — No `security.txt` — **CONFIRMED**, Note

`/.well-known/security.txt` returns `200`, `text/html`, byte-identical to the SPA shell — the catch-all
answering, not a file. No contact route for a researcher who finds something.

**Fix.** Static `security.txt` with `Contact:`, `Expires:` (≤1 year), `Policy:`. Confirm the edge rule
takes precedence over the SPA fallback for `/.well-known/`.

**Verify.** `curl -s https://synthetiq.uk/.well-known/security.txt | head -3` must show `Contact:` and
`Content-Type: text/plain`.

---

## nw-06 — `nginx/1.22.1` banner in error bodies — **CONFIRMED**, Note

`/ai/v1/*` returns a real nginx 404 (1,669 bytes) whose body ends `nginx/1.22.1`, while `Server:`
says `cloudflare`. The version is disclosed even though the header does not carry it.

**Fix.** `server_tokens off;` on the origin, or leave it — 1.22.1 is current-patched and only worth
hiding for tidiness.

---

## nw-07 — No CORS configuration on the apex — **CONFIRMED**, Note

No `Access-Control-Allow-Origin` for a foreign origin, none for the site's own origin, `OPTIONS` →
`405` with no `Allow`. So cross-origin reads from another site are impossible today.

Not a hole — the site is same-origin. It matters for the next step: an `/ai/v1` fetch from a
different host will need an explicit allowlist with `vary: Origin`, and the current config has
nothing to build on.

---

# Held up

- Framing denied on every route (`x-frame-options: DENY`, and `frame-ancestors 'none'` where CSP exists).
- `nosniff` on every route, `permissions-policy` closing camera/mic/geo/payment.
- `/assets/` returns `403` — directory listing denied.
- Zero inline API keys or secrets in either shipped bundle (`mk.js` 1.2 MB, `chat.js` 507 KB).
- No `sourceMappingURL` in either bundle — no source maps exposed to reconstruct from.
- `/chat/` and `/ai/` CSP are genuinely well built, including `base-uri 'none'` — the model to copy.

# Untested

- **Every authenticated surface.** No session, so no cookie flags on a real session, no cache policy on
  authenticated bodies, no `AUTH-01`, `AUTHZ-07`, `AUTHZ-11`, `SESS-03`, `LIMIT-02/05`.
- **`/account` cookie behaviour** — the shell sets no `Set-Cookie`; sign-in happens client-side against
  another origin.
- **The API itself.** The CSP names `ai-api.synthetiq.uk`; `/ai/v1/*` on this host 404s through nginx,
  so the router lives elsewhere and was out of scope. Paths recovered from `chat.js`:
  `/ai/v1/{session,models,turns,conversations,wallet,allowance,checkouts,templates,personas/draft,consents,desktop/releases}`,
  `/ai-auth/v1/synthetiq/desktop/`.
- **`www.synthetiq.uk`** — referenced 8× by the bundles, never probed, unverified.
- Repository, staging, origin-behind-Cloudflare behaviour.
