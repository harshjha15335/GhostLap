"""Snap plan.json shot boundaries to the VO word timestamps (shot-planning: plan.json is the source of truth).

Each shot starts LEAD_S before the first word of its VO line (cut on the word, EDIT_SPEC move 2).
Run from reel-studio/: python brainrot/voice/snap_plan.py [plan.json] [vo words.json]
"""
import json
import re

FPS = 30
LEAD_S = 0.10
MIN_SHOT_S = 0.6
import sys

plan_p = sys.argv[1] if len(sys.argv) > 1 else "brainrot/plan.json"
words_p = sys.argv[2] if len(sys.argv) > 2 else "public/brainrot/vo/vo-uncensored.words.json"
plan = json.load(open(plan_p, encoding="utf-8"))
words = json.load(open(words_p, encoding="utf-8"))["words"]
norm = lambda s: re.sub(r"[^a-z0-9\-']", "", s.lower().replace("’", "'"))
toks = [norm(w["word"]) for w in words]

cursor = 0
starts = []
for sh in plan["shots"]:
    vo = sh["vo"].split(" | ")[0]
    first = [t for t in (norm(x) for x in vo.replace("…", " ").split()) if t][:3]
    for i in range(cursor, len(toks) - len(first) + 1):
        if toks[i : i + len(first)] == first:
            break
    else:
        raise SystemExit(f"{sh['id']}: VO start {first} not found after word {cursor}")
    cursor = i + 1
    t = 0.0 if not starts else max(words[i]["start"] - LEAD_S, starts[-1] + MIN_SHOT_S)
    starts.append(t)

total = plan["duration_frames"]
frames = [round(t * FPS) for t in starts] + [total]
for k, sh in enumerate(plan["shots"]):
    sh["start_s"] = round(starts[k], 3)
    sh["from_frame"] = frames[k]
    sh["frames"] = frames[k + 1] - frames[k]
    sh["dur_s"] = round(sh["frames"] / FPS, 2)
assert sum(s["frames"] for s in plan["shots"]) == total
plan["note"] = "Shot boundaries snapped to the VO word timestamps (brainrot/voice/snap_plan.py, vo-uncensored.words.json; both cuts share segment starts)."
json.dump(plan, open(plan_p, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
p1 = [s for s in plan["shots"] if s["part"] == 1]
print("Part 1 ends", round(plan["shots"][len(p1)]["start_s"], 2), "s; longest Part 1 shot", max(s["dur_s"] for s in p1), "s:", max(p1, key=lambda s: s["dur_s"])["id"])
print("Part 2 shots:", [(s["id"], s["dur_s"]) for s in plan["shots"] if s["part"] != 1])
print("short shots:", [(s["id"], s["dur_s"]) for s in plan["shots"] if s["dur_s"] < 0.9])
