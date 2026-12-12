#!/usr/bin/env python3
"""Validate videos.json: schema, no duplicate videos/facts, official embed reachable via oEmbed."""
import json, sys, urllib.request, urllib.parse
OEMBED = {
    "youtube": "https://www.youtube.com/oembed?format=json&url=",
    "tiktok": "https://www.tiktok.com/oembed?url=",
}
REQ = ["id", "interest", "platform", "embedId", "url"]
RELAX = {"asmr", "satisfying"}
d = json.load(open(sys.argv[1] if len(sys.argv) > 1 else "videos.json"))
ok, seen_v, seen_e, seen_f, seen_t = True, set(), set(), set(), set()
for v in d["videos"]:
    miss = [k for k in REQ if k not in v]
    if v["interest"] in RELAX: miss += [] if v.get("summary") else ["summary"]
    else: miss += [k for k in ("id", "text", "source_url", "source_name") if k not in v.get("fact", {})]
    sc = v.get("score")
    if sc and sc["claims"]:
        val = round((sum(c["status"] == "supported" for c in sc["claims"]) + 0.5 * sum(c["status"] == "partly" for c in sc["claims"])) / len(sc["claims"]) * 100)
        if val != sc["value"] or val < 75 or any(c["status"] == "contradicted" for c in sc["claims"]): miss.append("bad score")
    if miss: print("MISSING", v.get("id"), miss); ok = False; continue
    keys = [(seen_v, v["id"]), (seen_e, v["embedId"])]
    if "fact" in v: keys += [(seen_f, v["fact"]["id"]), (seen_t, v["fact"]["text"].strip().lower())]
    for s, key in keys:
        if key in s: print("DUPLICATE", v["id"], key); ok = False
        s.add(key)
    try:
        with urllib.request.urlopen(OEMBED[v["platform"]] + urllib.parse.quote(v["url"], safe=""), timeout=10) as r:
            json.load(r)
    except Exception as e:
        print("NOT EMBEDDABLE", v["id"], e); ok = False
counts = {}
for v in d["videos"]: counts[v["interest"]] = counts.get(v["interest"], 0) + 1
print(counts, "OK" if ok else "FAIL")
sys.exit(0 if ok else 1)
