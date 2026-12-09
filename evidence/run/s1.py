#!/usr/bin/env python3
"""Narwall Deep pass on synthetiq.uk — read-only, paced, capped.

Stage 1: baseline, catch-all controls, discovery files, redirect behaviour.
"""
import json, sys, time

sys.path.insert(0, ".")
import paced_probe as P

P.HOSTS = ["https://synthetiq.uk"]
P.CAP = 34
P.GAP = 2.0
P.LOG = "ledger.jsonl"

B = "https://synthetiq.uk"
OUT = []

# 1 baseline
r = P.req(B + "/", note="BASE-01 baseline root")
root_headers = r["headers"]
root_len = r["bytes"]
root_body = r["body_head"]
OUT.append(("base", dict(status=r["status"], bytes=r["bytes"], headers=root_headers)))

# 2 catch-all controls
controls = {}
for p, lbl in [("/zzqx-9f2q7w", "CTRL-random"), ("/values.css", "CTRL-ext"), ("/assets/", "CTRL-dir")]:
    c = P.req(B + p, note=lbl)
    controls[lbl] = dict(status=c["status"], bytes=c["bytes"], ct=c["headers"].get("Content-Type"))
    ctl_same = (c["bytes"] == root_len and (c.get("body_head") or "")[:200] == root_body[:200])
    controls[lbl]["identical_to_root"] = bool(ctl_same)
OUT.append(("controls", controls))

# 3 discovery files
for p in ["/robots.txt", "/sitemap.xml", "/.well-known/security.txt"]:
    d = P.req(B + p, note="DISC " + p)
    OUT.append((p, dict(status=d["status"], bytes=d["bytes"], ct=d["headers"].get("Content-Type"),
                        head=d["body_head"][:300])))

# 4 redirect behaviour, redirects off
for sch in ["http://synthetiq.uk/", "https://synthetiq.uk/"]:
    try:
        code, loc = P.no_redirect(sch)
    except Exception as e:
        code, loc = 0, type(e).__name__
    print(f"  redirect-off {sch} -> {code} {loc}")
    OUT.append(("redir " + sch, dict(code=code, location=loc)))

print(json.dumps({"stage1": OUT, "used": P.count}, indent=1))
