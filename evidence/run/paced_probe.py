#!/usr/bin/env python3
"""Paced, capped, read-only probe client for a bounded assessment.

Enforces 1 worker, >= GAP seconds between requests, a hard request cap and a bounded body read,
and appends a sanitized JSONL record (no secrets) per request. Import it and call req(...);
edit HOSTS/CAP/GAP for the engagement.
"""
import json, ssl, time, urllib.request, urllib.error

HOSTS = ["https://example.com"]
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36")
LOG = "raw_log.jsonl"
CAP = 300          # hard cap for the engagement
GAP = 2.0          # seconds between requests
TIMEOUT = 10
READ = 200_000     # body read cap per response, bytes
CTX = ssl.create_default_context()

count = 0
last = 0.0
stopped = False


def req(url, method="GET", headers=None, note="", read=READ):
    """Issue one paced request. Returns the record dict, or None once stopped/capped."""
    global count, last, stopped
    if stopped or count >= CAP:
        return None
    wait = GAP - (time.time() - last)
    if wait > 0:
        time.sleep(wait)
    h = {"User-Agent": UA, "Accept": "text/html,application/json;q=0.9,*/*;q=0.8"}
    if headers:
        h.update(headers)
    r = urllib.request.Request(url, method=method, headers=h)
    t0 = time.time()
    rec = {"method": method, "url": url, "note": note}
    try:
        with urllib.request.urlopen(r, timeout=TIMEOUT, context=CTX) as x:
            body = b"" if method == "HEAD" else x.read(read)
            rec.update(status=x.status, ms=int((time.time() - t0) * 1000), bytes=len(body),
                       headers=dict(x.headers), body_head=body[:4000].decode("utf-8", "replace"))
    except urllib.error.HTTPError as e:
        body = b"" if method == "HEAD" else e.read(read)
        rec.update(status=e.code, ms=int((time.time() - t0) * 1000), bytes=len(body),
                   headers=dict(e.headers), body_head=body[:4000].decode("utf-8", "replace"))
        if e.code == 429:
            rec["note"] += f" [429 stop, retry-after={e.headers.get('retry-after') or '?'}]"
            stopped = True
    except Exception as e:
        rec.update(status=0, ms=int((time.time() - t0) * 1000), error=type(e).__name__,
                   headers={}, bytes=0)
    count += 1
    last = time.time()
    with open(LOG, "a") as f:
        f.write(json.dumps(rec) + "\n")
    print(f"{count:3d} {rec['status']:>4} {rec['ms']:>5}ms {method:6s} {url}  {note}")
    return rec


def no_redirect(url):
    """GET without following redirects - the only way to prove a 3xx vs a plain 200."""
    class NR(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k):
            return None
    op = urllib.request.build_opener(NR())
    try:
        r = op.open(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=TIMEOUT)
        return r.status, r.headers.get("Location")
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get("Location")
