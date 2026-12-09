# Decisions — Narwall v0.5

Closed calls, with the reason. Change consciously.

## 1. Product name is Narwall; SYN Security was the working name
Folder and docs renamed. "SYN" survives only in infrastructure names (Synthetiq), so a customer never
sees two names for one product.

## 2. The question is the objective; budget is the ceiling
Not "spend it all". Cheapest route first: answer from stored evidence (free), one bounded check, or
name the gap and its cost. Stop when answered. Why: "is this fixed?" must not silently start an
audit, and an unspent budget reads as competence.

## 3. Observe → reproduce → impact → severity
Observation recorded neutrally; a status code is never a finding. CONFIRMED needs reproduction and a
recorded expected-vs-observed pair. Severity needs impact *and* sits under the per-check ceiling.
Why: reproduction and cost are different questions, and blending them is how scanners ship Critical
for a 200.

## 4. A 429 is why a run ended; a finding only conditionally
Finding when the limiter keys on the wrong identity, when a sibling route has none, or when
advertised and effective limits disagree. A limiter working as designed is a pass.

## 5. Recheck descriptions are redacted
Method, path, header roles, expected control, bound account reference — not the raw request, since
the ledger excludes secrets. Rechecks re-derive traffic under current proof and caps and report
changed behaviour, never identical bytes. Age marks a finding due for recheck; it does not reopen it.

## 6. Verification is the existing flow, 30 days
Exact-host Cloudflare active-zone or DNS TXT, `/.well-known` file as fallback; scoped Cloudflare where
applicable. Per hostname, re-checked before every assessment, refused once revoked. The earlier
180-day proposal would have weakened what is built.

## 7. An expired proof never blocks reading
Expiry stops new requests, not the conversation. Stored evidence stays readable indefinitely and
answers keep being given from it, marked stale. A recheck needs current proof; the re-verify is one
click because the TXT record is usually still there. Why: without this, every 30 days the product
goes silent on its own findings, which reads as breakage.

## 8. The agent may only name deployed checks
`IMPLEMENTED` rows, nothing else; a `PLANNED` row is named as a gap, never as something that ran.

## 9. Disposable account, worker-minted
One throwaway identity per site, named in the report, nothing else touched. Without it G2 is
unreachable and Deep is pointless.

## Still genuinely open

- **Second principal.** One account cannot prove cross-tenant isolation — the largest single gap.
- **Host discovery beyond claimed hostnames**, and whether a wildcard claim inherits scope.
- **Customer repo access:** read-only clone of the deploy branch vs a file bundle.
- **Severity ceilings**, notably the three Critical rows.
- **Cache policy check:** `CACHE-02` is authenticated-only, so Quick cannot reach it and the
  foundation run's cache story stays empty.
