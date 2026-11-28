import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { QualiData } from '@/types';
import { headToHead, qualiStats } from './qualiStats';

const DIR = path.resolve(__dirname, '../../../public/data/2026/quali');
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.json')) : [];

describe('qualifying stats', () => {
  it.each(files)('%s: pole, cut lines and sector bests are consistent', (f) => {
    const q = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) as QualiData;
    const s = qualiStats(q);
    expect(s.pole?.position).toBe(1);
    if (s.poleMargin != null) expect(s.poleMargin).toBeGreaterThanOrEqual(0);
    for (const c of s.cuts) {
      expect(c.lastIn.position!).toBeLessThan(c.firstOut.position!);
      expect(c.lastIn.reached).toBeGreaterThan(c.part);
      expect(c.firstOut.reached).toBe(c.part);
    }
    for (const k of s.sectorKings) {
      for (const d of q.drivers) if (d.bestSectors[k.sector - 1] != null) expect(d.bestSectors[k.sector - 1]!).toBeGreaterThanOrEqual(k.time);
    }
    for (const l of s.leftOnTable) expect(l.delta).toBeGreaterThanOrEqual(-0.002);
  });

  it('compares teammates on the deepest part both reached', () => {
    const a = { q: [80, 79.5, 79.2] } as never;
    const b = { q: [80.1, 79.6, null] } as never;
    const h = headToHead(a, b)!;
    expect(h.part).toBe(2);
    expect(h.delta).toBeCloseTo(-0.1, 6);
  });
});
