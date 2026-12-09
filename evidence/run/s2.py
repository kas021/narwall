#!/usr/bin/env python3
"""Stage 2: shell asset extraction, CORS both ways, docs/exposure probes, http/https compare."""
import hashlib, json, sys
sys.path.insert(0, ".")
import paced_probe as P

P.CAP = 34
P.GAP = 2.0
P.LOG = "ledger.jsonl"
B = "https://synthetiq.uk"
OUT = {}

def h(b):
    return hashlib.sha256((b or "").encode()).hexdigest()[:16]

root = P.req(B + "/", note="BASE-02 root refetch")
root_h = h(root["body_head"])
shell = root["body_head"]
OUT["root_hash"] = root_h
OUT["root_bytes"] = root["bytes"]

import re
assets = sorted(set(re.findall(r'(?:src|href)="(/[^"]+\.(?:js|css|map))"', shell)))
OUT["assets"] = assets

# CORS: foreign then allowed, then preflight
for origin, lbl in [("https://evil.example", "CORS foreign"), ("https://synthetiq.uk", "CORS allowed")]:
    c = P.req(B + "/", method="OPTIONS", headers={
        "Origin": origin, "Access-Control-Request-Method": "GET"}, note=lbl + " OPTIONS")
    OUT[lbl + " OPTIONS"] = {k.lower(): v for k, v in c["headers"].items()
                             if k.lower().startswith(("access-control", "vary", "allow"))}
    g = P.req(B + "/", headers={"Origin": origin}, note=lbl + " GET")
    OUT[lbl + " GET"] = {k.lower(): v for k, v in g["headers"].items()
                         if k.lower().startswith(("access-control", "vary"))}

# docs / exposure paths, interpreted against the shell hash
paths = ["/openapi.json", "/docs", "/redoc", "/api", "/api/health", "/health",
         "/.git/HEAD", "/.env", "/admin", "/login", "/values", "/chat/",
         "/backup.zip", "/sitemap.xml.bak", "/package.json", "/index.js.map"]
OUT["paths"] = {}
for p in paths[:24]:
    d = P.req(B + p, note="PATH " + p)
    OUT["paths"][p] = dict(status=d["status"], bytes=d["bytes"], ct=d["headers"].get("Content-Type"),
                           same_as_shell=(h(d["body_head"]) == root_h), head=d["body_head"][:120])

OUT["used"] = P.count
open("s2.json", "w").write(json.dumps(OUT, indent=1))
