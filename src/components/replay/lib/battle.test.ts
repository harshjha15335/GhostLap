import { describe, expect, it } from 'vitest';
import { loadBundle, raceSlugs } from '@/engine/testUtils';
import { createRaceTimeline } from '@/engine/raceInterpolator';
import { analyseBattle, passSector, pickBattle } from './battle';

describe('battle analysis', () => {
  const slug = raceSlugs().includes('baku') ? 'baku' : raceSlugs()[0];
  const b = loadBundle(slug);
  const tl = createRaceTimeline(b);

  it('finds a fight and explains it from the data', () => {
    let found = 0;
    for (let lap = 3; lap < b.totalLaps; lap += 2) {
      const t = tl.timeAtLap(lap) + 20;
      const states = tl.statesAt(t);
      const pair = pickBattle(states, null, tl.trackStatusAt(t) !== null);
      if (!pair) continue;
      found++;
      expect(pair.attacker.position).toBe(pair.defender.position + 1);
      expect(pair.attacker.gapAhead).toBeLessThanOrEqual(1.2);
      const a = analyseBattle(b, tl, pair.attacker.driverNumber, pair.defender.driverNumber, pair.defender.position, pair.attacker.lap, pair.attacker.gapAhead);
      expect(a.headline.length).toBeGreaterThan(10);
      expect(a.findings.length).toBeGreaterThan(0);
      for (const g of a.gaps) expect(Number.isFinite(g.gap)).toBe(true);
    }
    expect(found).toBeGreaterThan(3);
  });

  it('no battle is reported under a safety car / VSC', () => {
    const states = tl.statesAt(tl.timeAtLap(5));
    expect(pickBattle(states, null, true)).toBeNull();
  });

  it('places each on-track pass in a sector (or says it cannot)', () => {
    const passes = b.events.filter((e) => e.type === 'OVERTAKE' && e.driverNumber != null && e.otherDriverNumber != null && e.lap >= 2);
    expect(passes.length).toBeGreaterThan(0);
    let placed = 0;
    for (const e of passes) {
      const by = b.cars.find((c) => c.driverNumber === e.driverNumber)!;
      const of = b.cars.find((c) => c.driverNumber === e.otherDriverNumber)!;
      const s = passSector(tl, by, of, e.lap);
      if (s != null) {
        expect(s).toBeGreaterThanOrEqual(1);
        expect(s).toBeLessThanOrEqual(3);
        placed++;
      }
    }
    expect(placed).toBeGreaterThan(0);
  });
});
