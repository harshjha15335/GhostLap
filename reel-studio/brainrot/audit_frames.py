"""reel-quality-audit helper: pull the first, middle and last frame of every plan.json shot from a
rendered cut in ONE decode pass, and tile them into review sheets (6 shots per sheet).

Usage (from reel-studio/): python3 brainrot/audit_frames.py out/lance-parked-it-uncensored.mp4 out/audit/pass-2 [plan.json]
"""
import json
import os
import subprocess
import sys

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
plan = json.load(open(sys.argv[3] if len(sys.argv) > 3 else "brainrot/plan.json"))
picks = []
for s in plan["shots"]:
    f0, n = s["from_frame"], s["frames"]
    for tag, fr in (("first", f0 + 1), ("mid", f0 + n // 2), ("last", f0 + n - 2)):
        picks.append((fr, s["id"], tag))
picks.sort()
sel = "+".join(f"eq(n\\,{fr})" for fr, _, _ in picks)
tmp = os.path.join(out, "raw_%04d.jpg")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", f"select='{sel}',scale=240:-1", "-vsync", "0", "-q:v", "3", tmp], check=True)
for i, (fr, sid, tag) in enumerate(picks, start=1):
    dst = os.path.join(out, f"{sid}_{tag}.jpg")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp % i, "-vf", f"drawtext=text='{sid} {tag} f{fr}':x=6:y=6:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.6", dst], check=True)
    os.remove(tmp % i)
ids = [s["id"] for s in plan["shots"]]
for i in range(0, len(ids), 6):
    grp = ids[i : i + 6]
    inputs = [x for tag in ("first", "mid", "last") for sid in grp for x in ("-i", os.path.join(out, f"{sid}_{tag}.jpg"))]
    n = len(grp)
    layout = "|".join(f"{c * 240}_{r * 427}" for r in range(3) for c in range(n))
    fc = "".join(f"[{k}]" for k in range(3 * n)) + f"xstack=inputs={3 * n}:layout={layout}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc, os.path.join(out, f"sheet_{i // 6:02d}.jpg")], check=True)
print(f"{len(picks)} frames, {len(range(0, len(ids), 6))} sheets -> {out}")
