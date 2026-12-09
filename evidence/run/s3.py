#!/usr/bin/env python3
"""Stage 3: reproduce HSTS/plaintext, http body compare, bundle + source map, chat route, OPTIONS."""
import hashlib, json, re, sys
sys.path.insert(0, ".")
import paced_probe as P

P.CAP = 22
P.GAP = 2.0
P.LOG = "ledger.jsonl"
H = "https://synthetiq.uk"
OUT = {}

def h(b):
    return hashlib.sha256((b or "").encode()).hexdigest()[:16]

# reproduce: HSTS absence twice, plaintext twice
repro = []
for i in (1, 2):
    a = P.req(H + "/", method="HEAD", note=f"REPRO hsts no.{i}")
    repro.append({"i": i, "hsts": a["headers"].get("Strict-Transport-Security"),
                  "csp": a["headers"].get("Content-Security-Policy"), "status": a["status"]})

plain = []
for i in (1, 2):
    p = P.req("http://synthetiq.uk/", note=f"REPRO plaintext no.{i}")
    plain.append({"i": i, "status": p["status"], "bytes": p["bytes"], "hash": h(p["body_head"]),
                  "location": p["headers"].get("Location")})
OUT["repro_hsts_absent"] = repro
OUT["repro_plaintext"] = plain

# OPTIONS status on root
o = P.req(H + "/", method="OPTIONS", note="OPTIONS status")
OUT["options_status"] = dict(status=o["status"], allow=o["headers"].get("Allow"),
                             acao=o["headers"].get("Access-Control-Allow-Origin"))

# chat route headers
c = P.req(H + "/chat/", method="HEAD", note="chat headers")
OUT["chat_headers"] = {k.lower(): v for k, v in c["headers"].items()
                       if k.lower() in ("content-security-policy", "strict-transport-security",
                                        "set-cookie", "cache-control", "server", "x-frame-options")}

# bundle + source map
js = "/assets/account-google-public-20261124-5e9a1ea4ed91/index-CrZvzs6z.js"
b = P.req(H + js, note="bundle js")
OUT["js"] = dict(status=b["status"], bytes=b["bytes"], ct=b["headers"].get("Content-Type"))
body = b["body_head"]
OUT["js_findings"] = {
    "sourcemap_ref": bool(re.search(r"sourceMappingURL", body)),
    "api_bases": sorted(set(re.findall(r"https://[a-z0-9.\-]*synthetiq[a-z0-9.\-/]*", body)))[:10],
    "path_literals": sorted(set(re.findall(r'"(/(?:api|v1|v2|admin|account)[a-z0-9/_\-]*)"', body)))[:15],
    "firebase": sorted(set(re.findall(r"[a-z0-9\-]+\.firebaseapp\.com|[a-z0-9\-]+\.cloudfunctions\.net", body)))[:5],
    "keys": sorted(set(re.findall(r"AIza[0-9A-Za-z_\-]{35}|pk_(?:live|test)_[0-9A-Za-z]{10,}", body)))[:5],
}
m = P.req(H + js + ".map", note="sourcemap")
OUT["map"] = dict(status=m["status"], bytes=m["bytes"], ct=m["headers"].get("Content-Type"),
                  real=(m["headers"].get("Content-Type", "").find("json") >= 0))

OUT["used"] = P.count
open("s3.json", "w").write(json.dumps(OUT, indent=1))
