import { useEffect, useMemo, useState } from 'react';
import type { QualiData, QualiDriver } from '@/types';
import { loadQuali } from '@/engine/dataLoader';
import { useDriverLookup } from '@/store/seasonStore';
import { DriverChip } from '@/components/ui/primitives';
import { SECTOR_COLORS } from './TrackOutline';
import { fmtQ, headToHead, qualiStats } from './qualiStats';

/**
 * Qualifying analysis for one round (Circuits inspector, "Qualifying" tab): the Q1/Q2/Q3
 * classification with the knockout lines, pole margin, how close each cut was, sector
 * bests, ideal laps, speed traps and teammate head-to-heads. Published OpenF1 data only.
 */
export default function QualiAnalysis({ slug }: { slug: string }) {
  const [data, setData] = useState<QualiData | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    setData(undefined);
    loadQuali(slug).then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, [slug]);
  if (data === undefined) return <p className="font-mono text-[11px] text-ink/70">Loading qualifying…</p>;
  if (data === null || !data.drivers.length)
    return <p className="rounded-lg border-2 border-dashed border-ink/30 p-3 font-mono text-[11px] text-ink/70">No qualifying data for this round.</p>;
  return <Analysis q={data} />;
}

const sign = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(3)}`;

function Analysis({ q }: { q: QualiData }) {
  const lookup = useDriverLookup();
  const s = useMemo(() => qualiStats(q), [q]);
  const chip = (dn: number) => <DriverChip code={lookup.code(dn)} color={lookup.color(dn)} title={lookup.driver(dn)?.fullName} />;

  const teammates = useMemo(() => {
    const byTeam = new Map<string, QualiDriver[]>();
    for (const d of q.drivers) {
      const team = lookup.driver(d.driverNumber)?.teamId;
      if (!team) continue;
      byTeam.set(team, [...(byTeam.get(team) ?? []), d]);
    }
    const out: { a: QualiDriver; b: QualiDriver; part: number; delta: number }[] = [];
    for (const ds of byTeam.values()) {
      if (ds.length !== 2) continue;
      const h = headToHead(ds[0], ds[1]);
      if (!h) continue;
      const [a, b] = h.delta <= 0 ? [ds[0], ds[1]] : [ds[1], ds[0]];
      out.push({ a, b, part: h.part, delta: Math.abs(h.delta) });
    }
    return out.sort((x, y) => x.delta - y.delta);
  }, [q, lookup]);

  return (
    <div className="flex flex-col gap-3 text-ink">
      {/* headline facts */}
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Pole" tone="bg-pop-sun">
          {s.pole && (
            <span className="flex items-center gap-1.5">
              {chip(s.pole.driverNumber)} <span className="font-display text-xl leading-none tabular-nums">{fmtQ(s.poleTime)}</span>
            </span>
          )}
        </Stat>
        <Stat label="Pole margin" tone="bg-white">
          <span className="font-display text-xl leading-none tabular-nums">{s.poleMargin != null ? `${s.poleMargin.toFixed(3)}s` : '—'}</span>
        </Stat>
        {s.topSpeed && (
          <Stat label="Speed trap" tone="bg-pop-sky">
            <span className="flex items-center gap-1.5">
              {chip(s.topSpeed.driverNumber)} <span className="font-display text-xl leading-none tabular-nums">{s.topSpeed.kmh}</span>
              <span className="font-mono text-[9px]">km/h</span>
            </span>
          </Stat>
        )}
        {s.bestIdeal && (
          <Stat label="Best ideal lap" tone="bg-white">
            <span className="flex items-center gap-1.5">
              {chip(s.bestIdeal.driverNumber)} <span className="font-display text-xl leading-none tabular-nums">{fmtQ(s.bestIdeal.time)}</span>
            </span>
          </Stat>
        )}
      </div>

      {/* knockout lines */}
      {s.cuts.length > 0 && (
        <Card title="Knockout lines">
          <ul className="space-y-1.5 text-[11px] leading-snug">
            {s.cuts.map((c) => (
              <li key={c.part} className="flex flex-wrap items-center gap-1">
                <span className="w-7 font-mono text-[10px] font-bold">Q{c.part}</span>
                {chip(c.lastIn.driverNumber)}
                <span>through (P{c.lastIn.position}),</span>
                {chip(c.firstOut.driverNumber)}
                <span>out (P{c.firstOut.position})</span>
                <span className="ml-auto font-mono text-[10px] font-bold tabular-nums">
                  {c.margin >= 0 ? `by ${c.margin.toFixed(3)}s` : 'quicker time, classified behind'}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* sector bests */}
      {s.sectorKings.length === 3 && (
        <Card title="Fastest sectors of the session">
          <div className="grid grid-cols-3 gap-1.5">
            {s.sectorKings.map((k) => (
              <div key={k.sector} className="rounded-md border-2 border-ink bg-white px-1.5 py-1">
                <div className="flex items-center gap-1 font-mono text-[9px] font-bold">
                  <i className="inline-block h-2 w-3 rounded-sm" style={{ background: SECTOR_COLORS[k.sector - 1] }} /> S{k.sector}
                </div>
                <div className="mt-0.5 flex items-center gap-1">
                  {chip(k.driverNumber)}
                  <span className="font-mono text-[11px] font-bold tabular-nums">{k.time.toFixed(3)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* classification */}
      <Card title="Classification">
        <div className="overflow-x-auto">
          <table className="w-full font-mono text-[10.5px]">
            <thead>
              <tr className="text-left text-[9px] uppercase tracking-[0.12em] text-ink/60">
                <th className="py-1 pr-1">P</th>
                <th className="pr-1">Driver</th>
                <th className="pr-1 text-right">Q1</th>
                <th className="pr-1 text-right">Q2</th>
                <th className="pr-1 text-right">Q3</th>
                <th className="text-right">Gap</th>
              </tr>
            </thead>
            <tbody>
              {q.drivers.map((d, i) => {
                const prev = q.drivers[i - 1];
                const cut = prev && prev.reached > d.reached && d.reached > 0;
                const gap = d.gap[d.reached - 1];
                return (
                  <tr key={d.driverNumber} className={`${cut ? 'border-t-2 border-dashed border-ink-red' : 'border-t border-ink/10'}`}>
                    <td className="py-1 pr-1 font-bold">{d.position ?? '—'}</td>
                    <td className="pr-1">{chip(d.driverNumber)}</td>
                    {[0, 1, 2].map((k) => (
                      <td key={k} className={`pr-1 text-right tabular-nums ${d.reached === k + 1 ? 'font-bold' : 'text-ink/60'}`}>
                        {d.q[k] != null ? fmtQ(d.q[k]) : ''}
                      </td>
                    ))}
                    <td className="text-right tabular-nums text-ink/70">{d.position === 1 ? '—' : gap != null ? `+${gap.toFixed(3)}` : ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-1.5 font-mono text-[9px] text-ink/60">Bold: each driver&apos;s time in the last part they reached. Dashed red: knockout line.</p>
      </Card>

      {/* teammates */}
      {teammates.length > 0 && (
        <Card title="Teammate head-to-head">
          <ul className="space-y-1 text-[11px]">
            {teammates.map((t) => (
              <li key={t.a.driverNumber} className="flex items-center gap-1.5">
                {chip(t.a.driverNumber)}
                <span className="text-ink/60">beat</span>
                {chip(t.b.driverNumber)}
                <span className="ml-auto font-mono text-[10px] font-bold tabular-nums">
                  {t.delta.toFixed(3)}s <span className="font-normal text-ink/60">Q{t.part}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* left on the table */}
      {s.leftOnTable.length > 0 && (
        <Card title="Time left on the table">
          <p className="mb-1.5 text-[11px] leading-snug text-ink/80">Best lap minus ideal lap (the driver&apos;s best three sectors, from any laps).</p>
          <ul className="space-y-1 text-[11px]">
            {s.leftOnTable.slice(0, 5).map((l) => (
              <li key={l.driverNumber} className="flex items-center gap-1.5">
                {chip(l.driverNumber)}
                <span className="font-mono text-[10px] text-ink/70">
                  {fmtQ(l.best)} → {fmtQ(l.ideal)}
                </span>
                <span className="ml-auto font-mono text-[10px] font-bold tabular-nums">{sign(l.delta)}s</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <p className="font-mono text-[9px] leading-snug text-ink/60">Source: OpenF1 qualifying results and lap timing.</p>
    </div>
  );
}

function Stat({ label, tone, children }: { label: string; tone: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-lg border-2 border-ink px-2 py-1.5 shadow-sticker-sm ${tone}`}>
      <div className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.18em] text-ink/70">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border-2 border-ink bg-cream-light p-2.5">
      <h3 className="mb-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-ink/75">{title}</h3>
      {children}
    </section>
  );
}
