#!/usr/bin/env python3
"""Turn the cached OpenStreetMap tiles (fetch_osm.py) into flat feature lists in local metres for
build-baku.mjs. Writes scripts/circuits/.cache/baku/{road.json,features.json}.

road.json      Baku City Circuit (OSM relation 11266687) sampled every 2 m, as [x, 0, z] for align.py
features.json  buildings (footprint + height), the Old City wall, green / paved / water areas,
               the Caspian (sea polygon from the coastline), streets, trees, landmark positions

Local frame: x = east, z = -north (metres), origin at ORIGIN. align.py fits it to GhostLap's line.
Data © OpenStreetMap contributors (ODbL).

usage: python3 -I scripts/circuits/baku/prepare.py [site]     (sites in sites.py; default baku; needs numpy + shapely)
"""
import glob
import json
import math
import sys
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, polygonize, unary_union

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT / 'scripts' / 'circuits' / '.cache'
sys.path.insert(0, str(Path(__file__).resolve().parent))
from sites import site_from_argv  # noqa: E402

SLUG, SITE = site_from_argv()
OUT = CACHE / SLUG
ORIGIN = SITE['origin']  # lon, lat
ALIGN = Path(__file__).resolve().parent / f'{SLUG}.align.json'
RACE = ROOT / 'public' / 'data' / '2026' / 'races' / f'{SLUG}.json'
# GhostLap's asphalt: full width averages TRACK_WIDTH render units, half-width clamped like trackModel.ts
TRACK_WIDTH, MIN_HALF, MAX_HALF, MARGIN = 3.2, 0.9, 2.6, 0.45
CIRCUIT_RELATION = SITE['relation']
LANDMARKS = SITE.get('landmarks', {})  # real positions; the models are placed here by build-baku.mjs

KX = math.cos(math.radians(ORIGIN[1])) * 111320.0
KY = 110574.0


def xy(lon, lat):
    return ((lon - ORIGIN[0]) * KX, -(lat - ORIGIN[1]) * KY)


def load():
    nodes, ways, rels = {}, {}, {}
    for f in sorted(glob.glob(str(CACHE / f'{SLUG}-osm' / '*.json'))):
        for e in json.load(open(f))['elements']:
            {'node': nodes, 'way': ways, 'relation': rels}[e['type']][e['id']] = e
    return nodes, ways, rels


def coords(way, nodes):
    pts = [nodes[n] for n in way.get('nodes', []) if n in nodes]
    return [xy(p['lon'], p['lat']) for p in pts]


def ring_ok(r):
    return len(r) >= 4 and r[0] == r[-1]


def height_of(t, wid):
    def num(s):
        try:
            return float(str(s).split()[0].replace(',', '.'))
        except (ValueError, IndexError):
            return None
    h = num(t.get('height', ''))
    if h:
        return h
    lv = num(t.get('building:levels', ''))
    if lv:
        return lv * 3.3 + 1.5
    kind = t.get('building', 'yes')
    if kind in ('house', 'detached', 'garage', 'garages', 'shed', 'kiosk', 'carport', 'roof', 'hut'):
        return 4.0
    # Baku's centre is mostly 3-6 storey stone blocks: vary deterministically
    return 11.0 + (wid * 2654435761 % 1000) / 1000.0 * 8.0


def track_keepout():
    """GhostLap's asphalt (plus a margin) as a polygon in local metres, or None before the first fit."""
    if not ALIGN.exists():
        return None
    a = json.load(open(ALIGN))
    race = json.load(open(RACE))
    geo = race.get('circuit') or race.get('geometry')
    pts = np.array(geo['points'], float)[:, [0, 2]]
    w = np.array(geo.get('widths') or [[0.5, 0.5]] * len(pts), float)
    E = TRACK_WIDTH / (w.sum(1).mean())
    hw = np.clip(w.max(1) * E, MIN_HALF, MAX_HALF) + MARGIN
    R = np.array(a['R'])
    F = np.diag([-1.0, 1.0]) if a['mirrorX'] else np.eye(2)
    # inverse of p = s R F (m - c) + t
    local = (np.linalg.inv(R @ F) @ ((pts - np.array(a['t'])) / a['scale']).T).T + np.array(a['cModel'])
    pieces = []
    n = len(local)
    for i in range(n):
        j = (i + 1) % n
        pieces.append(LineString([local[i], local[j]]).buffer(max(hw[i], hw[j]) / a['scale'], cap_style='round'))
    return unary_union(pieces)


def clip_polys(items, key, keep):
    out = []
    for it in items:
        try:
            poly = Polygon(it[key]).buffer(0)
        except Exception:  # noqa: BLE001 - broken OSM rings are skipped
            continue
        rest = poly.difference(keep)
        geoms = getattr(rest, 'geoms', [rest])
        for g in geoms:
            if g.is_empty or g.geom_type != 'Polygon' or g.area < 4.0:
                continue
            it2 = dict(it)
            it2[key] = [[round(a, 2), round(b, 2)] for a, b in g.exterior.coords]
            out.append(it2)
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    nodes, ways, rels = load()

    # ---- circuit
    segs = []
    if CIRCUIT_RELATION:
        refs = [m['ref'] for m in rels[CIRCUIT_RELATION]['members'] if m['type'] == 'way']
    else:  # every raceway in the area except the pit lane (align.py trims what doesn't fit)
        refs = [i for i, w in ways.items() if w.get('tags', {}).get('highway') == 'raceway'
                and 'pit' not in w['tags'].get('name', '').lower() and w['tags'].get('service') != 'pit_lane']
    for r in refs:
        if r in ways:
            c = coords(ways[r], nodes)
            if len(c) >= 2:
                segs.append(LineString(c))
    road = []
    for s in segs:
        n = max(2, int(s.length / 2.0))
        for i in range(n + 1):
            p = s.interpolate(i / n, normalized=True)
            road.append([round(p.x, 2), 0.0, round(p.y, 2)])
    json.dump(road, open(OUT / 'road.json', 'w'))

    # ---- features
    buildings, areas, roads, walls, trees = [], [], [], [], []
    green = {'grass', 'park', 'garden', 'forest', 'wood', 'meadow', 'village_green', 'recreation_ground', 'scrub', 'playground', 'pitch'}
    paved = {'parking', 'pedestrian', 'square', 'marketplace'}
    road_w = {'motorway': 18, 'trunk': 16, 'primary': 14, 'secondary': 11, 'tertiary': 9, 'unclassified': 7, 'residential': 7,
              'living_street': 6, 'service': 4.5, 'pedestrian': 6, 'primary_link': 8, 'secondary_link': 7, 'trunk_link': 8, 'footway': 2.5}

    def add_area(kind, ring):
        if ring_ok(ring):
            areas.append({'kind': kind, 'ring': [[round(a, 2), round(b, 2)] for a, b in ring]})

    for w in ways.values():
        t = w.get('tags', {})
        c = coords(w, nodes)
        if len(c) < 2:
            continue
        if 'building' in t and t.get('building') not in ('no', 'construction'):
            if ring_ok(c):
                buildings.append({'id': w['id'], 'ring': [[round(a, 2), round(b, 2)] for a, b in c], 'h': round(height_of(t, w['id']), 1),
                                  'min': height_of({'height': t.get('building:min_height', t.get('min_height', ''))}, 0) if t.get('building:min_height') or t.get('min_height') else 0.0, 'kind': t.get('building'),
                                  'roof': t.get('roof:colour') or t.get('roof:color'), 'colour': t.get('building:colour')})
            continue
        if t.get('barrier') == 'city_wall' or t.get('historic') == 'citywall':
            walls.append([[round(a, 2), round(b, 2)] for a, b in c])
            continue
        hw = t.get('highway')
        if hw == 'raceway':
            continue
        if hw in road_w and t.get('area') != 'yes':
            if hw == 'footway' and t.get('footway') in ('sidewalk', 'crossing'):
                continue
            roads.append({'w': road_w[hw], 'kind': hw, 'line': [[round(a, 2), round(b, 2)] for a, b in c]})
            continue
        lu = t.get('landuse') or t.get('leisure') or t.get('natural')
        if t.get('natural') == 'water' or t.get('amenity') == 'fountain':
            add_area('water', c)
        elif lu in green:
            add_area('green', c)
        elif t.get('amenity') in paved or t.get('place') in paved or (hw in ('pedestrian', 'footway') and t.get('area') == 'yes'):
            add_area('paved', c)
        elif t.get('natural') == 'tree_row':
            ls = LineString(c)
            n = max(1, int(ls.length / 7))
            for i in range(n + 1):
                p = ls.interpolate(i / n, normalized=True)
                trees.append([round(p.x, 2), round(p.y, 2)])

    # multipolygon buildings / areas (outer rings)
    for r in rels.values():
        t = r.get('tags', {})
        if t.get('type') != 'multipolygon':
            continue
        outers = [LineString(coords(ways[m['ref']], nodes)) for m in r['members']
                  if m['type'] == 'way' and m.get('role') == 'outer' and m['ref'] in ways and len(ways[m['ref']].get('nodes', [])) >= 2]
        if not outers:
            continue
        merged = unary_union(outers)
        for poly in polygonize(merged):
            ring = list(poly.exterior.coords)
            if 'building' in t:
                buildings.append({'id': r['id'], 'ring': [[round(a, 2), round(b, 2)] for a, b in ring], 'h': round(height_of(t, r['id']), 1),
                                  'min': 0.0, 'kind': t.get('building'), 'roof': t.get('roof:colour'), 'colour': t.get('building:colour')})
            elif (t.get('landuse') or t.get('leisure') or t.get('natural')) in green:
                add_area('green', ring)

    for n in nodes.values():
        if n.get('tags', {}).get('natural') == 'tree':
            x, z = xy(n['lon'], n['lat'])
            trees.append([round(x, 2), round(z, 2)])

    # ---- the Caspian: land / sea split by the coastline inside the tile box
    x0, z1 = xy(SITE['bbox'][0], SITE['bbox'][1])
    x1, z0 = xy(SITE['bbox'][2], SITE['bbox'][3])
    frame = box(x0, z0, x1, z1)
    coast = [LineString(coords(w, nodes)) for w in ways.values() if w.get('tags', {}).get('natural') == 'coastline' and len(w.get('nodes', [])) >= 2]
    sea = []
    if coast:
        cut = unary_union([frame.exterior] + coast)
        pieces = list(polygonize(cut))
        # OSM coastlines run with the land on the left; the sea piece is the one the circuit is not in
        circuit_pt = LineString([(p[0], p[2]) for p in road[:2]]).centroid if len(road) >= 2 else None
        for pc in pieces:
            if circuit_pt is not None and pc.contains(circuit_pt):
                continue
            if pc.area > 0.05 * frame.area:
                sea.append([[round(a, 2), round(b, 2)] for a, b in pc.exterior.coords])

    keep = track_keepout()
    if keep is not None:
        nb = len(buildings)
        buildings = clip_polys(buildings, 'ring', keep)
        areas = clip_polys(areas, 'ring', keep)
        trees = [t for t in trees if not keep.contains(Point(t))]
        print(f'cut back from the track: buildings {nb} -> {len(buildings)} pieces')
    # stadium outlines (open stands; never cut back from the track, which runs through them)
    for wid in SITE.get('stadium_ways', []):
        w = ways.get(wid)
        c = coords(w, nodes) if w else []
        if ring_ok(c):
            buildings.append({'id': wid, 'ring': [[round(a, 2), round(b, 2)] for a, b in c], 'h': 28.0, 'min': 0.0,
                              'kind': 'stadium', 'roof': None, 'colour': None})
    landmarks = {k: [round(v, 2) for v in xy(*ll)] for k, ll in LANDMARKS.items()}
    # the Flame Towers site outline (OSM way 340060268): orientation for the model, and the area its
    # OSM building blocks are removed from (the model stands there instead)
    flame = ways.get(SITE['site_way']) if SITE.get('site_way') else None
    sites = {'flame-towers': [[round(a, 2), round(b, 2)] for a, b in coords(flame, nodes)]} if flame else {}
    feats = {'sites': sites, 'origin': ORIGIN, 'frame': [x0, z0, x1, z1], 'buildings': buildings, 'areas': areas, 'roads': roads,
             'walls': walls, 'trees': trees, 'sea': sea, 'landmarks': landmarks}
    json.dump(feats, open(OUT / 'features.json', 'w'))
    print(f'road samples {len(road)}  buildings {len(buildings)}  areas {len(areas)}  roads {len(roads)}  walls {len(walls)}  '
          f'trees {len(trees)}  sea polygons {len(sea)}  landmarks {landmarks}')


if __name__ == '__main__':
    main()
