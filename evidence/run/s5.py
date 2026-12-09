#!/usr/bin/env python3
"""Stage 5: sign-in route posture, other real routes, API base on-scope."""
import json, sys
sys.path.insert(0, ".")
import paced_probe as P

P.CAP = 8
P.GAP = 2.0
P.LOG = "ledger.jsonl"
H = "https://synthetiq.uk"
OUT = {}

a = P.req(H + "/account", note="ACCOUNT sign-in route")
OUT["account"] = dict(status=a["status"], bytes=a["bytes"],
                      set_cookie=[("***" if c else "") for c in [a["headers"].get("Set-Cookie")]],
                      cookie_present=bool(a["headers"].get("Set-Cookie")),
                      csp=bool(a["headers"].get("Content-Security-Policy")),
                      hsts=a["headers"].get("Strict-Transport-Security"),
                      cache=a["headers"].get("Cache-Control"))

for p in ("/studio/", "/redact", "/music"):
    r = P.req(H + p, method="HEAD", note="ROUTE " + p)
    OUT[p] = dict(status=r["status"], csp=bool(r["headers"].get("Content-Security-Policy")))

v = P.req(H + "/ai/v1/models", note="API on-scope?")
OUT["api_on_scope"] = dict(status=v["status"], ct=v["headers"].get("Content-Type"),
                           body_head=v["body_head"][:80])

OUT["used"] = P.count
open("s5.json", "w").write(json.dumps(OUT, indent=1))
