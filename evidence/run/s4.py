#!/usr/bin/env python3
"""Stage 4: bundle text on disk, shell diff, chat bundle + map, route header parity."""
import difflib, json, sys
sys.path.insert(0, ".")
import paced_probe as P

P.CAP = 12
P.GAP = 2.0
P.LOG = "ledger.jsonl"
H = "https://synthetiq.uk"
OUT = {}

# parity: real routes' headers
for p in ("/products", "/values"):
    r = P.req(H + p, method="HEAD", note="PARITY " + p)
    OUT[p] = {k.lower(): v for k, v in r["headers"].items()
              if k.lower() in ("content-security-policy", "strict-transport-security",
                               "x-frame-options", "cache-control")}

# chat app bundle + its map
b = P.req(H + "/chat/", note="chat shell body")
import re
m = re.search(r'src="(/assets/[^"]+\.js)"', b["body_head"])
OUT["chat_bundle"] = m.group(1) if m else None
if m:
    j = P.req(H + m.group(1), method="HEAD", note="chat bundle head")
    OUT["chat_bundle_status"] = j["status"]
    mp = P.req(H + m.group(1) + ".map", method="HEAD", note="chat bundle map")
    OUT["chat_map"] = dict(status=mp["status"], ct=mp["headers"].get("Content-Type"))

# shell diff: root vs an unknown path, to see what varies per request
a = P.req(H + "/", note="DIFF root")
c = P.req(H + "/zqx-diff-probe", note="DIFF unknown")
d = list(difflib.unified_diff(a["body_head"].splitlines(), c["body_head"].splitlines(), lineterm="", n=1))
OUT["diff_root_vs_unknown"] = d[:40]
OUT["differ"] = a["body_head"] != c["body_head"]
OUT["used"] = P.count
open("s4.json", "w").write(json.dumps(OUT, indent=1))
