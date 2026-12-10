import * as THREE from "three";
import race from "../../../public/data/2026/races/baku.json";

/**
 * Baku's circuit from GhostLap's race bundle, in metres (1 scene unit = 1 m).
 *
 * The bundle stores the centre line in "GhostLap units": scripts/circuits/baku/baku.align.json
 * fits them at 0.09667 units per metre, and the bundle's half-widths are stored ×0.1 (so ×10 = m).
 * x ≈ east, z ≈ south (the fit rotates by only 0.58°).
 */
export const UNITS_PER_METRE = 0.09666932165239255;
export const M = 1 / UNITS_PER_METRE;

type Pt = [number, number, number];
const pts = race.circuit.points as Pt[];
const widths = race.circuit.widths as [number, number][];

const curve = new THREE.CatmullRomCurve3(
  pts.map((p) => new THREE.Vector3(p[0] * M, p[1] * M, p[2] * M)),
  true,
  "centripetal",
);
curve.arcLengthDivisions = 8000;

export const TRACK_LENGTH_M = curve.getLength();

export interface TrackFrame {
  pos: THREE.Vector3;
  tangent: THREE.Vector3;
  /** horizontal unit vector to the right of travel */
  right: THREE.Vector3;
  halfLeft: number;
  halfRight: number;
}

/** half-widths in metres at lap fraction f (linear between bundle samples) */
function halfWidths(f: number): [number, number] {
  const x = (((f % 1) + 1) % 1) * widths.length;
  const i = Math.floor(x);
  const t = x - i;
  const a = widths[i % widths.length];
  const b = widths[(i + 1) % widths.length];
  return [(a[0] + (b[0] - a[0]) * t) * 10, (a[1] + (b[1] - a[1]) * t) * 10];
}

/** Frame on the centre line at lap fraction f (0 = start/finish line). */
export function frameAt(f: number): TrackFrame {
  const u = ((f % 1) + 1) % 1;
  const pos = curve.getPointAt(u);
  const tangent = curve.getTangentAt(u);
  const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
  const [halfLeft, halfRight] = halfWidths(u);
  return { pos, tangent, right, halfLeft, halfRight };
}

/** Point at lap fraction f, `lateral` metres right of the centre line (negative = left). */
export function pointAt(f: number, lateral = 0, up = 0): THREE.Vector3 {
  const fr = frameAt(f);
  return fr.pos.clone().addScaledVector(fr.right, lateral).add(new THREE.Vector3(0, up, 0));
}

/** yaw (rotation.y) for a model whose nose points along +z */
export function yawAt(f: number): number {
  const t = frameAt(f).tangent;
  return Math.atan2(t.x, t.z);
}

/**
 * A strip that follows the centre line between lap fractions [f0, f1], spanning lateral offsets
 * from `a(fr)` to `b(fr)` (metres, + = right), raised by `lift` metres. UVs: u = metres along the
 * track / `tileM`, v = 0..`vRepeat` across: never world-projected, so no diagonal artefacts.
 */
export function ribbon(
  f0: number,
  f1: number,
  stepM: number,
  a: (fr: TrackFrame) => number,
  b: (fr: TrackFrame) => number,
  lift = 0,
  tileM = 4,
  vRepeat = 1,
): THREE.BufferGeometry {
  const lengthM = (f1 - f0) * TRACK_LENGTH_M;
  const n = Math.max(2, Math.ceil(lengthM / stepM) + 1);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const f = f0 + ((f1 - f0) * i) / (n - 1);
    const fr = frameAt(f);
    const s = (lengthM * i) / (n - 1);
    for (const [side, off] of [
      [0, a(fr)],
      [1, b(fr)],
    ] as const) {
      const p = fr.pos.clone().addScaledVector(fr.right, off);
      pos.push(p.x, p.y + lift, p.z);
      uv.push(s / tileM, side * vRepeat);
    }
    if (i < n - 1) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * A box-section wall following the track: inner face at lateral `off(fr)`, `thick` metres deep
 * (away from the track), `height` tall. `side` = +1 right wall, −1 left wall.
 */
export function wall(
  f0: number,
  f1: number,
  stepM: number,
  side: 1 | -1,
  off: (fr: TrackFrame) => number,
  thick: number,
  height: number,
  base = -0.4,
  tileM = 3,
): THREE.BufferGeometry {
  const lengthM = (f1 - f0) * TRACK_LENGTH_M;
  const n = Math.max(2, Math.ceil(lengthM / stepM) + 1);
  // profile across (lateral offset from the inner face, height) — inner face, top, outer face
  const prof: [number, number][] = [
    [0, base],
    [0, height * 0.18],
    [0.08, height * 0.32],
    [0.12, height],
    [thick, height],
    [thick, base],
  ];
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const m = prof.length;
  for (let i = 0; i < n; i++) {
    const f = f0 + ((f1 - f0) * i) / (n - 1);
    const fr = frameAt(f);
    const s = (lengthM * i) / (n - 1);
    let acc = 0;
    for (let j = 0; j < m; j++) {
      if (j > 0) acc += Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]);
      const lat = side * (off(fr) + prof[j][0]);
      const p = fr.pos.clone().addScaledVector(fr.right, lat);
      pos.push(p.x, p.y + prof[j][1], p.z);
      uv.push(s / tileM, acc / tileM);
    }
    if (i < n - 1) {
      for (let j = 0; j < m - 1; j++) {
        const a0 = i * m + j;
        const a1 = a0 + 1;
        const b0 = a0 + m;
        const b1 = b0 + 1;
        if (side === 1) idx.push(a0, a1, b0, a1, b1, b0);
        else idx.push(a0, b0, a1, a1, b0, b1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
