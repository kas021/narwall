#!/usr/bin/env python3
"""Stage 6: the /ai/* router — auth gate behaviour, unauthenticated."""
import json, sys
sys.path.insert(0, ".")
import paced_probe as P

P.CAP = 10
P.GAP = 2.0
P.LOG = "ledger.jsonl"
H = "https://synthetiq.uk"
OUT = {}

for p in ("/ai/", "/ai/v1", "/ai/v1/session", "/ai/v1/allowance", "/ai/v1/wallet"):
    r = P.req(H + p, note="AI " + p)
    OUT[p] = dict(status=r["status"], ct=r["headers"].get("Content-Type"),
                  bytes=r["bytes"], server=r["headers"].get("Server"),
                  head=r["body_head"][:110].replace("\r\n", " "))

neg = P.req(H + "/ai/v1/session", method="POST", headers={
    "Content-Type": "application/json", "Authorization": "Bearer garbage.token.here"},
    note="AI POST no-cred")
OUT["POST no-cred"] = dict(status=neg["status"], ct=neg["headers"].get("Content-Type"),
                           body=neg["body_head"][:160])

OUT["used"] = P.count
open("s6.json", "w").write(json.dumps(OUT, indent=1))
