#!/usr/bin/env python3
"""Merge tools/curation.json into videos.json at build time.

For each curated entry: add new records, attach breakdown, compute the source score
(Supported + 0.5 x Partly) / claims x 100, and move any video with a contradicted
claim or a score below 75 to tools/removed.json.
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
data = json.load(open(P("videos.json")))
cur = json.load(open(P("tools", "curation.json")))
removed_path = P("tools", "removed.json")
removed = json.load(open(removed_path)) if os.path.exists(removed_path) else []
gone = {r["video"]["id"] for r in removed}
by = {v["id"]: v for v in data["videos"]}
order = [v["id"] for v in data["videos"]]

def score(claims):
    if not claims: return None
    s = sum(c["status"] == "supported" for c in claims)
    p = sum(c["status"] == "partly" for c in claims)
    return round((s + 0.5 * p) / len(claims) * 100)

for vid, e in cur["entries"].items():
    if vid in gone: continue
    if vid not in by:
        if "new" not in e: continue
        by[vid] = dict(e["new"]); order.append(vid)
    v = by[vid]
    claims = e.get("claims", [])
    v["score"] = {"value": score(claims), "checked": cur["checked"], "claims": claims}
    if "breakdown" in e: v["breakdown"] = e["breakdown"]
    why = None
    if any(c["status"] == "contradicted" for c in claims): why = "Contradicted claim: " + next(c["text"] for c in claims if c["status"] == "contradicted")
    elif claims and v["score"]["value"] < 75: why = f"Source score {v['score']['value']}% (below 75)"
    if why:
        removed.append({"video": v, "reason": why})
        del by[vid]

data["videos"] = [by[i] for i in order if i in by]
json.dump(data, open(P("videos.json"), "w"), indent=1, ensure_ascii=False)
json.dump(removed, open(removed_path, "w"), indent=1, ensure_ascii=False)
print(len(data["videos"]), "videos;", len(removed), "removed")
for r in removed: print(" -", r["video"]["id"], r["video"].get("creator"), "|", r["reason"])
