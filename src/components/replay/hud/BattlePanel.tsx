import { useState } from 'react';
import { ChevronDown, Swords } from 'lucide-react';
import { useRaceLab } from '@/store/raceLabStore';
import { useDriverLookup } from '@/store/seasonStore';
import { useTicker } from '../lib/frame';
import { buildRaceScene } from '../lib/raceScene';
import { towerOrder } from '../lib/towerOrder';
import { analyseBattle, pickBattle, type BattleAnalysis } from '../lib/battle';
import { TyreChip } from './TimingTower';

/**
 * Live battle analysis: the fight on track right now (the focus driver's, else the closest
 * in the top 10), explained from the race data: gap trend, pace, tyres, sectors, the
 * overtake-boost window and, once it happens, where the pass was completed.
 */
export function BattlePanel() {
  useTicker(3);
  const [open, setOpen] = useState(true);
  const { timeline, time, focusDriver, bundle } = useRaceLab.getState();
  useRaceLab((s) => s.focusDriver);
  const lookup = useDriverLookup();
  if (!timeline || !bundle) return null;
  const scene = buildRaceScene(bundle, timeline);
  const states = towerOrder(timeline.statesAt(time), scene.plans, scene.idxByDriver, time, scene.lt.length);
  const pair = pickBattle(states, focusDriver, timeline.trackStatusAt(time) !== null);
  if (!pair) return null;
  const a = analyseBattle(
    bundle,
    timeline,
    pair.attacker.driverNumber,
    pair.defender.driverNumber,
    pair.defender.position,
    pair.attacker.lap,
    pair.attacker.gapAhead,
    (dn) => lookup.code(dn),
  );

  return (
    <section
      aria-label="Battle analysis"
      className="pointer-events-auto w-[300px] overflow-hidden rounded-xl border-2 border-ink bg-cream-light text-ink shadow-sticker"
    >
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 border-b-2 border-ink bg-pop-uv px-2.5 py-1.5 text-left text-cream">
        <Swords size={15} />
        <span className="font-display text-lg leading-none tracking-wide">BATTLE · P{a.position}</span>
        <span className="ml-auto font-mono text-[10px] font-semibold">LAP {a.lap}</span>
        <ChevronDown size={14} className={`transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      <div className="flex items-center gap-2 px-2.5 pt-2">
        <Driver dn={a.defender} role="ahead" />
        <span className="font-mono text-[11px] font-bold tabular-nums text-ink/70">{a.gapNow.toFixed(2)}s</span>
        <Driver dn={a.attacker} role="behind" />
      </div>
      <p className="px-2.5 pt-1.5 text-[12px] font-semibold leading-snug">{a.headline}</p>
      {open && <Detail a={a} />}
    </section>
  );
}

function Driver({ dn, role }: { dn: number; role: 'ahead' | 'behind' }) {
  const lookup = useDriverLookup();
  return (
    <span className="flex min-w-0 flex-1 items-center gap-1.5">
      <span className="h-6 w-1.5 shrink-0 rounded-[2px] ring-1 ring-ink" style={{ background: lookup.color(dn) }} />
      <span className="min-w-0">
        <span className="block font-display text-lg leading-none">{lookup.code(dn)}</span>
        <span className="block font-mono text-[8px] uppercase tracking-[0.16em] text-ink/60">{role === 'ahead' ? 'defending' : 'attacking'}</span>
      </span>
    </span>
  );
}

function Detail({ a }: { a: BattleAnalysis }) {
  const lookup = useDriverLookup();
  const ca = lookup.code(a.attacker);
  const cd = lookup.code(a.defender);
  return (
    <div className="space-y-2 px-2.5 pb-2.5 pt-2">
      {a.gaps.length >= 2 && <GapSpark gaps={a.gaps} />}
      <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
        <span className="text-ink/60" />
        <span className="font-bold">{cd}</span>
        <span className="font-bold">{ca}</span>
        <span className="text-ink/60">Pace</span>
        <span className="tabular-nums">{a.pace.defender ? a.pace.defender.toFixed(2) : '—'}</span>
        <span className="tabular-nums">{a.pace.attacker ? a.pace.attacker.toFixed(2) : '—'}</span>
        <span className="text-ink/60">Tyres</span>
        <span>{a.tyres.defender ? <TyreChip compound={a.tyres.defender.compound} age={a.tyres.defender.age} /> : '—'}</span>
        <span>{a.tyres.attacker ? <TyreChip compound={a.tyres.attacker.compound} age={a.tyres.attacker.age} /> : '—'}</span>
      </div>
      {a.sectorDelta && (
        <div className="flex gap-1 font-mono text-[10px]">
          {a.sectorDelta.map((d, i) => (
            <span
              key={i}
              className={`flex-1 rounded-[4px] border border-ink px-1 py-0.5 text-center tabular-nums ${d < -0.02 ? 'bg-pop-pink/80' : d > 0.02 ? 'bg-pop-sky' : 'bg-white'}`}
              title={`Sector ${i + 1}, last lap: ${ca} minus ${cd}`}
            >
              S{i + 1} {d >= 0 ? '+' : '−'}
              {Math.abs(d).toFixed(2)}
            </span>
          ))}
        </div>
      )}
      <ul className="space-y-1 text-[11px] leading-snug">
        {a.findings.slice(0, 6).map((f) => (
          <li key={f} className="flex gap-1.5">
            <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <p className="font-mono text-[8.5px] leading-snug text-ink/55">
        From lap, sector, tyre and pit data, and OpenF1&apos;s on-track pass list. Sector deltas: {ca} minus {cd} (pink = {ca} quicker).
      </p>
    </div>
  );
}

/** gap at the line, last laps (attacker behind defender; 0 = level) */
function GapSpark({ gaps }: { gaps: { lap: number; gap: number }[] }) {
  const W = 276;
  const H = 46;
  const max = Math.max(1.2, ...gaps.map((g) => Math.abs(g.gap)));
  const x = (i: number) => 6 + (i / Math.max(1, gaps.length - 1)) * (W - 12);
  const y = (g: number) => 6 + (1 - (g + max) / (2 * max)) * (H - 12);
  const d = gaps.map((g, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(g.gap).toFixed(1)}`).join(' ');
  return (
    <div className="rounded-md border border-ink bg-white">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-[46px] w-full" role="img" aria-label="Gap at the line over the last laps">
        <rect x="0" y={y(1)} width={W} height={y(0) - y(1)} fill="#FF2E88" opacity="0.12" />
        <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="#170F33" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
        <path d={d} fill="none" stroke="#2D3BFF" strokeWidth="2" />
        {gaps.map((g, i) => (
          <circle key={g.lap} cx={x(i)} cy={y(g.gap)} r="2.2" fill="#2D3BFF" />
        ))}
      </svg>
      <div className="flex justify-between px-1.5 pb-0.5 font-mono text-[8px] text-ink/60">
        <span>L{gaps[0].lap}</span>
        <span>gap at the line · pink band = within 1s</span>
        <span>L{gaps[gaps.length - 1].lap}</span>
      </div>
    </div>
  );
}
