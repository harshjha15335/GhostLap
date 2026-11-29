import { describe, expect, it } from 'vitest';
import { loadBundle, raceSlugs } from '@/engine/testUtils';
import { createRaceTimeline } from '@/engine/raceInterpolator';
import { buildRaceScene } from './raceScene';
import { WINDOW, thermalColor, tyreTemps } from './thermal';

describe('modelled tyre temperatures', () => {
  const slug = raceSlugs().includes('baku') ? 'baku' : raceSlugs()[0];
  const b = loadBundle(slug);
  const tl = createRaceTimeline(b);
  const scene = buildRaceScene(b, tl);

  it('stay in a plausible range for every car through the race', () => {
    for (let t = 0; t < tl.duration; t += 37) {
      for (const s of tl.statesAt(t)) {
        if (s.retired) continue;
        for (const T of tyreTemps(scene, s, t)) {
          expect(T).toBeGreaterThan(20);
          expect(T).toBeLessThan(160);
        }
      }
    }
  });

  it('fresh tyres start cold and warm up after a stop', () => {
    const car = b.cars.find((c) => c.pits.length > 0)!;
    const cum = tl.cumulative.get(car.driverNumber)!;
    const tOut = cum[car.pits[0].lap - 1];
    const at = (t: number) => {
      const s = tl.statesAt(t).find((x) => x.driverNumber === car.driverNumber)!;
      const T = tyreTemps(scene, s, t);
      return (T[0] + T[1] + T[2] + T[3]) / 4;
    };
    expect(at(tOut + 5)).toBeLessThan(at(tOut + 120));
  });

  it('cools under a safety car / VSC', () => {
    const w = b.trackStatus.find((x) => x.type === 'SC' || x.type === 'VSC');
    if (!w) return;
    const tIn = tl.timeAtLap(w.startLap) + 60;
    const tBefore = tl.timeAtLap(Math.max(2, w.startLap - 2));
    const leader = (t: number) => tl.statesAt(t).find((x) => !x.retired && !x.inPit)!;
    const avg = (t: number) => {
      const T = tyreTemps(scene, leader(t), t);
      return (T[0] + T[1] + T[2] + T[3]) / 4;
    };
    expect(avg(tIn)).toBeLessThan(avg(tBefore));
  });

  it('colours relative to the compound window', () => {
    const [lo, hi] = WINDOW.MEDIUM;
    const cold = thermalColor(lo - 30, 'MEDIUM');
    const ok = thermalColor((lo + hi) / 2, 'MEDIUM');
    const hot = thermalColor(hi + 20, 'MEDIUM');
    expect(cold.b).toBeGreaterThan(cold.r);
    expect(ok.g).toBeGreaterThan(ok.b);
    expect(hot.r).toBeGreaterThan(hot.b);
  });
});
