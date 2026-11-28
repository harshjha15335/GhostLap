#!/usr/bin/env python3
"""Qualifying data for every 2026 round -> public/data/2026/quali/<slug>.json

Reuses the season fetcher's cached OpenF1 client (scripts/.cache, rate-limited), so a run
after `npm run fetch-data` needs only the few qualifying endpoints it has not cached yet.

Per driver: classification, Q1/Q2/Q3 best times and gaps (session_result), the session's
best lap with its sector times and speed traps (laps), the ideal lap (sum of the driver's
best sectors) and number of timed laps. Nothing is estimated: a value OpenF1 does not
publish is left null.

    python3 scripts/fetch_quali.py            # all rounds with a qualifying session
    python3 scripts/fetch_quali.py --only baku
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_2026_season import YEAR, api, parse_ts, r3, slug_for, to_pos  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "data" / "2026" / "quali"


def best(xs):
    xs = [x for x in xs if x]
    return min(xs) if xs else None


def process(meeting, quali) -> dict | None:
    sk = quali["session_key"]
    results = api("session_result", session_key=sk)
    if not results:
        return None
    laps = api("laps", session_key=sk)
    by_driver: dict[int, list] = {}
    for lp in laps:
        by_driver.setdefault(lp["driver_number"], []).append(lp)

    drivers = []
    for r in results:
        dn = r["driver_number"]
        dur = r.get("duration") or [None, None, None]
        if not isinstance(dur, list):
            dur = [dur, None, None]
        dur = (dur + [None, None, None])[:3]
        gap = r.get("gap_to_leader") or [None, None, None]
        if not isinstance(gap, list):
            gap = [gap, None, None]
        gap = (gap + [None, None, None])[:3]
        own = by_driver.get(dn, [])
        timed = [lp for lp in own if lp.get("lap_duration") and not lp.get("is_pit_out_lap")]
        fastest = min(timed, key=lambda lp: lp["lap_duration"]) if timed else None
        s_best = [best(lp.get(f"duration_sector_{k}") for lp in timed) for k in (1, 2, 3)]
        ideal = r3(sum(s_best)) if all(s_best) else None
        reached = 3 if dur[2] else 2 if dur[1] else 1 if dur[0] else 0
        drivers.append(
            {
                "driverNumber": dn,
                "position": to_pos(r.get("position")),
                "q": [r3(x) if x else None for x in dur],
                "gap": [r3(x) if isinstance(x, (int, float)) else None for x in gap],
                "reached": reached,
                "dnf": bool(r.get("dnf")),
                "dns": bool(r.get("dns")),
                "dsq": bool(r.get("dsq")),
                "timedLaps": len(timed),
                "bestLap": None
                if not fastest
                else {
                    "lapNumber": fastest.get("lap_number"),
                    "time": r3(fastest["lap_duration"]),
                    "sectors": [r3(fastest.get(f"duration_sector_{k}")) if fastest.get(f"duration_sector_{k}") else None for k in (1, 2, 3)],
                    "i1": fastest.get("i1_speed"),
                    "i2": fastest.get("i2_speed"),
                    "st": fastest.get("st_speed"),
                },
                "bestSectors": [r3(x) if x else None for x in s_best],
                "ideal": ideal,
                "topSpeed": max((lp.get("st_speed") or 0) for lp in own) or None,
            }
        )
    drivers.sort(key=lambda d: (d["position"] is None, d["position"] or 99))
    return {"sessionKey": sk, "date": quali.get("date_start"), "drivers": drivers}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated slugs")
    args = ap.parse_args()
    only = set(args.only.split(",")) if args.only else None
    meetings = [m for m in api("meetings", year=YEAR) if "testing" not in m["meeting_name"].lower()]
    meetings.sort(key=lambda m: m["date_start"])
    sessions = api("sessions", year=YEAR)
    now = datetime.now(timezone.utc).timestamp()
    OUT.mkdir(parents=True, exist_ok=True)
    n = 0
    for round_no, m in enumerate(meetings, 1):
        ms = [s for s in sessions if s["meeting_key"] == m["meeting_key"]]
        race = next((s for s in ms if s["session_name"] == "Race"), None)
        quali = next((s for s in ms if s["session_name"] == "Qualifying"), None)
        cname = (race or m).get("circuit_short_name") or m.get("location") or m["meeting_name"]
        slug = slug_for(cname)
        if only and slug not in only:
            continue
        if not quali or (parse_ts(quali.get("date_end")) or now + 1) > now:
            continue
        data = process(m, quali)
        if not data:
            print(f"  R{round_no:02d} {slug}: no qualifying results")
            continue
        data.update({"round": round_no, "slug": slug, "name": m["meeting_name"]})
        (OUT / f"{slug}.json").write_text(json.dumps(data, separators=(",", ":")))
        pole = data["drivers"][0]
        print(f"  R{round_no:02d} {slug}: {len(data['drivers'])} drivers, pole #{pole['driverNumber']} {pole['q'][2] or pole['q'][1] or pole['q'][0]}")
        n += 1
    print(f"wrote {n} qualifying files to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
