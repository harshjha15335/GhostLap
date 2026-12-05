"""Build the full narration tracks (uncensored + clean) and the word-timing JSON for the reel.

Each NARRATION.md segment is generated with edge-tts (tts.py) and placed at its target time, or
right after the previous segment if that one runs long (plus a short breath). The clean cut uses
the clean text where NARRATION.md gives one, and bleeps the remaining swear (a 1 kHz tone over the
word, voice muted underneath).

Usage (from reel-studio/):
  python brainrot/voice/build_vo.py --voice en-US-AndrewNeural --rate +18% [--cafile CA]
Writes public/brainrot/vo/vo-{uncensored,clean}.mp3 and vo-{uncensored,clean}.words.json.
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))  # reel-studio/
CACHE = os.path.join(ROOT, "out", "voice", "seg")
OUT = os.path.join(ROOT, "public", "brainrot", "vo")
TOTAL_S = 115.0
BREATH_S = 0.12
SR = 48000


def tts(text: str, voice: str, rate: str, pitch: str, cafile: str | None) -> tuple[str, dict]:
    key = hashlib.sha1(f"{voice}|{rate}|{pitch}|{text}".encode()).hexdigest()[:16]
    base = os.path.join(CACHE, key)
    if not (os.path.exists(base + ".mp3") and os.path.exists(base + ".words.json")):
        cmd = [sys.executable, os.path.join(HERE, "tts.py"), "--voice", voice, "--rate", rate, "--pitch", pitch, "--text-file", "-", "--out", base]
        tf = base + ".txt"
        with open(tf, "w", encoding="utf-8") as f:
            f.write(text)
        cmd[cmd.index("-")] = tf
        if cafile:
            cmd += ["--cafile", cafile]
        subprocess.run(cmd, check=True)
    return base + ".mp3", json.load(open(base + ".words.json"))


def duration(path: str) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def keyword_flags(words: list[dict], keywords: list[str]) -> None:
    """Mark the FIRST occurrence of each keyword phrase in this segment (case/punctuation-insensitive)."""
    norm = lambda s: re.sub(r"[^a-z0-9\-']", "", s.lower().replace("’", "'"))
    toks = [norm(w["word"]) for w in words]
    for kw in keywords:
        k = [norm(x) for x in kw.split()]
        for i in range(len(toks) - len(k) + 1):
            if toks[i : i + len(k)] == k:
                for j in range(i, i + len(k)):
                    words[j]["keyword"] = True
                break


def seg_audio(version: str, s: dict, a) -> tuple[str, dict]:
    text = s["text_clean"] if version == "clean" else s["text"]
    part2 = not s["id"].startswith("P1")
    return tts(text, a.voice, a.rate, a.pitch2 if part2 else a.pitch, a.cafile)


def common_starts(segs: list[dict], a) -> list[float]:
    """One start time per segment that works for BOTH cuts (they share the picture)."""
    starts, cursor = [], 0.0
    for s in segs:
        st = max(s["target_start"], cursor + (BREATH_S if cursor else 0))
        starts.append(st)
        cursor = st + max(duration(seg_audio(v, s, a)[0]) for v in ("uncensored", "clean"))
    return starts


def build(version: str, segs: list[dict], keywords: list[list[str]], bleeps: list[str], a, starts: list[float]) -> None:
    placed, words, cursor = [], [], 0.0
    for s, start in zip(segs, starts):
        mp3, wj = seg_audio(version, s, a)
        d = duration(mp3)
        placed.append((mp3, start))
        segw = [dict(w, start=round(start + w["start"], 3), end=round(start + w["end"], 3), segment=s["id"]) for w in wj["words"]]
        keyword_flags(segw, [kw for sid, kw in keywords if sid == s["id"]])
        words += segw
        cursor = start + d
        if start > s["target_start"] + 1e-6:
            print(f"  {version} {s['id']}: pushed {start - s['target_start']:+.2f}s (previous segment ran long)")
    if cursor > TOTAL_S:
        raise SystemExit(f"{version}: narration ends at {cursor:.2f}s, past {TOTAL_S}s")
    print(f"{version}: speech ends {cursor:.2f}s")

    bleep_spans = []
    if version == "clean":
        for w in words:
            tok = w["word"].lower()
            for b in bleeps:
                if re.search(rf"(^|-){b}$", tok):
                    # bleep only the swear part of a hyphenated token (its share of the letters)
                    frac = len(b) / len(tok.replace("-", "")) if "-" in tok else 1.0
                    s0 = w["end"] - (w["end"] - w["start"]) * frac - 0.03
                    bleep_spans.append((round(s0, 3), round(w["end"] + 0.03, 3)))
                    w["bleep"] = True

    inputs, filters = [], []
    for i, (mp3, start) in enumerate(placed):
        inputs += ["-i", mp3]
        filters.append(f"[{i}:a]aresample={SR},aformat=channel_layouts=mono,adelay={int(round(start * 1000))}:all=1[s{i}]")
    n = len(placed)
    mix = "".join(f"[s{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0:dropout_transition=0,apad=whole_dur={TOTAL_S},atrim=0:{TOTAL_S}[vo]"
    filters.append(mix)
    last = "vo"
    if bleep_spans:
        mute = "+".join(f"between(t,{a0},{a1})" for a0, a1 in bleep_spans)
        filters.append(f"[vo]volume=volume='if({mute},0,1)':eval=frame[vm]")
        filters.append(f"sine=frequency=1000:sample_rate={SR}:duration={TOTAL_S},volume=0.18,volume=volume='if({mute},1,0)':eval=frame[bp]")
        filters.append("[vm][bp]amix=inputs=2:normalize=0[vb]")
        last = "vb"
    filters.append(f"[{last}]loudnorm=I=-16:TP=-1.5:LRA=11[out]")
    os.makedirs(OUT, exist_ok=True)
    dst = os.path.join(OUT, f"vo-{version}.mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters), "-map", "[out]", "-ar", str(SR), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "160k", dst], check=True)
    meta = dict(version=version, voice=a.voice, rate=a.rate, pitch_part1=a.pitch, pitch_part2=a.pitch2, total_s=TOTAL_S,
                bleeps=bleep_spans, segments=[dict(id=s["id"], start=round(st, 3)) for s, (_, st) in zip(segs, placed)], words=words)
    json.dump(meta, open(os.path.join(OUT, f"vo-{version}.words.json"), "w"), indent=1, ensure_ascii=False)
    print(f"{version}: {len(words)} words, speech ends {cursor:.2f}s -> {os.path.relpath(dst, ROOT)}")


def main() -> None:
    global OUT, TOTAL_S
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default="en-US-AndrewNeural")
    ap.add_argument("--rate", default="+18%")
    ap.add_argument("--pitch", default="+0Hz")
    ap.add_argument("--pitch2", default="+3Hz", help="Part 2 lift (NARRATION.md: 'OK, this is actually sick' energy)")
    ap.add_argument("--cafile")
    ap.add_argument("--spec", default=os.path.join(HERE, "narration_segments.json"), help="segments JSON (default: LANCE PARKED IT)")
    ap.add_argument("--out", default=OUT, help="output folder for vo-<version>.mp3 / .words.json")
    ap.add_argument("--total", type=float, default=TOTAL_S, help="track length in seconds")
    ap.add_argument("--versions", default="uncensored,clean")
    a = ap.parse_args()
    OUT, TOTAL_S = os.path.abspath(a.out), a.total
    os.makedirs(CACHE, exist_ok=True)
    spec = json.load(open(a.spec, encoding="utf-8"))
    starts = common_starts(spec["segments"], a)
    for version in a.versions.split(","):
        build(version, spec["segments"], spec["keywords"], spec["bleep_clean"], a, starts)


main()
