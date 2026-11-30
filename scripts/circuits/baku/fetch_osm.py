#!/usr/bin/env python3
"""Download the OpenStreetMap data (© OpenStreetMap contributors, ODbL) around the Baku City
Circuit in small tiles from the OSM API v0.6, cached in scripts/circuits/.cache/<site>-osm/.

usage: python3 -I scripts/circuits/baku/fetch_osm.py [site]     (sites in sites.py; default baku)
"""
import json
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from sites import site_from_argv  # noqa: E402

SLUG, SITE = site_from_argv()
CACHE = ROOT / 'scripts' / 'circuits' / '.cache' / f'{SLUG}-osm'
UA = 'GhostLapMapBuilder/1.0 (https://github.com/harshjha15335/GhostLap)'
# circuit (Old City, Neftchilar Ave, seafront) plus the Flame Towers hill to the west
WEST, SOUTH, EAST, NORTH = SITE['bbox']
STEP = 0.005


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    lon = WEST
    tiles = []
    while lon < EAST - 1e-9:
        lat = SOUTH
        while lat < NORTH - 1e-9:
            tiles.append((round(lon, 4), round(lat, 4), round(min(lon + STEP, EAST), 4), round(min(lat + STEP, NORTH), 4)))
            lat += STEP
        lon += STEP
    for i, (w, s, e, n) in enumerate(tiles):
        path = CACHE / f'{w}_{s}_{e}_{n}.json'
        if path.exists():
            continue
        url = f'https://api.openstreetmap.org/api/0.6/map.json?bbox={w},{s},{e},{n}'
        for attempt in range(5):
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=120) as r:
                    path.write_bytes(r.read())
                break
            except Exception as ex:  # noqa: BLE001 - network hiccups: back off and retry
                print('retry', path.name, ex)
                time.sleep(5 * (attempt + 1))
        print(f'{i + 1}/{len(tiles)} {path.name}', flush=True)
        time.sleep(1.5)


if __name__ == '__main__':
    main()
