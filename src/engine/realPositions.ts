import type { RaceBundle } from '@/types';

/**
 * Real car positions for a race (scripts/fetch_positions.py, OpenF1 /location): for every car,
 * `hz` samples per second from the race clock's t = 0, each a lap fraction along the bundle's
 * centre line plus a lateral offset in metres (positive = right of the direction of travel).
 * Loaded once per race from <slug>.pos.bin next to the bundle; the browser never calls OpenF1.
 */
export interface RealPositions {
  hz: number;
  count: number;
  /** driver number -> row */
  row: Map<number, number>;
  frac: Float32Array;
  lat: Float32Array;
  /** 1 = no sample */
  gap: Uint8Array;
}

const BASE = `${import.meta.env.BASE_URL}data/2026/races`;
const cache = new Map<string, Promise<RealPositions | null>>();

export function loadRealPositions(bundle: RaceBundle): Promise<RealPositions | null> {
  const meta = bundle.positions;
  if (!meta) return Promise.resolve(null);
  const key = bundle.summary.slug;
  let p = cache.get(key);
  if (!p) {
    p = fetch(`${BASE}/${meta.file}`)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((buf) => (buf ? parse(buf, meta.hz, meta.count, meta.drivers) : null))
      .catch(() => null);
    cache.set(key, p);
  }
  return p;
}

function parse(buf: ArrayBuffer, hz: number, count: number, drivers: number[]): RealPositions | null {
  if (buf.byteLength !== drivers.length * count * 4) return null;
  const dv = new DataView(buf);
  const n = drivers.length * count;
  const frac = new Float32Array(n);
  const lat = new Float32Array(n);
  const gap = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    frac[k] = dv.getUint16(k * 4, true) / 65535;
    gap[k] = dv.getUint8(k * 4 + 2);
    lat[k] = dv.getInt8(k * 4 + 3) * 0.25;
  }
  const row = new Map<number, number>();
  drivers.forEach((d, i) => row.set(d, i));
  return { hz, count, row, frac, lat, gap };
}

/** Real lap fraction (0..1) and lateral metres of `driver` at race time t; false when there is no data. */
export function sampleReal(rp: RealPositions, driver: number, t: number, out: { f: number; latM: number }): boolean {
  const r = rp.row.get(driver);
  if (r === undefined || !(t >= 0)) return false;
  const x = t * rp.hz;
  const k0 = Math.floor(x);
  const k1 = k0 + 1;
  if (k1 >= rp.count) return false;
  const a = r * rp.count + k0;
  const b = a + 1;
  if (rp.gap[a] || rp.gap[b]) return false;
  const w = x - k0;
  let f0 = rp.frac[a];
  let f1 = rp.frac[b];
  if (f1 - f0 > 0.5) f0 += 1;
  else if (f0 - f1 > 0.5) f1 += 1;
  const f = f0 + (f1 - f0) * w;
  out.f = f - Math.floor(f);
  out.latM = rp.lat[a] + (rp.lat[b] - rp.lat[a]) * w;
  return true;
}
