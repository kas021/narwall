# Worker contract — Narwall v0.5

The worker is the only component that touches the network. It enforces; the agent selects and
explains. Every value is injected through a `{{SLOT}}` so the agent never holds a limit it could
misreport.

## Verification (already built — integrate, do not rebuild)

In the SYN foundation today: exact-host DNS TXT, `/.well-known` file, scoped Cloudflare
verification. **DNS TXT is the default; the file is the fallback.** Proof is per hostname — a
claimed subdomain needs its own proof and a wildcard claim does not inherit.

- Proof expires after **30 days**; the worker re-checks it before every assessment, so an expired
  proof refuses new checks instead of silently running.
- Revocation refuses new checks immediately and leaves stored evidence intact.
- Verification is against the exact name, not the registrable domain.

This section exists so `VERIFIED_DATE` and `IN_SCOPE_HOSTS` bind to something real.

## Injected slots

| Slot | Type | Rule |
|---|---|---|
| `SITE_ORIGIN` | url | Verified apex, fixed for the conversation lifetime. |
| `VERIFIED_DATE` | date \| null | From proof. `null` or expired ⇒ answer from stored evidence only. |
| `IN_SCOPE_HOSTS` | list | Each entry carries its own proof. Unproven host ⇒ refused, not probed. |
| `CHECK_CATALOG` | ref | **Deployed implementation list** — the status column in the catalog is authoritative. |
| `CATALOG_VERSION` | semver | Frozen per run. |
| `QUICK_CAP` / `DEEP_CAP` | int | Ceilings, not targets. Returned with every response. |
| `MUTATION_POLICY` | enum `read_only` \| `deep_one_account` | One worker-minted account only, under `deep_one_account`. |
| `SEVERITY_SCALE` | ref | Critical/High/Medium/Low/Note — from demonstrated impact, capped per check. |
| `STAGING_URL` | url \| null | When set, mutations prefer staging. |

## Denial reason enum — agent quotes the code verbatim

`OUT_OF_SCOPE_HOST`, `PROOF_MISSING`, `PROOF_EXPIRED`, `PROOF_REVOKED`, `CHECK_NOT_DEPLOYED`,
`NEEDS_DEEP`, `NEEDS_CREDENTIAL`, `NEEDS_STAGING`, `BUDGET_QUICK_EXHAUSTED`,
`BUDGET_DAILY_EXHAUSTED`, `MUTATION_NOT_ALLOWED`, `RATE_LIMITED_UPSTREAM`, `TARGET_5XX`,
`CONCURRENT_RUN`.

Each returns the code, the check ID, remaining budget and the cheapest lift. The agent reports the
code and the lift; it may not paraphrase a denial into an inferred result.

## Capability truth

The catalog carries `IMPLEMENTED` / `PLANNED` per row. The agent gets `IMPLEMENTED` rows only;
`PLANNED` rows may be named as gaps, never as fired checks. At pilot the worker does one root
observation per host (status, headers, TLS, cookie response headers) plus a control-slug probe for
catch-all detection. Everything else is planned until the worker reports otherwise.

## Budget

Ceilings per question and per day; the per-question cap is the one the agent sees. `>= 2 s`
spacing, one concurrent run per site, 10 s timeout, bounded reads. Halt on `429` (honour
`Retry-After`), two consecutive `5xx`, latency above a rolling threshold. A halt states *why the
run ended*; whether it is also a finding depends on the limiter, not on the status code.

## Request ledger

Sanitised per request: timestamp, method, path, status, latency, purpose = check ID. No cookies,
tokens or signed URLs. Out-of-band requests count. The ledger is the only source for "used vs
left".

## Recheck keys

`<check-id>-<slug>`, stable for the finding's life, **expiring with proof (30 days)**. Stores a
**redacted check description** — method, path, header roles, expected control, bound account
reference — not the raw request, because storing it verbatim breaks the ledger's own privacy rule.
A recheck replays the description under current proof and current caps. A build-marker change under
an unrechecked fix reopens the finding; age alone marks it **due for recheck**, not reopened.

Expired proof stops new requests but never blocks reading: stored evidence stays readable and is
returned marked stale. A recheck needs current proof; the re-verify is one click while the TXT record
is still in place.

## Mode entry

`QUICK` needs valid proof only. `DEEP` needs `MUTATION_POLICY=deep_one_account` plus a repository,
a `STAGING_URL`, or explicit go-ahead — go-ahead alone still cannot write unless the policy allows.

## Out of bounds

Ports beyond 80/443, brute force past the cap, load testing, destructive writes (delete, revoke,
redeem, purchase), DNS zone transfer, cross-tenant isolation on one account.
