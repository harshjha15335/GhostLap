#!/usr/bin/env python3
"""Real car positions, weather and start times for every completed 2026 race (OpenF1).

For each race bundle in public/data/2026/races/<slug>.json this writes:

  public/data/2026/races/<slug>.pos.bin   every car's real position, 2 samples per second from the
                                          race start: lap fraction along the centre line + lateral
                                          offset (see FORMAT below)
  and adds to the bundle JSON (optional fields, see src/types/index.ts):
    "positions": {"file": "<slug>.pos.bin", "hz": 2, "drivers": [...], "count": N, "halfWidthM": [...]}
    "weather":   {"rain": [[t0, t1], ...], "airTempC": x, "trackTempC": y}   race clock seconds
    "startLocal": "2026-03-29T14:00:00+09:00"                                 local race start

Positions come from OpenF1's /location feed (≈4 Hz, decimetre units), projected onto the bundle's
own centre line with the same transform fetch_2026_season.py used to build it (refitted from the
race samples, no rotation). Race clock t = 0 is the bundle's T0 (winner's lap-2 start minus their
lap-1 time), the same anchor as the lap times.

FORMAT (little endian): for each driver in "drivers" order, "count" samples of
  uint16 lap fraction (0..65535 = 0..1 of the lap)   uint8 flags (1 = no data)   int8 lateral (0.25 m)
Lateral is signed metres from the centre line, positive = right of the direction of travel (the side
GhostLap draws its pit lane), / 0.25, clamped to ±31.75 m.

usage: python3 -I scripts/fetch_positions.py [slug ...]      (needs numpy + scipy; network to api.openf1.org)
Raw responses are cached in scripts/.cache/openf1-pos/.
"""
import json
import struct
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parents[1]
RACES = ROOT / 'public' / 'data' / '2026' / 'races'
CACHE = ROOT / 'scripts' / '.cache' / 'openf1-pos'
API = 'https://api.openf1.org/v1'
HZ = 2
# a race whose samples sit further than this from the centre line (median) gets no positions
MAX_FIT_M = 5.0
UA = 'GhostLap data script (https://github.com/harshjha15335/GhostLap)'


def api(endpoint, **params):
    CACHE.mkdir(parents=True, exist_ok=True)
    key = endpoint + '_' + '_'.join(f'{k}-{v}' for k, v in sorted(params.items()))
    path = CACHE / (key.replace('/', '-').replace('>', 'gt').replace('<', 'lt').replace(':', '') + '.json')
    if path.exists():
        return json.loads(path.read_text())
    url = f'{API}/{endpoint}?' + urllib.parse.urlencode(params)
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=180) as r:
                data = json.loads(r.read())
            path.write_text(json.dumps(data))
            time.sleep(0.4)
            return data
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504):
                time.sleep(5 * (attempt + 1))
                continue
            if e.code == 401:
                sys.exit('OpenF1 refused the request (401): a live session is probably running; try again after it ends.')
            raise
        except Exception:  # noqa: BLE001 - network hiccup
            time.sleep(5 * (attempt + 1))
    raise RuntimeError(f'OpenF1 failed: {url}')


def ts(s):
    return datetime.fromisoformat(s).timestamp()


def centreline(bundle):
    pts = np.array(bundle['circuit']['points'], float)
    q = np.c_[pts[:, 0], -pts[:, 2]]  # = (x - cx) * scale, (y - cy) * scale
    seg = np.linalg.norm(np.diff(np.vstack([q, q[:1]]), axis=0), axis=1)
    cum = np.r_[0, np.cumsum(seg)]
    L = cum[-1]
    ss = np.linspace(0, L, 8000, endpoint=False)
    loop = np.vstack([q, q[:1]])
    dense = np.c_[np.interp(ss, cum, loop[:, 0]), np.interp(ss, cum, loop[:, 1])]
    tang = np.roll(dense, -1, 0) - np.roll(dense, 1, 0)
    tang /= np.linalg.norm(tang, axis=1)[:, None]
    widths = bundle['circuit'].get('widths')
    half = None
    if widths and len(widths) == len(pts):
        w = np.array(widths, float).max(1)
        half = np.interp(ss, cum[:-1], w, period=L) * 10.0  # units -> metres (1 unit ≈ 10 m)
    return dense, tang, L, half


def fit(xy, dense):
    """OpenF1 x, y -> centre-line frame: p = sc * R @ xy + t, robust ICP from the builder's bounding-box formula."""
    tree = cKDTree(dense)
    # start from the builder's own formula: the centre line spans 200 units across its larger
    # side, centred on its bounding box (robust percentiles skip pit-lane / off-track samples)
    lo, hi = np.percentile(xy, 0.5, axis=0), np.percentile(xy, 99.5, axis=0)
    dlo, dhi = dense.min(0), dense.max(0)
    s = max(dhi - dlo) / max(hi - lo)
    c = (lo + hi) / 2 - (dlo + dhi) / 2 / s
    for _ in range(30):
        p = (xy - c) * s
        d, j = tree.query(p)
        keep = d < np.percentile(d, 90)
        A, B = xy[keep], dense[j[keep]]
        Am, Bm = A.mean(0), B.mean(0)
        s = ((A - Am) * (B - Bm)).sum() / ((A - Am) ** 2).sum()
        c = Am - Bm / s
    # then allow a small rotation (Umeyama similarity): a few circuits need it
    sc, R, t = s, np.eye(2), -c * s
    for _ in range(40):
        p = sc * xy @ R.T + t
        d, j = tree.query(p)
        keep = d < np.percentile(d, 85)
        A, B = xy[keep], dense[j[keep]]
        Am, Bm = A.mean(0), B.mean(0)
        a, b = A - Am, B - Bm
        u, dd, vt = np.linalg.svd(b.T @ a / len(A))
        S = np.diag([1, np.sign(np.linalg.det(u @ vt))])
        R = u @ S @ vt
        sc = np.trace(np.diag(dd) @ S) / (a ** 2).sum(1).mean()
        t = Bm - sc * R @ Am
    d, _ = tree.query(sc * xy @ R.T + t)
    return (sc, R, t), tree, float(np.median(d))


def race_t0(bundle, laps_all):
    winner = bundle['summary']['podium'][0] if bundle['summary'].get('podium') else None
    car = next((c for c in bundle['cars'] if c['driverNumber'] == winner), None)
    lap2 = next((l for l in laps_all if l['driver_number'] == winner and l['lap_number'] == 2 and l.get('date_start')), None)
    if car and lap2 and car['laps']:
        return ts(lap2['date_start']) - car['laps'][0]
    starts = [ts(l['date_start']) for l in laps_all if l['lap_number'] == 1 and l.get('date_start')]
    return min(starts)


def process(slug):
    path = RACES / f'{slug}.json'
    bundle = json.loads(path.read_text())
    sk = bundle['summary'].get('sessionKey')
    if not sk or bundle['summary'].get('status') != 'completed':
        print(slug, 'skipped (no session / not completed)')
        return
    laps_all = api('laps', session_key=sk)
    T0 = race_t0(bundle, laps_all)
    dense, tang, L, half = centreline(bundle)
    drivers = [c['driverNumber'] for c in bundle['cars']]
    # race end: last car's cumulative time + 2 minutes (cool-down lap)
    end = max(sum(c['laps']) for c in bundle['cars'] if c['laps']) + 120
    n = int(end * HZ) + 1
    raw = {}
    for dn in drivers:
        rows = api('location', session_key=sk, driver_number=dn)
        R = np.array([[ts(r['date']) - T0, r['x'], r['y']] for r in rows if (r['x'] or r['y'])], float)
        if len(R):
            R = R[(R[:, 0] >= -5) & (R[:, 0] <= end + 5)]
        raw[dn] = R
    allxy = np.vstack([r[:, 1:] for r in raw.values() if len(r)])
    if len(allxy) < 1000:
        print(slug, 'no location data')
        return
    (sc, rot, tr), tree, med = fit(allxy, dense)
    if med * 10 > MAX_FIT_M:
        print(f'{slug}: fit median {med * 10:.1f} m is too far off the centre line; no positions written')
        bundle.pop('positions', None)
        (RACES / f'{slug}.pos.bin').unlink(missing_ok=True)
        path.write_text(json.dumps(bundle, separators=(',', ':')))
        return
    blob = bytearray()
    for dn in drivers:
        R = raw[dn]
        frac = np.zeros(n, np.uint16)
        flags = np.ones(n, np.uint8)
        lat = np.zeros(n, np.int8)
        if len(R) >= 2:
            t = np.arange(n) / HZ
            ok = (t >= R[0, 0]) & (t <= R[-1, 0])
            # nearest real sample within 1 s, positions interpolated in the plane
            gap = np.interp(t, R[:, 0], np.r_[np.diff(R[:, 0]), 0])
            px = np.interp(t, R[:, 0], R[:, 1])
            py = np.interp(t, R[:, 0], R[:, 2])
            ok &= gap < 2.0
            p = sc * np.c_[px, py] @ rot.T + tr
            d, j = tree.query(p)
            off = p - dense[j]
            lat_units = off[:, 0] * -tang[j, 1] + off[:, 1] * tang[j, 0]
            # lat_units is left of travel; store right-positive metres (checked: pit-lane samples come out +)
            lat_m = -lat_units * 10.0
            frac[ok] = np.round(j[ok] / len(dense) * 65535).astype(np.uint16)
            lat[ok] = np.clip(np.round(lat_m[ok] / 0.25), -127, 127).astype(np.int8)
            flags[ok] = 0
        for k in range(n):
            blob += struct.pack('<HBb', int(frac[k]), int(flags[k]), int(lat[k]))
    (RACES / f'{slug}.pos.bin').write_bytes(bytes(blob))

    # weather: rain windows on the race clock
    rain, air, track = [], [], []
    cur = None
    for w in sorted(api('weather', session_key=sk), key=lambda w: w['date']):
        t = ts(w['date']) - T0
        if t < -600 or t > end:
            continue
        air.append(w.get('air_temperature'))
        track.append(w.get('track_temperature'))
        wet = bool(w.get('rainfall'))
        if wet and cur is None:
            cur = [max(0.0, t), t]
        elif wet:
            cur[1] = t
        elif cur is not None:
            rain.append([round(cur[0], 1), round(t, 1)])
            cur = None
    if cur is not None:
        rain.append([round(cur[0], 1), round(end, 1)])
    sess = api('sessions', session_key=sk)
    start_local = None
    if sess:
        off = sess[0].get('gmt_offset') or '00:00:00'
        sign = -1 if off.startswith('-') else 1
        hh, mm, *_ = [int(x) for x in off.lstrip('-').split(':')]
        local = datetime.fromtimestamp(ts(sess[0]['date_start']) + sign * (hh * 3600 + mm * 60))
        start_local = local.strftime('%Y-%m-%dT%H:%M:%S') + f"{'-' if sign < 0 else '+'}{hh:02d}:{mm:02d}"
    mean = lambda v: round(float(np.mean([x for x in v if x is not None])), 1) if any(x is not None for x in v) else None
    bundle['positions'] = {'file': f'{slug}.pos.bin', 'hz': HZ, 'drivers': drivers, 'count': n,
                           'fitMedianM': round(med * 10, 2)}
    bundle['weather'] = {'rain': rain, 'airTempC': mean(air), 'trackTempC': mean(track)}
    if start_local:
        bundle['startLocal'] = start_local
    path.write_text(json.dumps(bundle, separators=(',', ':')))
    print(f'{slug}: {len(drivers)} cars x {n} samples, fit median {med * 10:.2f} m, rain {rain}, start {start_local}')


def main():
    slugs = sys.argv[1:] or sorted(p.stem for p in RACES.glob('*.json'))
    for slug in slugs:
        process(slug)


if __name__ == '__main__':
    main()
