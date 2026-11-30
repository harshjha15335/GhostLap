// Build Baku City Circuit's surroundings from real OpenStreetMap data (© OpenStreetMap
// contributors, ODbL) plus two CC-BY landmark models, in GhostLap's frame.
//
//   python3 -I scripts/circuits/baku/fetch_osm.py      # OSM tiles -> scripts/circuits/.cache/baku-osm
//   python3 -I scripts/circuits/baku/prepare.py        # -> .cache/baku/{road,features}.json
//   python3 -I scripts/circuits/sketchfab/align.py scripts/circuits/.cache/baku/road.json \
//       public/data/2026/races/baku.json scripts/circuits/baku/baku.align.json
//   python3 -I scripts/circuits/baku/prepare.py        # again: cuts buildings back from the asphalt
//   node scripts/circuits/baku/build-baku.mjs          # -> reel-studio/public/models/baku-city.glb
//   node scripts/circuits/baku/build-baku.mjs <site>   # other sites (sites.py): the website's cartoon
//        scenery, flat colours + cel shading -> public/models/circuits/<site>/<site>-{high,low}.glb
//        (same steps first: fetch_osm.py <site>, prepare.py <site>, align.py, prepare.py <site>)
//
// The model is for the Baku reel (reel-studio), not the website.
//
// Every building stands on its real footprint at its OSM height (or floors x 3.3 m), with a stone,
// plaster, glass or Old City facade; parks, squares, fountains, streets, the Old City wall, trees and
// the Caspian follow the map. The Flame Towers and the Maiden Tower are separate models placed at
// their real positions. Heights follow GhostLap's racing line (the same fit and warp as the Sketchfab
// circuits), so the model's streets lie under the app's asphalt.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import * as THREE from 'three';
import { Document } from '@gltf-transform/core';
import { dedup, mergeDocuments, meshopt, prune, unpartition, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { makeIO } from '../../models/lib/load.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.join(HERE, '..', '..', '..');
const LODS_ALL = ['high', 'low'];
const args = process.argv.slice(2);
const SITE_FLAG = args.indexOf('--site');
if (SITE_FLAG >= 0) args.splice(SITE_FLAG, 1);
const SLUG = args[0] && !LODS_ALL.includes(args[0]) ? args.shift() : 'baku';
/** every site but Baku is website scenery in the cartoon style (Baku's model is the reel's) */
const CARTOON = SLUG !== 'baku' || SITE_FLAG >= 0; // `baku --site`: the website's cartoon Baku
const FEATS = JSON.parse(fs.readFileSync(path.join(ROOT, `scripts/circuits/.cache/${SLUG}/features.json`), 'utf8'));
const FIT = JSON.parse(fs.readFileSync(path.join(HERE, `${SLUG}.align.json`), 'utf8'));
const OUT = CARTOON ? path.join(ROOT, 'public/models/circuits', SLUG) : path.join(ROOT, 'reel-studio/public/models');
/**
 * Painted run-off by site, from photos: Miami's corners are run off in turquoise paint
 * (Commons "Circuito Internacional de Miami.jnp.jpg", CC0). Drawn on the outside of corners.
 */
const RUNOFF = { miami: '#3fc1c9' };
/** cartoon building walls: light, slightly warm neutrals (OSM building:colour wins when tagged) */
const CARTOON_WALLS = ['#f3ead9', '#e9dcc4', '#f6f1e7', '#dcd3c3', '#e4e8ea', '#efe2cf'];
/**
 * Per-site looks taken from race photos (Wikimedia Commons, "Formula 1 2026 Azerbaijan Grand Prix"
 * series, CC BY 4.0, Press Service of the President of Azerbaijan): Baku is a cream / sandstone
 * stone city, its track lined with grey concrete walls wrapped in purple / navy sponsor banners
 * under tall catch fencing.
 */
const SITE_LOOK = {
  baku: {
    walls: ['#eadfc8', '#e2d3b5', '#d9c7a3', '#f1e9d8', '#cdb991', '#e8dcc0'],
    glass: '#3f78b5', // towers over 45 m (the Hilton by the start line, Port Baku, SOCAR) are blue glass
    barrier: { concrete: '#a7a9ac', wrap: ['#3b2463', '#1f2b5c', '#3b2463', '#5b1f3d'], fence: '#8e9399' },
  },
};
// Miami: navy / turquoise sponsor wraps under catch fencing (f1miamigp.com and formula1.com race photos)
SITE_LOOK.miami = { barrier: { concrete: '#d9dde2', wrap: ['#1c2c66', '#27b3c2', '#1c2c66', '#f2f4f7'], fence: '#9aa1a8' } };
// Mexico City: the stadium section (Estadio GNP Seguros, OSM way 1315412542) is a tall dark seating bowl
// with a yellow sponsor band along its front (formula1.com 2026 Mexico race photo)
const FORO_SOL = { h: 28, seats: '#3a3e46', band: '#f2c200' };
// the bowl outline plus its three grandstand blocks (OSM roof:colour says chocolate; the photo shows dark seating)
SITE_LOOK['mexico-city'] = {
  stadiums: { 1315412542: FORO_SOL, 1315400018: { ...FORO_SOL, h: 17 }, 1315400019: { ...FORO_SOL, h: 15 }, 377679562: { ...FORO_SOL, h: 17 } },
};
const LOOK = SITE_LOOK[SLUG] ?? {};
const LANDMARK_SRC = path.join(ROOT, 'scripts/circuits/source/baku-landmarks');

/** Everything sits this far under the racing line's height so the app's asphalt always wins. */
const SINK = 0.06;
const S = FIT.scale; // render units per metre
const FLOOR_M = 3.3;
const BAY_M = 3.6;

// ---------------------------------------------------------------- placement (local metres -> GhostLap)

const [[r00, r01], [r10, r11]] = FIT.R;
const F = FIT.mirrorX ? -1 : 1;
const ctrl = FIT.controls;
const R2 = (FIT.warpRadius / 2) ** 2;

function warp(x, z) {
  let sw = 0, dx = 0, dy = 0, dz = 0;
  for (const c of ctrl) {
    const d2 = (c[0] - x) ** 2 + (c[1] - z) ** 2;
    const w = 1 / (d2 + R2) ** 2;
    sw += w;
    dx += w * c[2];
    dy += w * c[3];
    dz += w * c[4];
  }
  return [dx / sw, dy / sw, dz / sw];
}
/** local (x east, z south) metres -> GhostLap [x, groundY, z] */
const cache = new Map();
function place(lx, lz) {
  const key = `${lx.toFixed(1)},${lz.toFixed(1)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const ax = F * (lx - FIT.cModel[0]), az = lz - FIT.cModel[1];
  const x = S * (r00 * ax + r01 * az) + FIT.t[0];
  const z = S * (r10 * ax + r11 * az) + FIT.t[1];
  const [dx, dy, dz] = warp(x, z);
  const out = [x + dx, FIT.yb + dy - SINK, z + dz];
  cache.set(key, out);
  return out;
}

// ---------------------------------------------------------------- geometry buffers

class Geo {
  constructor() {
    this.P = [];
    this.N = [];
    this.C = [];
    this.UV = [];
    this.I = [];
  }
  vert(p, n, c = [1, 1, 1], uv = [0, 0]) {
    this.P.push(p[0], p[1], p[2]);
    this.N.push(n[0], n[1], n[2]);
    this.C.push(c[0], c[1], c[2]);
    this.UV.push(uv[0], uv[1]);
    return this.P.length / 3 - 1;
  }
  tri(a, b, c) {
    this.I.push(a, b, c);
  }
  get count() {
    return this.P.length / 3;
  }
}

const hex = (h) => {
  const c = new THREE.Color(h);
  return [c.r, c.g, c.b];
};
const jitter = (c, id, amt = 0.06) => {
  const k = 1 + ((((id * 2654435761) >>> 0) % 1000) / 1000 - 0.5) * 2 * amt;
  return c.map((v) => Math.min(1, v * k));
};

/** OSM colour tag -> rgb, or null when it isn't a colour three.js understands */
function safeHex(h) {
  try {
    const c = new THREE.Color();
    c.setStyle(String(h).trim(), THREE.SRGBColorSpace);
    return [c.r, c.g, c.b];
  } catch {
    return null;
  }
}

/** Flat polygon (local ring) at height yOf(x, z) + lift; colour per vertex. */
function flatPoly(g, ring, color, lift, yOf = null, holes = []) {
  const pts = ring.slice(0, ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1] ? -1 : undefined);
  if (pts.length < 3) return;
  const contour = pts.map((p) => new THREE.Vector2(p[0], p[1]));
  const hv = holes.map((h) => h.map((p) => new THREE.Vector2(p[0], p[1])));
  let tris;
  try {
    tris = THREE.ShapeUtils.triangulateShape(contour, hv);
  } catch {
    return;
  }
  const all = [...pts, ...holes.flat()];
  const base = g.count;
  for (const p of all) {
    const q = place(p[0], p[1]);
    g.vert([q[0], (yOf ? yOf(q) : q[1]) + lift, q[2]], [0, 1, 0], color);
  }
  for (const t of tris) g.tri(base + t[0], base + t[2], base + t[1]);
}

/** Ribbon along a local polyline, `w` metres wide. */
function ribbon(g, line, w, color, lift) {
  const half = (w / 2) * S;
  const P = line.map((p) => place(p[0], p[1]));
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1];
    let tx = b[0] - a[0], tz = b[2] - a[2];
    const l = Math.hypot(tx, tz) || 1;
    tx /= l;
    tz /= l;
    const nx = -tz * half, nz = tx * half;
    const v0 = g.vert([a[0] + nx, a[1] + lift, a[2] + nz], [0, 1, 0], color);
    const v1 = g.vert([a[0] - nx, a[1] + lift, a[2] - nz], [0, 1, 0], color);
    const v2 = g.vert([b[0] + nx, b[1] + lift, b[2] + nz], [0, 1, 0], color);
    const v3 = g.vert([b[0] - nx, b[1] + lift, b[2] - nz], [0, 1, 0], color);
    g.tri(v0, v2, v1);
    g.tri(v1, v2, v3);
  }
}

// ---------------------------------------------------------------- facade textures (one bay x one floor, tiled)

async function tile(style) {
  const W = 64, H = 64;
  const px = Buffer.alloc(W * H * 4);
  const put = (x, y, c, a = 255) => {
    const k = (y * W + x) * 4;
    px[k] = c[0];
    px[k + 1] = c[1];
    px[k + 2] = c[2];
    px[k + 3] = a;
  };
  const rgb = (h) => hex(h).map((v) => Math.round(v * 255));
  const noise = (x, y) => ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 17) - 8;
  const S0 = {
    limestone: { wall: '#d9c6a0', win: '#3a4450', frame: '#efe3c8', win0: [18, 10, 46, 52], arch: true },
    plaster: { wall: '#e7ddcb', win: '#475463', frame: '#f6f0e4', win0: [16, 14, 48, 50], arch: false },
    old: { wall: '#c8ad80', win: '#3b3128', frame: '#d9c29a', win0: [26, 22, 38, 46], arch: true },
    glass: { wall: '#7f9db3', win: '#5d7d95', frame: '#c9d6df', win0: [4, 4, 60, 60], arch: false },
  }[style];
  const wall = rgb(S0.wall), win = rgb(S0.win), frame = rgb(S0.frame);
  const [x0, y0, x1, y1] = S0.win0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let c = wall;
      const inWin = x >= x0 && x < x1 && y >= y0 && y < y1;
      const archCut = S0.arch && y < y0 + (x1 - x0) / 2 && Math.hypot(x - (x0 + x1) / 2, y - (y0 + (x1 - x0) / 2)) > (x1 - x0) / 2;
      if (inWin && !archCut) c = win;
      else if (x >= x0 - 2 && x < x1 + 2 && y >= y1 && y < y1 + 3) c = frame; // sill
      if (style === 'glass' && (x < 2 || y < 2)) c = frame; // mullions
      const n = noise(x, y) * (style === 'glass' ? 0.3 : 1);
      put(x, H - 1 - y, c.map((v) => Math.max(0, Math.min(255, v + n))));
    }
  return new Uint8Array(await sharp(px, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 88 }).toBuffer());
}

// ---------------------------------------------------------------- build

const SITE = FEATS.sites?.['flame-towers'] ?? null;
function inside(ring, x, z) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
const centroid = (ring) => ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]);
const MAIDEN = FEATS.landmarks?.['maiden-tower'] ?? null;

function styleOf(b) {
  const [cx, cz] = centroid(b.ring);
  const dOld = MAIDEN ? Math.hypot(cx - MAIDEN[0], cz - MAIDEN[1]) : Infinity;
  if (b.h > 45) return 'glass';
  if (dOld < 330 && b.h < 16) return 'old'; // İçərişəhər: low sandstone houses inside the walls
  return (b.id * 7) % 10 < 7 ? 'limestone' : 'plaster';
}

async function build(lod) {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene('baku');
  const mesh = doc.createMesh('baku');
  scene.addChild(doc.createNode('baku').setMesh(mesh));

  const vc = (name, rough = 0.95) => doc.createMaterial(name).setBaseColorFactor([1, 1, 1, 1]).setMetallicFactor(0).setRoughnessFactor(rough);
  const geos = {};
  const want = (name) => (geos[name] ??= new Geo());

  // ground: a grid over the whole map, paving colour; under the sea it drops below the water
  const [fx0, fz0, fx1, fz1] = FEATS.frame;
  const sea = FEATS.sea[0] ?? null;
  const coastY = (() => {
    if (!sea) return null;
    let m = Infinity;
    for (const p of sea) m = Math.min(m, place(p[0], p[1])[1]);
    return m - 0.2;
  })();
  {
    const g = want('ground');
    const step = lod === 'high' ? 25 : 45;
    const nx = Math.ceil((fx1 - fx0) / step), nz = Math.ceil((fz1 - fz0) / step);
    const col = hex('#cfc6b4');
    const idx = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const lx = fx0 + i * step, lz = fz0 + j * step;
        const q = place(lx, lz);
        const y = sea && inside(sea, lx, lz) ? Math.min(q[1] - 0.1, coastY - 0.4) : q[1] - 0.1;
        idx.push(g.vert([q[0], y, q[2]], [0, 1, 0], jitter(col, i * 131 + j, 0.03)));
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = idx[j * (nx + 1) + i], b = a + 1, c = a + nx + 1, d = c + 1;
        g.tri(a, c, b);
        g.tri(b, c, d);
      }
  }
  if (sea) flatPoly(want('sea'), sea, [1, 1, 1], 0, () => coastY);

  // areas: parks, squares, fountains
  const AREA = { green: ['#7fa35a', 0.02], paved: ['#ddd3bf', 0.025], water: ['#3d78a8', 0.03] };
  for (const a of FEATS.areas) {
    const [c, lift] = AREA[a.kind];
    flatPoly(want(a.kind === 'water' ? 'pond' : 'areas'), a.ring, jitter(hex(c), a.ring.length, 0.05), lift);
  }

  // streets (the circuit itself is drawn by the app)
  for (const r of FEATS.roads) {
    if (lod === 'low' && (r.kind === 'footway' || r.kind === 'service')) continue;
    const c = r.kind === 'footway' || r.kind === 'pedestrian' ? hex('#d8cdb6') : hex('#5a5d62');
    ribbon(want('roads'), r.line, r.w, c, r.kind === 'footway' ? 0.035 : 0.04);
  }

  // buildings
  const roofCol = { limestone: '#b9a888', plaster: '#a8a090', old: '#b59b72', glass: '#6f8191' };
  let nb = 0;
  for (const b of FEATS.buildings) {
    const [cx, cz] = centroid(b.ring);
    if (SITE && inside(SITE, cx, cz)) continue; // the Flame Towers model stands here
    if (MAIDEN && Math.hypot(cx - MAIDEN[0], cz - MAIDEN[1]) < 12) continue; // and the Maiden Tower here
    let ring = b.ring.slice(0, -1);
    if (ring.length < 3) continue;
    // outward winding (counter-clockwise in x/z with z pointing south)
    let area = 0;
    for (let i = 0; i < ring.length; i++) {
      const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % ring.length];
      area += x0 * z1 - x1 * z0;
    }
    if (area < 0) ring = ring.reverse();
    if (Math.abs(area) / 2 < 6) continue;
    if (lod === 'low' && Math.abs(area) / 2 < 40 && b.h < 8) continue;
    const stadium = LOOK.stadiums?.[b.id];
    if (stadium) {
      // open bowl: stepped stands around the outline, no roof (the track runs through it)
      const g2 = want('bwalls');
      const Qs = ring.map((p) => place(p[0], p[1]));
      const cx2 = Qs.reduce((a, q) => a + q[0], 0) / Qs.length, cz2 = Qs.reduce((a, q) => a + q[2], 0) / Qs.length;
      const base2 = Math.min(...Qs.map((q) => q[1])) - 0.05;
      const H = stadium.h * S, seats = hex(stadium.seats), band = hex(stadium.band);
      for (let i = 0; i < Qs.length; i++) {
        const a = Qs[i], c = Qs[(i + 1) % Qs.length];
        // outer wall up to H, then a slope down towards the middle (the seating), band at the front edge
        const inA = [a[0] + (cx2 - a[0]) * 0.22, base2 + H * 0.08, a[2] + (cz2 - a[2]) * 0.22];
        const inC = [c[0] + (cx2 - c[0]) * 0.22, base2 + H * 0.08, c[2] + (cz2 - c[2]) * 0.22];
        const quad = (p0, p1, p2, p3, col) => {
          const v = [p0, p1, p2, p3].map((q) => g2.vert(q, [0, 1, 0], col));
          g2.tri(v[0], v[1], v[2]);
          g2.tri(v[0], v[2], v[3]);
        };
        quad([a[0], base2, a[2]], [c[0], base2, c[2]], [c[0], base2 + H, c[2]], [a[0], base2 + H, a[2]], seats);
        quad([a[0], base2 + H, a[2]], [c[0], base2 + H, c[2]], inC, inA, seats);
        quad(inA, inC, [inC[0], base2, inC[2]], [inA[0], base2, inA[2]], band);
      }
      nb++;
      continue;
    }
    const style = styleOf(b);
    const g = want(CARTOON ? 'bwalls' : `walls-${style}`);
    const wallC = CARTOON ? (b.colour ? safeHex(b.colour) : null) ?? (LOOK.glass && b.h > 45 ? jitter(hex(LOOK.glass), b.id, 0.06) : null) ?? jitter(hex((LOOK.walls ?? CARTOON_WALLS)[b.id % (LOOK.walls ?? CARTOON_WALLS).length]), b.id, 0.04) : [1, 1, 1];
    const Q = ring.map((p) => place(p[0], p[1]));
    const base = Math.min(...Q.map((q) => q[1])) - 0.05;
    const hM = Math.max(3, b.h - (b.min || 0));
    const y0 = base + (b.min || 0) * S, y1 = y0 + hM * S;
    let u = 0;
    for (let i = 0; i < Q.length; i++) {
      const a = Q[i], c = Q[(i + 1) % Q.length];
      const segM = Math.hypot(ring[(i + 1) % ring.length][0] - ring[i][0], ring[(i + 1) % ring.length][1] - ring[i][1]);
      let nx = c[2] - a[2], nz = -(c[0] - a[0]);
      const l = Math.hypot(nx, nz) || 1;
      nx /= l;
      nz /= l;
      const u1 = u + segM / BAY_M, v1 = hM / FLOOR_M;
      const v0 = g.vert([a[0], y0, a[2]], [nx, 0, nz], wallC, [u, 0]);
      const vB = g.vert([c[0], y0, c[2]], [nx, 0, nz], wallC, [u1, 0]);
      const vT = g.vert([c[0], y1, c[2]], [nx, 0, nz], wallC, [u1, v1]);
      const vA = g.vert([a[0], y1, a[2]], [nx, 0, nz], wallC, [u, v1]);
      g.tri(v0, vB, vT);
      g.tri(v0, vT, vA);
      u = u1;
    }
    const rc = (b.roof ? safeHex(b.roof) : null) ?? (CARTOON ? jitter(hex('#c9c2b6'), b.id, 0.08) : jitter(hex(roofCol[style]), b.id, 0.08));
    flatPoly(want('roofs'), [...ring, ring[0]], rc, 0, () => y1);
    nb++;
  }

  // the Old City wall: 9 m sandstone, 3 m thick, along its OSM line
  for (const line of FEATS.walls) {
    const g = want('walls-old');
    const half = 1.5 * S, hgt = 9 * S;
    const P = line.map((p) => place(p[0], p[1]));
    let u = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1];
      let tx = b[0] - a[0], tz = b[2] - a[2];
      const l = Math.hypot(tx, tz) || 1;
      tx /= l;
      tz /= l;
      const nx = -tz, nz = tx;
      const du = l / S / BAY_M;
      for (const side of [1, -1]) {
        const ox = nx * half * side, oz = nz * half * side;
        const y0 = Math.min(a[1], b[1]) - 0.05;
        const q0 = g.vert([a[0] + ox, y0, a[2] + oz], [nx * side, 0, nz * side], [1, 1, 1], [u, 0]);
        const q1 = g.vert([b[0] + ox, y0, b[2] + oz], [nx * side, 0, nz * side], [1, 1, 1], [u + du, 0]);
        const q2 = g.vert([b[0] + ox, b[1] + hgt, b[2] + oz], [nx * side, 0, nz * side], [1, 1, 1], [u + du, 9 / FLOOR_M]);
        const q3 = g.vert([a[0] + ox, a[1] + hgt, a[2] + oz], [nx * side, 0, nz * side], [1, 1, 1], [u, 9 / FLOOR_M]);
        if (side > 0) {
          g.tri(q0, q2, q1);
          g.tri(q0, q3, q2);
        } else {
          g.tri(q0, q1, q2);
          g.tri(q0, q2, q3);
        }
      }
      // wall walk on top
      const top = want('roofs');
      const t0 = top.vert([a[0] + nx * half, a[1] + hgt, a[2] + nz * half], [0, 1, 0], hex('#b8a079'));
      const t1 = top.vert([a[0] - nx * half, a[1] + hgt, a[2] - nz * half], [0, 1, 0], hex('#b8a079'));
      const t2 = top.vert([b[0] + nx * half, b[1] + hgt, b[2] + nz * half], [0, 1, 0], hex('#b8a079'));
      const t3 = top.vert([b[0] - nx * half, b[1] + hgt, b[2] - nz * half], [0, 1, 0], hex('#b8a079'));
      top.tri(t0, t2, t1);
      top.tri(t1, t2, t3);
      u += du;
    }
  }

  // trees: OSM trees and tree rows, plus planting in parks (Seaside Boulevard is full of them)
  const trees = [...FEATS.trees];
  let seed = 1;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  for (const a of FEATS.areas) {
    if (a.kind !== 'green') continue;
    const xs = a.ring.map((p) => p[0]), zs = a.ring.map((p) => p[1]);
    const ax0 = Math.min(...xs), ax1 = Math.max(...xs), az0 = Math.min(...zs), az1 = Math.max(...zs);
    const n = Math.min(60, Math.floor(((ax1 - ax0) * (az1 - az0)) / (lod === 'high' ? 260 : 700)));
    for (let k = 0; k < n; k++) {
      const x = ax0 + rnd() * (ax1 - ax0), z = az0 + rnd() * (az1 - az0);
      if (inside(a.ring, x, z)) trees.push([x, z]);
    }
  }
  {
    const crown = new THREE.IcosahedronGeometry(1, lod === 'high' ? 1 : 0).toNonIndexed();
    const g = want('trees');
    const greens = ['#4e7d34', '#5c8a3a', '#46703a', '#6b9440'].map(hex);
    for (const [k, t] of trees.entries()) {
      const q = place(t[0], t[1]);
      const hM = 6 + (k % 5), r = (2.2 + (k % 3) * 0.5) * S;
      const trunk = hex('#6b4d34');
      // trunk: a thin box
      const tw = 0.25 * S, th = hM * 0.45 * S;
      for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const ox = dx * tw, oz = dz * tw, px = -dz * tw, pz = dx * tw;
        const a = g.vert([q[0] + ox + px, q[1], q[2] + oz + pz], [dx, 0, dz], trunk);
        const b = g.vert([q[0] + ox - px, q[1], q[2] + oz - pz], [dx, 0, dz], trunk);
        const c = g.vert([q[0] + ox - px, q[1] + th, q[2] + oz - pz], [dx, 0, dz], trunk);
        const d = g.vert([q[0] + ox + px, q[1] + th, q[2] + oz + pz], [dx, 0, dz], trunk);
        g.tri(a, c, b);
        g.tri(a, d, c);
      }
      const col = greens[k % greens.length];
      const pos = crown.getAttribute('position');
      const base = g.count;
      const cy = q[1] + th + r * 0.8;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        g.vert([q[0] + x * r, cy + y * r * 1.1, q[2] + z * r], [x, y, z], col);
      }
      for (let i = 0; i < pos.count; i += 3) g.tri(base + i, base + i + 1, base + i + 2);
    }
  }

  // barriers + catch fencing along both track edges (render frame), where photos show them
  if (CARTOON && LOOK.barrier) {
    const race = JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/2026/races/${SLUG}.json`), 'utf8'));
    const pts = race.circuit.points;
    const W = race.circuit.widths;
    const n = pts.length;
    const mean = W.reduce((a, w) => a + w[0] + w[1], 0) / n;
    const E = 3.2 / mean; // the app's asphalt: mean full width 3.2 units (trackModel.ts)
    const hw = (w) => Math.min(2.6, Math.max(0.9, w * E));
    const g = want('roads');
    const conc = hex(LOOK.barrier.concrete), fence = hex(LOOK.barrier.fence);
    const wraps = LOOK.barrier.wrap.map(hex);
    const H0 = 0.12, H1 = 0.3, H2 = 0.72; // concrete, wrapped band, fence top (render units)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      for (const side of [-1, 1]) {
        const off = (q) => {
          const p0 = pts[q], p1 = pts[(q + 1) % n];
          let tx = p1[0] - p0[0], tz = p1[2] - p0[2];
          const l = Math.hypot(tx, tz) || 1;
          // right of travel = (-tz, tx) in render x/z
          const r = side > 0 ? hw(W[q][1]) : hw(W[q][0]);
          const d = r + 0.35;
          return [p0[0] + (-tz / l) * d * side, p0[1] - 0.06, p0[2] + (tx / l) * d * side, tx / l, tz / l];
        };
        const a = off(i), b = off(j);
        const nx = -side * -a[4], nz = -side * a[3]; // facing the track
        const band = (y0, y1, c) => {
          const v0 = g.vert([a[0], a[1] + y0, a[2]], [nx, 0, nz], c), v1 = g.vert([b[0], b[1] + y0, b[2]], [nx, 0, nz], c);
          const v2 = g.vert([b[0], b[1] + y1, b[2]], [nx, 0, nz], c), v3 = g.vert([a[0], a[1] + y1, a[2]], [nx, 0, nz], c);
          g.tri(v0, v1, v2);
          g.tri(v0, v2, v3);
        };
        band(0, H0, conc);
        band(H0, H1, wraps[Math.floor(i / 9) % wraps.length]);
        // catch fence: posts every few points + top rail (the mesh itself would hide the cars)
        if (i % 3 === 0) {
          const w = 0.03;
          for (const [dx, dz] of [[w, 0], [0, w], [-w, 0], [0, -w]]) {
            const v0 = g.vert([a[0] + dx, a[1] + H1, a[2] + dz], [dx, 0, dz], fence);
            const v1 = g.vert([a[0] + dx, a[1] + H2, a[2] + dz], [dx, 0, dz], fence);
            const v2 = g.vert([a[0] - dz, a[1] + H2, a[2] + dx], [dx, 0, dz], fence);
            const v3 = g.vert([a[0] - dz, a[1] + H1, a[2] + dx], [dx, 0, dz], fence);
            g.tri(v0, v1, v2);
            g.tri(v0, v2, v3);
          }
        }
        band(H2 - 0.03, H2, fence);
      }
    }
  }

  // painted run-off on the outside of corners (render frame, from the race's own centre line)
  if (RUNOFF[SLUG]) {
    const race = JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/2026/races/${SLUG}.json`), 'utf8'));
    const pts = race.circuit.points;
    const n = pts.length;
    const g = want('areas');
    const col = hex(RUNOFF[SLUG]);
    const inner = 2.0, outer = 3.6; // render units from the centre line (asphalt is ~1.6)
    const turn = (i) => {
      const a = pts[(i - 3 + n) % n], b = pts[i], c = pts[(i + 3) % n];
      return (b[0] - a[0]) * (c[2] - b[2]) - (b[2] - a[2]) * (c[0] - b[0]);
    };
    for (let i = 0; i < n; i++) {
      const k = turn(i);
      if (Math.abs(k) < 0.9) continue; // straights: no run-off band
      const j = (i + 1) % n;
      const quad = [];
      for (const q of [i, j]) {
        const p0 = pts[q], p1 = pts[(q + 1) % n];
        let tx = p1[0] - p0[0], tz = p1[2] - p0[2];
        const l = Math.hypot(tx, tz) || 1;
        tx /= l;
        tz /= l;
        // outside of the corner: opposite the turn direction
        const side = k > 0 ? -1 : 1;
        const nx = -tz * side, nz = tx * side;
        const y = p0[1] - 0.03;
        quad.push([p0[0] + nx * inner, y, p0[2] + nz * inner], [p0[0] + nx * outer, y, p0[2] + nz * outer]);
      }
      const v = quad.map((q) => g.vert(q, [0, 1, 0], col));
      g.tri(v[0], v[2], v[1]);
      g.tri(v[1], v[2], v[3]);
    }
  }

  // materials + primitives
  const facade = {};
  for (const s of CARTOON ? [] : ['limestone', 'plaster', 'old', 'glass']) {
    const tex = doc.createTexture(`facade-${s}`).setImage(await tile(s)).setMimeType('image/webp');
    facade[s] = doc
      .createMaterial(`facade-${s}`)
      .setBaseColorTexture(tex)
      .setMetallicFactor(s === 'glass' ? 0.2 : 0)
      .setRoughnessFactor(s === 'glass' ? 0.35 : 0.9);
  }
  const mats = {
    ground: vc('ground'),
    areas: vc('areas'),
    roads: vc('roads', 0.85),
    roofs: vc('roofs'),
    trees: vc('trees'),
    bwalls: vc('bwalls', 0.9),
    pond: doc.createMaterial('pond').setBaseColorFactor([0.24, 0.47, 0.66, 1]).setRoughnessFactor(0.25).setMetallicFactor(0),
    sea: doc.createMaterial('water').setBaseColorFactor([0.1, 0.3, 0.45, 1]).setRoughnessFactor(0.3).setMetallicFactor(0),
  };
  let tris = 0;
  for (const [name, g] of Object.entries(geos)) {
    if (!g.I.length) continue;
    const mat = name.startsWith('walls-') ? facade[name.slice(6)] : mats[name];
    const prim = doc.createPrimitive().setMaterial(mat);
    const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buffer);
    prim.setAttribute('POSITION', acc('VEC3', new Float32Array(g.P)));
    prim.setAttribute('NORMAL', acc('VEC3', new Float32Array(g.N)));
    if (name.startsWith('walls-')) prim.setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(g.UV)));
    else if (!['pond', 'sea'].includes(name)) prim.setAttribute('COLOR_0', acc('VEC3', new Float32Array(g.C)));
    prim.setIndices(acc('SCALAR', g.count > 65535 ? new Uint32Array(g.I) : new Uint16Array(g.I)));
    mesh.addPrimitive(prim);
    tris += g.I.length / 3;
  }

  // landmarks: their own models, scaled to real height, at their real spots
  const io = await makeIO();
  async function landmark(dir, heightM, at, yawRad) {
    const src = await io.read(path.join(LANDMARK_SRC, dir, 'scene.gltf'));
    const box = new THREE.Box3();
    const v = [0, 0, 0];
    for (const n of src.getRoot().listNodes()) {
      const m = n.getMesh();
      if (!m) continue;
      const M = new THREE.Matrix4().fromArray(n.getWorldMatrix());
      for (const p of m.listPrimitives()) {
        const P = p.getAttribute('POSITION');
        for (let i = 0; i < P.getCount(); i++) box.expandByPoint(new THREE.Vector3(...P.getElement(i, v)).applyMatrix4(M));
      }
    }
    const size = box.getSize(new THREE.Vector3());
    const k = (heightM * S) / size.y;
    const q = place(at[0], at[1]);
    const ctr = box.getCenter(new THREE.Vector3());
    const holder = src.createNode(dir);
    // world = T(q) * R(yaw) * S(k) * T(-bottom centre)
    const M = new THREE.Matrix4()
      .makeTranslation(q[0], q[1] - 0.02, q[2])
      .multiply(new THREE.Matrix4().makeRotationY(yawRad))
      .multiply(new THREE.Matrix4().makeScale(k, k, k))
      .multiply(new THREE.Matrix4().makeTranslation(-ctr.x, -box.min.y, -ctr.z));
    holder.setMatrix(M.toArray());
    const sScene = src.getRoot().listScenes()[0];
    for (const c of sScene.listChildren()) {
      sScene.removeChild(c);
      holder.addChild(c);
    }
    sScene.addChild(holder);
    const map = mergeDocuments(doc, src);
    for (const sc of doc.getRoot().listScenes()) {
      if (sc === scene) continue;
      for (const c of sc.listChildren()) {
        sc.removeChild(c);
        scene.addChild(c);
      }
      sc.dispose();
    }
    return map;
  }
  // Flame Towers: model's long axis along the site's long axis
  let yaw = 0;
  if (SITE) {
    const c = centroid(SITE);
    let sxx = 0, szz = 0, sxz = 0;
    for (const p of SITE) {
      sxx += (p[0] - c[0]) ** 2;
      szz += (p[1] - c[1]) ** 2;
      sxz += (p[0] - c[0]) * (p[1] - c[1]);
    }
    const a = 0.5 * Math.atan2(2 * sxz, sxx - szz); // local long-axis angle
    const p0 = place(c[0], c[1]), p1 = place(c[0] + Math.cos(a) * 50, c[1] + Math.sin(a) * 50);
    yaw = -Math.atan2(p1[2] - p0[2], p1[0] - p0[0]);
  }
  const flameAt = SITE ? centroid(SITE) : FEATS.landmarks['flame-towers'];
  const ownMats = new Set(doc.getRoot().listMaterials());
  if (!CARTOON || SLUG === 'baku') {
    await landmark('flame-towers', 190, flameAt, yaw);
    await landmark('maiden-tower', 29.5, MAIDEN, 0);
  }
  // cartoon site: the app draws these materials cel-shaded (ModelEnvironment)
  if (CARTOON) for (const m of ownMats) m.setExtras({ ghostlapToon: true });

  await doc.transform(unpartition(), prune(), dedup(), weld());
  // landmark textures -> small WebP (the facade tiles are already tiny)
  for (const tex of doc.getRoot().listTextures()) {
    if (tex.getName().startsWith('facade-')) continue;
    const img = sharp(Buffer.from(tex.getImage()));
    const meta = await img.metadata();
    const max = lod === 'high' ? 1024 : 512;
    const k = Math.min(1, max / Math.max(meta.width ?? max, meta.height ?? max));
    const buf = await img
      .resize(Math.max(4, Math.round((meta.width ?? max) * k)), Math.max(4, Math.round((meta.height ?? max) * k)))
      .webp({ quality: 80 })
      .toBuffer();
    tex.setImage(new Uint8Array(buf)).setMimeType('image/webp').setURI('');
  }
  for (const mat of doc.getRoot().listMaterials()) mat.setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null);
  await doc.transform(prune());
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeNormal: 8, quantizeTexcoord: 14 }));
  fs.mkdirSync(OUT, { recursive: true });
  const file = CARTOON ? path.join(OUT, `${SLUG}-${lod}.glb`) : path.join(OUT, lod === 'high' ? 'baku-city.glb' : `baku-city-${lod}.glb`);
  await io.write(file, doc);
  console.log(`${path.basename(file)}  ${(fs.statSync(file).size / 1e6).toFixed(2)} MB  buildings ${nb}  trees ${trees.length}  tris ${tris} (+ landmarks)`);
}

const want = args.length ? args : CARTOON ? LODS_ALL : ['high'];
for (const lod of want) await build(lod);
