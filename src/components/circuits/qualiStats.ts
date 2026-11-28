import type { QualiData, QualiDriver } from '@/types';

/** Derived qualifying facts, from the published results only. */
export interface QualiStats {
  pole: QualiDriver | null;
  /** pole time (the pole sitter's best time in the last part they ran) */
  poleTime: number | null;
  /** P2's gap to pole in the final part */
  poleMargin: number | null;
  /**
   * last driver through and first eliminated in Q1 / Q2 (by the classification) and the
   * gap between their published times (negative: classified behind despite a quicker time)
   */
  cuts: { part: 1 | 2; lastIn: QualiDriver; firstOut: QualiDriver; margin: number }[];
  /** fastest single sector times of the session */
  sectorKings: { sector: number; driverNumber: number; time: number }[];
  /** drivers ranked by how much quicker their ideal lap is than their best lap */
  leftOnTable: { driverNumber: number; best: number; ideal: number; delta: number }[];
  topSpeed: { driverNumber: number; kmh: number } | null;
  /** best ideal lap of the session (sum of a driver's best sectors) */
  bestIdeal: { driverNumber: number; time: number } | null;
}

/** the driver's best time in the last part both compared drivers set a time in */
export function bestTime(d: QualiDriver): number | null {
  for (const k of [2, 1, 0] as const) if (d.q[k] != null) return d.q[k];
  return null;
}

/** The time two drivers can be compared on: their times in the deepest part both reached. */
export function headToHead(a: QualiDriver, b: QualiDriver): { part: 1 | 2 | 3; delta: number } | null {
  for (const k of [2, 1, 0] as const) {
    const ta = a.q[k];
    const tb = b.q[k];
    if (ta != null && tb != null) return { part: (k + 1) as 1 | 2 | 3, delta: ta - tb };
  }
  return null;
}

export function qualiStats(q: QualiData): QualiStats {
  const ds = q.drivers;
  const ranked = ds.filter((d) => d.position != null).sort((a, b) => a.position! - b.position!);
  const pole = ranked[0] ?? null;
  const poleTime = pole ? bestTime(pole) : null;
  const p2 = ranked[1];
  const poleMargin = pole && p2 ? (headToHead(p2, pole)?.delta ?? null) : null;

  // cut lines follow the official classification (a deleted lap or a penalty can put a
  // driver with a quicker published time behind); margin < 0 flags exactly that
  const cuts: QualiStats['cuts'] = [];
  for (const part of [1, 2] as const) {
    const k = part - 1;
    const through = ranked.filter((d) => d.reached > part && d.q[k] != null);
    const out = ranked.filter((d) => d.reached === part && d.q[k] != null);
    if (through.length && out.length) {
      const lastIn = through[through.length - 1];
      const firstOut = out[0];
      cuts.push({ part, lastIn, firstOut, margin: firstOut.q[k]! - lastIn.q[k]! });
    }
  }

  const sectorKings: QualiStats['sectorKings'] = [];
  for (let s = 0; s < 3; s++) {
    let best: { driverNumber: number; time: number } | null = null;
    for (const d of ds) {
      const t = d.bestSectors[s];
      if (t != null && (!best || t < best.time)) best = { driverNumber: d.driverNumber, time: t };
    }
    if (best) sectorKings.push({ sector: s + 1, ...best });
  }

  const leftOnTable = ds
    .filter((d) => d.ideal != null && d.bestLap)
    .map((d) => ({ driverNumber: d.driverNumber, best: d.bestLap!.time, ideal: d.ideal!, delta: d.bestLap!.time - d.ideal! }))
    .sort((a, b) => b.delta - a.delta);

  let topSpeed: QualiStats['topSpeed'] = null;
  for (const d of ds) if (d.topSpeed && (!topSpeed || d.topSpeed > topSpeed.kmh)) topSpeed = { driverNumber: d.driverNumber, kmh: d.topSpeed };

  let bestIdeal: QualiStats['bestIdeal'] = null;
  for (const d of ds) if (d.ideal != null && (!bestIdeal || d.ideal < bestIdeal.time)) bestIdeal = { driverNumber: d.driverNumber, time: d.ideal };

  return { pole, poleTime, poleMargin, cuts, sectorKings, leftOnTable, topSpeed, bestIdeal };
}

/** "1:18.518" */
export const fmtQ = (t: number | null | undefined) => (t == null ? '—' : `${Math.floor(t / 60)}:${(t % 60).toFixed(3).padStart(6, '0')}`);
