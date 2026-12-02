"""Repair single-frame capture glitches in the recorded demo clips.

With the stepped page clock, the replay's WebGL canvas occasionally skips drawing for one captured frame, so that frame
shows an empty 3D view (sky colour) while the UI around it is intact; and a route change can capture one blank frame
before the new page paints. This finds isolated frames whose mean
luminance jumps away from BOTH neighbours (which agree with each other) and replaces each with the previous frame.
It changes no content the site showed; it removes a capture artifact. Every repair is logged.

Usage (from reel-studio/): python3 brainrot/demo/repair_glitches.py public/brainrot/demo/D04.mp4 [...]
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

THRESH = 12.0  # luma jump vs each neighbour (0–255 scale)
AGREE = 6.0  # neighbours must agree within this
VIEW_CROP = "crop=iw*0.45:ih*0.5:iw*0.25:ih*0.2,"  # the replay's 3D view
VIEW_JUMP = 15.0  # 3D view brighter than both neighbours (empty sky)
BLANK = 60.0  # single blank frame between two different pages (route change)


def lumas(path: str, crop: str = "") -> list[float]:
    out = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-vf", crop + "scale=96:60,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    ).stdout
    return [float(line.split("=")[1]) for line in out.splitlines() if "YAVG=" in line]


def repair(path: str) -> list[int]:
    y = lumas(path)
    bad = [i for i in range(1, len(y) - 1) if abs(y[i] - y[i - 1]) > THRESH and abs(y[i] - y[i + 1]) > THRESH and abs(y[i - 1] - y[i + 1]) < AGREE]
    # a single blank (near-black) frame at a page change, much darker than both sides: show the old page until the new one paints
    bad += [i for i in range(1, len(y) - 1) if i not in bad and y[i] < min(y[i - 1], y[i + 1]) - BLANK]
    # the 3D view alone (centre of the page) flashing to empty sky for one frame while the side panels change
    v = lumas(path, VIEW_CROP)
    bad += [i for i in range(1, len(v) - 1) if i not in bad and v[i] - max(v[i - 1], v[i + 1]) > VIEW_JUMP]
    bad.sort()
    if not bad:
        return []
    tmp = tempfile.mkdtemp(prefix="repair-")
    try:
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-q:v", "1", os.path.join(tmp, "%05d.jpg")], check=True)
        for i in bad:
            shutil.copyfile(os.path.join(tmp, f"{i:05d}.jpg"), os.path.join(tmp, f"{i + 1:05d}.jpg"))  # ffmpeg numbers from 1
        out = path + ".repaired.mp4"
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(tmp, "%05d.jpg"), "-vf", "format=yuv420p",
                        "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-movflags", "+faststart", out], check=True)
        os.replace(out, path)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return bad


log_path = os.path.join(os.path.dirname(sys.argv[1]) if len(sys.argv) > 1 else ".", "repair-log.json")
log = json.load(open(log_path)) if os.path.exists(log_path) else {}
for p in sys.argv[1:]:
    fixed = repair(p)
    log[os.path.basename(p)] = {"repaired_frames": fixed, "method": "isolated luma spike or single blank route-change frame -> previous frame"}
    print(os.path.basename(p), "repaired frames:", fixed)
json.dump(log, open(log_path, "w"), indent=1)
