// Bake a third-party (Sketchfab) circuit scene into GhostLap's frame and compress it.
//
//   node scripts/circuits/sketchfab/build-circuit.mjs <slug> [high|low ...]
//
// Source:  scripts/circuits/source/<slug>/scene.gltf (+ scene.bin, textures/) — not committed
// Fit:     scripts/circuits/sketchfab/<slug>.align.json (from align.py)
// Config:  scripts/circuits/sketchfab/circuits.json (optional "fallbackMin": smallest piece, in triangles,
//          the high LOD thins by islands, default 20000; optional "water": node-name regex for sea/harbour
//          meshes, which get a solid water material because their source material is see-through)
// Output:  public/models/circuits/<slug>/<slug>-{high,low}.glb
//
// Every vertex is moved by the fitted similarity transform, then by a smooth warp built from
// the residuals along the racing line, so the model's road sits under GhostLap's cars. The
// model keeps its true vertical scale; the warp absorbs GhostLap's exaggerated relief.
// Geometry that would stand on GhostLap's (wider than real) asphalt + kerbs — barriers,
// fences, signs a few metres tall — is cut away; ground and bridges are kept. The app draws
// its own asphalt, kerbs and lines on top.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { dedup, join, meshopt, prune, simplifyPrimitive, weld, compactPrimitive } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { makeIO } from '../../models/lib/load.mjs';
import { sloppy } from '../../models/lib/low.mjs';
import { triangleIslands } from '../../models/lib/mesh.mjs';
import { atlasMerge } from './atlas.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.join(HERE, '..', '..', '..');
const CONFIG = JSON.parse(fs.readFileSync(path.join(HERE, 'circuits.json'), 'utf8'));

/** Half-width (render units) around the racing line that GhostLap's asphalt + kerbs cover. */
const CLEAR_HALF = 2.35;
/** Heights above the line that count as "standing on the track" (bridges are higher). */
const CLEAR_MIN_H = 0.08;
const CLEAR_MAX_H = 0.8;
/** The model sits this far below GhostLap's asphalt so the app's road always wins. */
const SINK = 0.05;
/** A triangle whose normal is within ~37° of vertical counts as ground (flattened, not cut). */
const FLAT = 0.8;
/**
 * Flat surfaces over the asphalt (tunnel ceilings, bridge decks, overhanging roofs) within this
 * half-width of the line are removed so the cars underneath stay visible; walls beside it stay.
 */
const OVERHEAD_HALF = 1.9;
const OVERHEAD_MAX_H = 40;

const LODS = {
  high: { texBig: 512, texSmall: 256, quality: 80, error: 0.01 },
  low: { texBig: 256, texSmall: 128, quality: 72, error: 0.05 },
};

const slug = process.argv[2];
const want = process.argv.slice(3).length ? process.argv.slice(3) : ['high', 'low'];
const cfg = CONFIG[slug];
if (!cfg) throw new Error(`unknown circuit "${slug}" (see circuits.json)`);
const SRC = path.join(ROOT, 'scripts', 'circuits', 'source', slug, 'scene.gltf');
const FIT = JSON.parse(fs.readFileSync(path.join(HERE, `${slug}.align.json`), 'utf8'));
const OUT = path.join(ROOT, 'public', 'models', 'circuits', slug);

// ---------------------------------------------------------------- placement

const F = FIT.mirrorX ? -1 : 1;
const [[r00, r01], [r10, r11]] = FIT.R;
const ctrl = FIT.controls; // [x, z, dx, dy, dz] in GhostLap units
const R2 = (FIT.warpRadius / 2) ** 2;

/** model world xz,y -> GhostLap (before warp) */
function similar(x, y, z) {
  const ax = F * (x - FIT.cModel[0]);
  const az = z - FIT.cModel[1];
  return [FIT.scale * (r00 * ax + r01 * az) + FIT.t[0], FIT.ya * y + FIT.yb, FIT.scale * (r10 * ax + r11 * az) + FIT.t[1]];
}

/** Smooth warp: inverse-distance blend of the racing-line residuals (no fade-out, so far terrain stays continuous). */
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

// coarse grid over the racing line for "is this triangle on the track?" queries
const CELL = 4;
const grid = new Map();
for (let i = 0; i < ctrl.length; i++) {
  const key = `${Math.floor(ctrl[i][0] / CELL)},${Math.floor(ctrl[i][1] / CELL)}`;
  (grid.get(key) ?? grid.set(key, []).get(key)).push(i);
}
// racing-line height at each control (y of GhostLap's line = model road after warp)
const lineY = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', '2026', 'races', `${slug}.json`), 'utf8'));
const linePts = (lineY.circuit ?? lineY.geometry).points;
function nearestLine(x, z) {
  const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
  let best = Infinity, bi = -1;
  for (let a = -1; a <= 1; a++)
    for (let b = -1; b <= 1; b++)
      for (const i of grid.get(`${cx + a},${cz + b}`) ?? []) {
        const d = (ctrl[i][0] - x) ** 2 + (ctrl[i][1] - z) ** 2;
        if (d < best) (best = d), (bi = i);
      }
  return bi < 0 ? null : { d: Math.sqrt(best), i: bi };
}
// height of the racing line near a control point: nearest original circuit point
function lineHeightAt(x, z) {
  let best = Infinity, y = 0;
  for (const p of linePts) {
    const d = (p[0] - x) ** 2 + (p[2] - z) ** 2;
    if (d < best) (best = d), (y = p[1]);
  }
  return y;
}
const ctrlY = ctrl.map((c) => lineHeightAt(c[0], c[1]));

// ---------------------------------------------------------------- underlay

/** Grid step (render units) of the backing sheet laid under the model's ground. */
const UNDER_CELL = 0.8;
/** How far under the lowest ground in a cell the sheet sits. */
const UNDER_DROP = 0.25;

/**
 * A continuous sheet just under the model's ground around the circuit. Separate ground pieces in
 * the source (grass, run-off, service roads) meet with hairline cracks; without a backing the sky
 * shows through them. Only cells the model's ground covers get a sheet, so the space past the
 * model's edge stays open.
 */
function underlayGrid() {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of linePts) {
    x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
    z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]);
  }
  const margin = 0.3 * Math.max(x1 - x0, z1 - z0);
  x0 -= margin; x1 += margin; z0 -= margin; z1 += margin;
  const nx = Math.ceil((x1 - x0) / UNDER_CELL), nz = Math.ceil((z1 - z0) / UNDER_CELL);
  const H = new Float32Array(nx * nz).fill(Infinity);
  return {
    add(P, I) {
      for (let t = 0; t < I.length; t += 3) {
        const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
        const ax = P[a], az = P[a + 2], bx = P[b], bz = P[b + 2], cx = P[c], cz = P[c + 2];
        const ux = bx - ax, uy = P[b + 1] - P[a + 1], uz = bz - az, vx = cx - ax, vy = P[c + 1] - P[a + 1], vz = cz - az;
        const ny = uz * vx - ux * vz;
        const len = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx);
        if (!(len > 0) || Math.abs(ny) / len < 0.5) continue; // ground-like only
        const det = ux * vz - uz * vx;
        if (Math.abs(det) < 1e-12) continue;
        const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - x0) / UNDER_CELL));
        const i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - x0) / UNDER_CELL));
        const j0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - z0) / UNDER_CELL));
        const j1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) - z0) / UNDER_CELL));
        for (let j = j0; j <= j1; j++) {
          for (let i = i0; i <= i1; i++) {
            // the cell's centre and corners: any inside the triangle mark the cell
            for (const [ox, oz] of [[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1]]) {
              const px = x0 + (i + ox) * UNDER_CELL - ax, pz = z0 + (j + oz) * UNDER_CELL - az;
              const s = (px * vz - pz * vx) / det, r = (ux * pz - uz * px) / det;
              if (s < 0 || r < 0 || s + r > 1) continue;
              const y = P[a + 1] + s * uy + r * vy;
              const k = j * nx + i;
              if (y < H[k]) H[k] = y;
            }
          }
        }
      }
    },
    mesh() {
      // close single-cell holes (cracks and thin gaps the rasteriser missed)
      const G = H.slice();
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          if (Number.isFinite(H[j * nx + i])) continue;
          // only gaps inside the ground: a cell with ground on most sides (not the model's outer edge)
          let m = Infinity, n = 0;
          for (let dj = -1; dj <= 1; dj++)
            for (let di = -1; di <= 1; di++) {
              const ii = i + di, jj = j + dj;
              if (ii >= 0 && jj >= 0 && ii < nx && jj < nz && Number.isFinite(H[jj * nx + ii])) {
                m = Math.min(m, H[jj * nx + ii]);
                n++;
              }
            }
          if (n >= 6) G[j * nx + i] = m;
        }
      // corner heights: the lowest of the cells around each corner
      const C = new Float32Array((nx + 1) * (nz + 1)).fill(Infinity);
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const h = G[j * nx + i];
          if (!Number.isFinite(h)) continue;
          for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
            const k = (j + dj) * (nx + 1) + (i + di);
            if (h < C[k]) C[k] = h;
          }
        }
      const vid = new Int32Array((nx + 1) * (nz + 1)).fill(-1);
      const P = [], I = [];
      const vert = (i, j) => {
        const k = j * (nx + 1) + i;
        if (vid[k] < 0) {
          vid[k] = P.length / 3;
          P.push(x0 + i * UNDER_CELL, C[k] - UNDER_DROP, z0 + j * UNDER_CELL);
        }
        return vid[k];
      };
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          if (!Number.isFinite(G[j * nx + i])) continue;
          const a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1);
          I.push(a, c, b, b, c, d);
        }
      if (!I.length) return null;
      const N = new Float32Array(P.length);
      for (let v = 1; v < N.length; v += 3) N[v] = 1;
      return { P: new Float32Array(P), N, I: P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I) };
    },
  };
}

// ---------------------------------------------------------------- build

/** Keep an evenly spread subset of whole islands; false when the piece isn't island-heavy. */
function thinIslands(p, target) {
  const pos = p.getAttribute('POSITION').getArray();
  const idx = p.getIndices().getArray();
  const isl = triangleIslands(pos, idx);
  const count = isl.count;
  const tris = idx.length / 3;
  if (count < 60 || tris / count > 400) return false;
  const keepEvery = tris / target;
  const out = [];
  for (let t = 0; t < tris; t++) {
    const k = isl.tri[t];
    if (Math.floor(k / keepEvery) !== Math.floor((k + 1) / keepEvery) || keepEvery <= 1) out.push(idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]);
  }
  p.getIndices().setArray(pos.length / 3 > 65535 ? new Uint32Array(out) : new Uint16Array(out));
  compactPrimitive(p);
  return true;
}

/** Share of a primitive's surface area that faces up or down (|normal.y| > FLAT): ground-like pieces. */
function flatShare(p) {
  const pos = p.getAttribute('POSITION').getArray();
  const idx = p.getIndices().getArray();
  let flat = 0, all = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const ar = Math.hypot(nx, ny, nz);
    all += ar;
    if (ar > 0 && Math.abs(ny) / ar > FLAT) flat += ar;
  }
  return all > 0 ? flat / all : 0;
}
/** A primitive with more than this share of flat area is treated as ground when simplifying. */
const GROUND_SHARE = 0.6;

function matName(p) {
  return p.getMaterial()?.getName() ?? '';
}

async function build(lod) {
  const recipe = LODS[lod];
  const io = await makeIO();
  const doc = await io.read(SRC);
  const root = doc.getRoot();
  const scene = root.listScenes()[0];
  const drop = [...cfg.drop, ...(lod === 'low' ? cfg.dropLow : [])].map((s) => new RegExp(s));

  const meshNodes = [];
  scene.traverse((n) => n.getMesh() && meshNodes.push(n));
  const buffer = root.listBuffers()[0];
  const waterRe = cfg.water ? new RegExp(cfg.water) : null;
  const water = waterRe
    ? doc.createMaterial('water').setBaseColorFactor([0.05, 0.2, 0.34, 1]).setMetallicFactor(0).setRoughnessFactor(0.8)
    : null;
  const out = doc.createMesh(slug);
  let cut = 0;
  let flattened = 0;
  let overhead = 0;
  const under = underlayGrid();

  for (const node of meshNodes) {
    const m = node.getWorldMatrix();
    // normal matrix = inverse transpose of the upper 3x3 A = its cofactor matrix (row-major here;
    // m is column-major, A[r][c] = m[c * 4 + r]; scale is irrelevant after normalising)
    const n3 = [
      m[5] * m[10] - m[9] * m[6], m[9] * m[2] - m[1] * m[10], m[1] * m[6] - m[5] * m[2],
      m[8] * m[6] - m[4] * m[10], m[0] * m[10] - m[8] * m[2], m[4] * m[2] - m[0] * m[6],
      m[4] * m[9] - m[8] * m[5], m[8] * m[1] - m[0] * m[9], m[0] * m[5] - m[4] * m[1],
    ];
    const flip = m[0] * n3[0] + m[4] * n3[1] + m[8] * n3[2] < 0 !== (F < 0); // winding flips with det < 0
    for (const prim of node.getMesh().listPrimitives()) {
      const name = matName(prim);
      if (drop.some((re) => re.test(name))) continue;
      const pos = prim.getAttribute('POSITION');
      const nor = prim.getAttribute('NORMAL');
      const count = pos.getCount();
      const P = new Float32Array(count * 3);
      const N = nor ? new Float32Array(count * 3) : null;
      const v = [0, 0, 0];
      for (let i = 0; i < count; i++) {
        pos.getElement(i, v);
        const wx = m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12];
        const wy = m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13];
        const wz = m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14];
        const [x, y, z] = similar(wx, wy, wz);
        const [dx, dy, dz] = warp(x, z);
        P[i * 3] = x + dx;
        P[i * 3 + 1] = y + dy - SINK;
        P[i * 3 + 2] = z + dz;
        if (N) {
          nor.getElement(i, v);
          let nx = n3[0] * v[0] + n3[1] * v[1] + n3[2] * v[2];
          const ny = n3[3] * v[0] + n3[4] * v[1] + n3[5] * v[2];
          let nz = n3[6] * v[0] + n3[7] * v[1] + n3[8] * v[2];
          nx *= F;
          const rx = r00 * nx + r01 * nz, rz = r10 * nx + r11 * nz;
          const l = Math.hypot(rx, ny, rz) || 1;
          N[i * 3] = rx / l;
          N[i * 3 + 1] = ny / l;
          N[i * 3 + 2] = rz / l;
        }
      }
      // triangles: drop what would stand on GhostLap's asphalt/kerbs, fix winding
      const idx = prim.getIndices();
      const nIdx = idx ? idx.getCount() : count;
      const I = [];
      for (let t = 0; t + 2 < nIdx; t += 3) {
        const a = idx ? idx.getScalar(t) : t, b = idx ? idx.getScalar(t + 1) : t + 1, c = idx ? idx.getScalar(t + 2) : t + 2;
        const cx = (P[a * 3] + P[b * 3] + P[c * 3]) / 3;
        const cy = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3;
        const cz = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3;
        const near = nearestLine(cx, cz);
        if (near && near.d < OVERHEAD_HALF) {
          const h = cy - ctrlY[near.i];
          if (h >= CLEAR_MAX_H && h < OVERHEAD_MAX_H) {
            const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
            const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
            const ny = uz * vx - ux * vz;
            const len = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx);
            if (len > 0 && Math.abs(ny) / len > 0.6) {
              overhead++;
              continue;
            }
          }
        }
        if (near && near.d < CLEAR_HALF) {
          const h = cy - ctrlY[near.i];
          if (h > CLEAR_MIN_H && h < CLEAR_MAX_H) {
            // only upright pieces (barriers, fences, signs) are removed: dropping a flat ground
            // triangle leaves a hole, and the source's ground triangles are often large enough
            // for that hole to reach far beyond the track
            const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
            const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
            const ny = uz * vx - ux * vz;
            const len = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx);
            if (!(len > 0 && Math.abs(ny) / len > FLAT)) {
              cut++;
              continue;
            }
          }
        }
        if (flip) I.push(a, c, b);
        else I.push(a, b, c);
      }
      if (!I.length) continue;
      // ground standing proud of the line near the track goes just under the app's asphalt. Decided per
      // vertex from its position alone, so neighbouring pieces (grass / sand / run-off are separate
      // meshes with their own copies of shared corners) move together and no crack opens between them.
      for (let v = 0; v < count; v++) {
        const nv = nearestLine(P[v * 3], P[v * 3 + 2]);
        if (!nv || nv.d >= CLEAR_HALF) continue;
        const floor = ctrlY[nv.i] - SINK;
        const h = P[v * 3 + 1] - ctrlY[nv.i];
        if (P[v * 3 + 1] > floor && h < CLEAR_MAX_H) {
          P[v * 3 + 1] = floor;
          flattened++;
        }
      }
      under.add(P, I);
      const isWater = waterRe?.test(node.getName());
      const np = doc.createPrimitive().setMaterial(isWater ? water : prim.getMaterial()).setMode(prim.getMode());
      np.setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(P).setBuffer(buffer));
      if (N) np.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(N).setBuffer(buffer));
      for (const sem of prim.listSemantics()) {
        if (sem === 'POSITION' || sem === 'NORMAL' || sem === 'TANGENT' || /^TEXCOORD_[1-9]/.test(sem)) continue;
        np.setAttribute(sem, prim.getAttribute(sem));
      }
      const big = count > 65535;
      np.setIndices(doc.createAccessor().setType('SCALAR').setArray(big ? new Uint32Array(I) : new Uint16Array(I)).setBuffer(buffer));
      out.addPrimitive(np);
    }
  }

  const backing = under.mesh();
  if (backing) {
    const mat = doc.createMaterial('underlay').setBaseColorFactor([0.2, 0.26, 0.12, 1]).setMetallicFactor(0).setRoughnessFactor(1);
    const np = doc.createPrimitive().setMaterial(mat);
    np.setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(backing.P).setBuffer(buffer));
    np.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(backing.N).setBuffer(buffer));
    np.setIndices(doc.createAccessor().setType('SCALAR').setArray(backing.I).setBuffer(buffer));
    out.addPrimitive(np);
  }

  // replace the scene with one flat node
  for (const c of scene.listChildren()) scene.removeChild(c);
  for (const n of root.listNodes()) n.dispose();
  scene.addChild(doc.createNode(slug).setMesh(out));
  for (const mesh of root.listMeshes()) if (mesh !== out) mesh.dispose();
  await doc.transform(prune(), dedup(), join({ keepNamed: false }), weld());

  let tris0 = 0, tris1 = 0;
  for (const p of out.listPrimitives()) {
    const n0 = p.getIndices().getCount() / 3;
    tris0 += n0;
    const keep = cfg.keep[lod];
    if (keep < 1 && n0 > 200) {
      // ground (grass, sand, run-off, the photo terrain) keeps its open edges where they are:
      // collapsing them pulls neighbouring ground pieces apart and the sky shows through
      const ground = flatShare(p) > GROUND_SHARE;
      simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: keep, error: ground ? Math.min(recipe.error, 0.004) : recipe.error, lockBorder: ground });
      compactPrimitive(p);
      // many-small-islands pieces (tree/grass clumps, crowds of props) stall the
      // topology-preserving simplifier: fall back to the sloppy one for big leftovers
      const target = Math.round(n0 * keep);
      if (!ground && p.getIndices().getCount() / 3 > target * 1.5 && (lod === 'low' || n0 > (cfg.fallbackMin ?? 20000))) {
        // many separate pieces (trees, props): keep whole pieces, fewer of them, instead of
        // the sloppy simplifier, which melts foliage into shards
        if (!thinIslands(p, target)) sloppy(p, target);
      }
    }
    tris1 += p.getIndices().getCount() / 3;
    // a piece simplified away entirely leaves empty accessors, which the meshopt encoder rejects
    if (p.getIndices().getCount() === 0) {
      out.removePrimitive(p);
      p.dispose();
    }
  }

  // textures -> small WebP (512/256 px in high, 128/64 px in low)
  for (const tex of root.listTextures()) {
    const img = sharp(Buffer.from(tex.getImage()));
    const meta = await img.metadata();
    const w = meta.width ?? 256, h = meta.height ?? 256;
    const max = Math.max(w, h) >= 1024 ? recipe.texBig : recipe.texSmall;
    const k = Math.min(1, max / Math.max(w, h));
    const buf = await img
      .resize(Math.max(4, Math.round(w * k)), Math.max(4, Math.round(h * k)), { fit: 'fill' })
      .webp({ quality: recipe.quality, alphaQuality: 85, effort: 6 })
      .toBuffer();
    tex.setImage(new Uint8Array(buf)).setMimeType('image/webp').setURI('');
  }
  for (const mat of root.listMaterials()) {
    // the source's metallic/roughness/normal maps are not worth their bytes at our distances
    mat.setMetallicRoughnessTexture(null).setNormalTexture(null).setOcclusionTexture(null).setEmissiveTexture(null);
    if (mat !== water) mat.setMetallicFactor(0).setRoughnessFactor(0.9);
  }
  // ~100 primitives -> a few draw calls: one atlas with tiling support (see atlas.mjs)
  await doc.transform(prune({ keepAttributes: false }), dedup());
  const keepApart = (p) => ['water', 'underlay'].includes(p.getMaterial()?.getName() ?? '');
  const at = await atlasMerge(doc, out, keepApart, lod === 'high' ? 4096 : 2048);
  await doc.transform(
    prune({ keepAttributes: true }),
    dedup(),
    // merged pieces share one UV range, so keep 16-bit texture coordinates
    meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeNormal: 8, quantizeTexcoord: 16 }),
  );
  fs.mkdirSync(OUT, { recursive: true });
  const file = path.join(OUT, `${slug}-${lod}.glb`);
  await io.write(file, doc);
  console.log(
    `${slug}-${lod}.glb  ${(fs.statSync(file).size / 1024 / 1024).toFixed(2)} MB  tris ${Math.round(tris0)} -> ${Math.round(tris1)}  ` +
      `primitives ${out.listPrimitives().length} (atlas ${at.atlas.join('x')} from ${at.merged})  textures ${root.listTextures().length}  cut-on-track ${cut}  flattened ${flattened}  overhead ${overhead}`,
  );
}

for (const lod of want) await build(lod);
