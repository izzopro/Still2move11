#!/usr/bin/env python3
"""Higgsfield API helper. The proxy adds the real key; we send a placeholder.
usage:
  hfapi.py submit SLUG payload.json        -> prints request_id
  hfapi.py wait ID [ID ...] [--out DIR]     -> polls, downloads results as ID.mp4
"""
import json, sys, time, urllib.request, os

BASE = "https://platform.higgsfield.ai"
HDR = {"Authorization": "Key proxy-injected", "Content-Type": "application/json"}


def call(method, path, body=None):
    req = urllib.request.Request(BASE + path, method=method, headers=HDR,
                                 data=json.dumps(body).encode() if body is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return {"http_error": e.code, "detail": e.read().decode()[:800]}


def submit(slug, payload):
    r = call("POST", "/" + slug, payload)
    print(json.dumps(r))
    return r.get("request_id")


def find_url(o):
    if isinstance(o, str) and o.startswith("http") and any(x in o for x in (".mp4", ".mov", ".png", ".jpg", ".webp", "cloudfront")):
        return o
    if isinstance(o, dict):
        for k in ("video", "videos", "url", "images", "image", "output", "result", "results"):
            if k in o:
                u = find_url(o[k])
                if u:
                    return u
        for v in o.values():
            u = find_url(v)
            if u:
                return u
    if isinstance(o, list):
        for v in o:
            u = find_url(v)
            if u:
                return u
    return None


def wait(ids, out="."):
    left = set(ids)
    while left:
        for i in list(left):
            r = call("GET", f"/requests/{i}/status")
            st = r.get("status")
            if st in ("completed", "failed", "nsfw", "cancelled", "canceled") or "http_error" in r:
                left.discard(i)
                u = find_url(r) if st == "completed" else None
                print(i, st, u or json.dumps(r)[:600], flush=True)
                if u:
                    ext = os.path.splitext(u.split("?")[0])[1] or ".mp4"
                    urllib.request.urlretrieve(u, os.path.join(out, i + ext))
        if left:
            time.sleep(10)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "submit":
        submit(a[1], json.load(open(a[2])))
    elif a[0] == "wait":
        out = "."
        if "--out" in a:
            j = a.index("--out"); out = a[j + 1]; a = a[:j] + a[j + 2:]
        wait(a[1:], out)
    elif a[0] == "status":
        print(json.dumps(call("GET", f"/requests/{a[1]}/status"), indent=1))
