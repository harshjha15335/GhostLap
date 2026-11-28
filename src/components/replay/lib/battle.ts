import type { CarRace, CarState, Compound, RaceBundle, RaceEvent } from '@/types';
import type { RaceTimeline } from '@/engine/raceInterpolator';
import { dirtyAirPenalty } from './raceMath';

/**
 * Battle analysis for the Race Lab: given the replay time, find the fight on track (the
 * focus driver's, else the closest one in the top 10) and explain it from the race data
 * only: lap / sector times, tyre stints, pit stops and OpenF1's on-track pass list.
 *
 * Nothing here is invented. Measured facts (gaps, lap times, tyres, stops, passes) are
 * stated as such; the one modelled number (dirty-air time loss) comes from GhostLap's own
 * model and is labelled. Where a pass was completed is read off the sector times of that
 * lap ("by the end of sector 2"), never a specific corner or braking move.
 */

/** within this at the line counts as a fight (s) */
export const FIGHT_GAP = 1.2;
/** within this at the line: close enough for the 2026 overtake boost (s) */
export const BOOST_GAP = 1.0;

export interface Tyre {
  compound: Compound;
  age: number;
}

export interface PassInfo {
  lap: number;
  by: number;
  of: number;
  position: number | null;
  /** sector (1-3) by the end of which the passer was ahead, from that lap's sector times */
  sector: number | null;
}

export interface BattleAnalysis {
  /** car behind (attacking) and car ahead (defending) right now */
  attacker: number;
  defender: number;
  /** the position being fought over (the defender's) */
  position: number;
  /** attacker's current lap */
  lap: number;
  gapNow: number;
  /** gap at the line (attacker behind defender, s) for recent completed laps, oldest first */
  gaps: { lap: number; gap: number }[];
  /** change in the gap per lap over the last 3 laps (negative = closing) */
  trend: number | null;
  /** average lap time over the last 3 clean laps (no pit in/out) */
  pace: { attacker: number | null; defender: number | null };
  /** last completed lap's sector times (attacker − defender per sector, s) */
  sectorDelta: [number, number, number] | null;
  tyres: { attacker: Tyre | null; defender: Tyre | null };
  /** consecutive laps (up to now) the attacker has been within BOOST_GAP at the line */
  lapsInBoost: number;
  /** consecutive laps within FIGHT_GAP (how long the defence has held) */
  lapsInFight: number;
  /** modelled dirty-air time loss for the attacker at the current gap (s/lap) */
  dirtyAir: number;
  /** a pass between the two in the last lap or so (most recent) */
  pass: PassInfo | null;
  /** plain-language findings, most important first */
  findings: string[];
  headline: string;
}

const NAME_FREE = (n: number) => `#${n}`;

function tyreAt(car: CarRace, lap: number): Tyre | null {
  const st = car.stints.find((s) => lap >= s.lapStart && lap <= s.lapEnd) ?? car.stints[car.stints.length - 1];
  if (!st) return null;
  return { compound: st.compound, age: st.tyreAgeAtStart + Math.max(0, lap - st.lapStart) };
}

function cleanPace(car: CarRace, lastLap: number, n = 3): number | null {
  const pitLaps = new Set(car.pits.flatMap((p) => [p.lap, p.lap + 1]));
  const out: number[] = [];
  for (let l = lastLap; l >= 2 && out.length < n; l--) {
    const t = car.laps[l - 1];
    if (t == null || pitLaps.has(l)) continue;
    out.push(t);
  }
  return out.length ? out.reduce((a, b) => a + b, 0) / out.length : null;
}

/** sector (1-3) by the end of which `by` was ahead of `of` on that lap, from the sector times */
export function passSector(timeline: RaceTimeline, byCar: CarRace, ofCar: CarRace, lap: number): number | null {
  const ca = timeline.cumulative.get(byCar.driverNumber);
  const cb = timeline.cumulative.get(ofCar.driverNumber);
  if (!ca || !cb || lap < 2) return null;
  let ta = ca[lap - 2];
  let tb = cb[lap - 2];
  const sa = byCar.sectors[lap - 1];
  const sb = ofCar.sectors[lap - 1];
  if (ta == null || tb == null || !sa || !sb) return null;
  for (let k = 0; k < 3; k++) {
    ta += sa[k];
    tb += sb[k];
    if (ta < tb) return k + 1;
  }
  return null;
}

function involvesPair(e: RaceEvent, a: number, b: number) {
  return e.type === 'OVERTAKE' && ((e.driverNumber === a && e.otherDriverNumber === b) || (e.driverNumber === b && e.otherDriverNumber === a));
}

/** Pick the fight to analyse at this moment: the focus driver's if they are in one, else the closest in the top 10. */
export function pickBattle(states: CarState[], focus: number | null, neutralised: boolean): { attacker: CarState; defender: CarState } | null {
  if (neutralised) return null;
  const racing = (s: CarState) => !s.retired && !s.finished && !s.inPit;
  const pairs: { attacker: CarState; defender: CarState }[] = [];
  for (let i = 1; i < states.length; i++) {
    const a = states[i];
    const d = states[i - 1];
    if (!racing(a) || !racing(d) || !Number.isFinite(a.gapAhead) || a.gapAhead > FIGHT_GAP) continue;
    pairs.push({ attacker: a, defender: d });
  }
  if (!pairs.length) return null;
  if (focus != null) {
    const mine = pairs.filter((p) => p.attacker.driverNumber === focus || p.defender.driverNumber === focus);
    if (mine.length) return mine.sort((x, y) => x.attacker.gapAhead - y.attacker.gapAhead)[0];
  }
  const top = pairs.filter((p) => p.defender.position <= 10);
  return (top.length ? top : pairs).sort((x, y) => x.attacker.gapAhead - y.attacker.gapAhead)[0];
}

/** Most recent pass involving `dn` in the last ~1.5 laps of the leader (for the "how it happened" card). */
export function recentPass(bundle: RaceBundle, dn: number, lap: number): RaceEvent | null {
  let best: RaceEvent | null = null;
  for (const e of bundle.events) {
    if (e.type !== 'OVERTAKE' || (e.driverNumber !== dn && e.otherDriverNumber !== dn)) continue;
    if (e.lap > lap || e.lap < lap - 1) continue;
    if (!best || e.lap >= best.lap) best = e;
  }
  return best;
}

export function analyseBattle(
  bundle: RaceBundle,
  timeline: RaceTimeline,
  attacker: number,
  defender: number,
  position: number,
  lap: number,
  gapNow: number,
  code: (dn: number) => string = NAME_FREE,
): BattleAnalysis {
  const A = bundle.cars.find((c) => c.driverNumber === attacker)!;
  const D = bundle.cars.find((c) => c.driverNumber === defender)!;
  const ca = timeline.cumulative.get(attacker) ?? [];
  const cd = timeline.cumulative.get(defender) ?? [];
  const last = Math.min(lap - 1, ca.length, cd.length);

  const gaps: { lap: number; gap: number }[] = [];
  for (let l = Math.max(1, last - 7); l <= last; l++) gaps.push({ lap: l, gap: ca[l - 1] - cd[l - 1] });
  const g3 = gaps.slice(-4);
  const trend = g3.length >= 2 ? (g3[g3.length - 1].gap - g3[0].gap) / (g3.length - 1) : null;

  let lapsInBoost = 0;
  let lapsInFight = 0;
  for (let i = gaps.length - 1; i >= 0; i--) {
    const g = gaps[i].gap;
    if (g < 0) break; // order was different then
    if (g <= FIGHT_GAP) lapsInFight++;
    else break;
  }
  for (let i = gaps.length - 1; i >= 0; i--) {
    const g = gaps[i].gap;
    if (g >= 0 && g <= BOOST_GAP) lapsInBoost++;
    else break;
  }

  const pace = { attacker: last >= 2 ? cleanPace(A, last) : null, defender: last >= 2 ? cleanPace(D, last) : null };
  const sa = A.sectors[last - 1];
  const sd = D.sectors[last - 1];
  const sectorDelta: [number, number, number] | null = sa && sd ? [sa[0] - sd[0], sa[1] - sd[1], sa[2] - sd[2]] : null;
  const tyres = { attacker: tyreAt(A, lap), defender: tyreAt(D, lap) };
  const dirtyAir = dirtyAirPenalty(gapNow);

  // a pass between these two this lap or last (OpenF1's on-track pass list)
  const ev = [...bundle.events].reverse().find((e) => involvesPair(e, attacker, defender) && e.lap <= lap && e.lap >= lap - 1) ?? null;
  let pass: PassInfo | null = null;
  if (ev && ev.driverNumber != null && ev.otherDriverNumber != null) {
    const by = bundle.cars.find((c) => c.driverNumber === ev.driverNumber)!;
    const of = bundle.cars.find((c) => c.driverNumber === ev.otherDriverNumber)!;
    const m = /P(\d+)/.exec(ev.message);
    pass = { lap: ev.lap, by: ev.driverNumber, of: ev.otherDriverNumber, position: m ? Number(m[1]) : null, sector: passSector(timeline, by, of, ev.lap) };
  }

  // ---- findings (most telling first) ----
  const a = code(attacker);
  const d = code(defender);
  const findings: string[] = [];
  const fmt = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}s`;
  if (gaps.length >= 3 && trend != null) {
    const first = g3[0];
    const lastG = g3[g3.length - 1];
    if (trend < -0.08) findings.push(`${a} is closing: ${first.gap.toFixed(2)}s on lap ${first.lap} → ${lastG.gap.toFixed(2)}s on lap ${lastG.lap} (${Math.abs(trend).toFixed(2)}s a lap).`);
    else if (trend > 0.08) findings.push(`${d} is pulling away: the gap grew from ${first.gap.toFixed(2)}s to ${lastG.gap.toFixed(2)}s over ${g3.length - 1} laps.`);
    else findings.push(`The gap is stable around ${lastG.gap.toFixed(2)}s at the line.`);
  }
  if (pace.attacker != null && pace.defender != null) {
    const dp = pace.attacker - pace.defender;
    if (Math.abs(dp) >= 0.05) findings.push(`Pace (last 3 clean laps): ${dp < 0 ? a : d} is ${Math.abs(dp).toFixed(2)}s a lap quicker.`);
    else findings.push(`Pace (last 3 clean laps) is level, within 0.05s.`);
  }
  if (tyres.attacker && tyres.defender) {
    const ta = tyres.attacker;
    const td = tyres.defender;
    const dAge = td.age - ta.age;
    const same = ta.compound === td.compound;
    if (!same || Math.abs(dAge) >= 3)
      findings.push(
        `Tyres: ${a} on ${ta.age}-lap-old ${ta.compound.toLowerCase()}s, ${d} on ${td.age}-lap-old ${td.compound.toLowerCase()}s` +
          (Math.abs(dAge) >= 3 ? ` (${dAge > 0 ? a : d}'s are ${Math.abs(dAge)} laps fresher).` : '.'),
      );
    else findings.push(`Tyres are matched: both on ${ta.compound.toLowerCase()}s within 2 laps of each other.`);
  }
  if (sectorDelta) {
    const best = sectorDelta.indexOf(Math.min(...sectorDelta));
    const worst = sectorDelta.indexOf(Math.max(...sectorDelta));
    if (sectorDelta[best] < -0.05) findings.push(`Last lap, ${a} gained most in sector ${best + 1} (${fmt(sectorDelta[best])}).`);
    if (sectorDelta[worst] > 0.05) findings.push(`${d} answered in sector ${worst + 1} (${fmt(-sectorDelta[worst])} for ${d}).`);
  }
  if (lapsInBoost >= 1) findings.push(`${a} has been within a second at the line for ${lapsInBoost} lap${lapsInBoost > 1 ? 's' : ''}, in range of the 2026 overtake boost.`);
  if (dirtyAir > 0.02) findings.push(`Following this close costs ${a} about ${dirtyAir.toFixed(2)}s a lap in dirty air (GhostLap model).`);
  const recentStop = (car: CarRace) => car.pits.filter((p) => p.lap >= lap - 4 && p.lap < lap).pop();
  const sa2 = recentStop(A);
  const sd2 = recentStop(D);
  if (sa2) findings.push(`${a} pitted on lap ${sa2.lap}.`);
  if (sd2) findings.push(`${d} pitted on lap ${sd2.lap}.`);

  let headline: string;
  if (pass) {
    const where = pass.sector ? ` (ahead by the end of sector ${pass.sector}, from the sector times)` : '';
    const pos = pass.position ? ` for P${pass.position}` : '';
    headline = `${code(pass.by)} passed ${code(pass.of)} on lap ${pass.lap}${pos}${where}.`;
  } else if (lapsInFight >= 3) {
    headline = `${d} has held ${a} off for ${lapsInFight} laps.`;
  } else {
    headline = `${a} is attacking ${d} for P${position}, ${gapNow.toFixed(2)}s behind.`;
  }

  return {
    attacker,
    defender,
    position,
    lap,
    gapNow,
    gaps,
    trend,
    pace,
    sectorDelta,
    tyres,
    lapsInBoost,
    lapsInFight,
    dirtyAir,
    pass,
    findings,
    headline,
  };
}
