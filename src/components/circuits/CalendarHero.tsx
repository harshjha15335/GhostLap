import type { ReactNode } from 'react';
import type { RaceSummary } from '@/types';
import { fmtDate } from '@/components/ui/primitives';
import { OfficialOutline } from './TrackOutline';
import FlagName from './FlagName';
import { calendarFacts, calendarMonths, fmtLapTime, shortName, stackedName } from './calendarFacts';
import { flagUrl } from './flags';
import { roundLabel } from './raceBits';

function Fact({ label, children, sub, tone = 'bg-cream', tilt = '' }: { label: string; children: ReactNode; sub?: ReactNode; tone?: string; tilt?: string }) {
  return (
    <div className={`min-w-0 rounded-xl border-[2.5px] border-ink px-3 py-2.5 text-ink shadow-sticker ${tone} ${tilt}`}>
      <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/75">{label}</div>
      <div className="mt-1 min-w-0">{children}</div>
      {sub && <div className="mt-1 truncate font-mono text-[10px] font-semibold text-ink/75">{sub}</div>}
    </div>
  );
}

const Big = ({ children }: { children: ReactNode }) => <div className="font-display text-[clamp(28px,3.4vw,40px)] leading-none tabular-nums">{children}</div>;

/**
 * Circuits page hero: the 2026 calendar at a glance — real season facts and a strip of every
 * layout. Pure SVG/DOM (no race bundle, no WebGL) so the page paints instantly.
 */
export default function CalendarHero({ races, onPick }: { races: RaceSummary[]; onPick: (slug: string) => void }) {
  const f = calendarFacts(races);
  return (
    <section className="pop-dots relative bg-pop-blue pb-24 pt-16 sm:pb-28" aria-labelledby="calendar-title">
      <div className="pop-halftone pop-halftone-light" />
      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6">
        <div className="inline-flex -rotate-2 items-center gap-2 rounded-md border-2 border-ink bg-cream px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-ink shadow-sticker-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-ink" />
          Circuits · {f.total} events
        </div>
        <h1
          id="calendar-title"
          className="mt-2 font-display text-[clamp(4rem,13vw,11.5rem)] uppercase leading-[0.82] tracking-[0.005em] text-cream [text-shadow:0.04em_0.05em_0_#170F33]"
        >
          <span className="text-pop-sun">2026</span>
          <br />
          Calendar
        </h1>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Fact label="Rounds" tone="bg-pop-sun" tilt="-rotate-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-[11px] font-semibold uppercase">
              <span>
                <span className="font-display text-[clamp(28px,3.4vw,40px)] leading-none">{f.completed}</span> done
              </span>
              <span>
                <span className="font-display text-2xl leading-none">{f.upcoming}</span> to go
              </span>
              <span>
                <span className="font-display text-2xl leading-none text-ink-red">{f.cancelled}</span> cancelled
              </span>
            </div>
          </Fact>
          <Fact label="Next race" sub={f.next ? `${fmtDate(f.next.date)} · ${f.next.circuitName}` : undefined} tilt="rotate-1">
            {f.next ? <FlagName country={f.next.country} text={stackedName(f.next.name)} className="text-[clamp(26px,3vw,38px)]" /> : <Big>—</Big>}
          </Fact>
          <Fact label="Shortest lap" tone="bg-pop-pink" sub={f.quickestLap ? `${shortName(f.quickestLap.race.name)} · best lap` : 'no data'} tilt="rotate-[0.6deg]">
            <Big>{f.quickestLap ? fmtLapTime(f.quickestLap.time) : '—'}</Big>
          </Fact>
          <Fact label="Longest lap" tone="bg-pop-sky" sub={f.longestLap ? `${shortName(f.longestLap.race.name)} · best lap` : 'no data'} tilt="-rotate-[0.6deg]">
            <Big>{f.longestLap ? fmtLapTime(f.longestLap.time) : '—'}</Big>
          </Fact>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-4">
          <OvertakesCard f={f} onPick={onPick} />
          <SeasonCalendar races={races} nextSlug={f.next?.slug} onPick={onPick} />
        </div>
      </div>
    </section>
  );
}

function OvertakesCard({ f, onPick }: { f: ReturnType<typeof calendarFacts>; onPick: (slug: string) => void }) {
  const max = f.overtakeTop[0]?.overtakeCount ?? 1;
  return (
    <div className="flex flex-col rounded-xl border-[2.5px] border-ink bg-cream px-3 py-2.5 text-ink shadow-sticker lg:rotate-[0.4deg]">
      <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/75">Most overtakes</div>
      <div className="mt-1 flex items-baseline gap-2">
        <Big>{f.mostOvertakes ? f.mostOvertakes.overtakeCount : '—'}</Big>
        {f.mostOvertakes && <span className="truncate font-mono text-[10px] font-semibold text-ink/75">{shortName(f.mostOvertakes.name)} · {roundLabel(f.mostOvertakes)}</span>}
      </div>
      {f.overtakeTop.length > 0 ? (
        <>
          <ol className="mt-3 space-y-2" aria-label="Races with the most overtakes">
            {f.overtakeTop.map((r, i) => (
              <li key={r.slug}>
                <button type="button" onClick={() => onPick(r.slug)} className="group block w-full text-left">
                  <div className="flex items-baseline justify-between gap-2 font-mono text-[10px] font-semibold uppercase">
                    <span className="truncate">
                      <span className="text-ink/55">{i + 1}.</span> {shortName(r.name)} <span className="text-ink/55">{roundLabel(r)}</span>
                    </span>
                    <span className="tabular-nums">{r.overtakeCount}</span>
                  </div>
                  <div className="mt-0.5 h-2 overflow-hidden rounded-full border border-ink bg-white">
                    <div className="h-full rounded-full bg-pop-pink transition-[filter] group-hover:brightness-110" style={{ width: `${(r.overtakeCount / max) * 100}%` }} />
                  </div>
                </button>
              </li>
            ))}
          </ol>
          {f.overtakeFewest && (
            <div className="mt-2 flex items-baseline justify-between gap-2 border-t-2 border-dashed border-ink/25 pt-2 font-mono text-[10px] font-semibold uppercase">
              <span className="truncate">
                <span className="text-ink/55">Fewest ·</span> {shortName(f.overtakeFewest.name)} <span className="text-ink/55">{roundLabel(f.overtakeFewest)}</span>
              </span>
              <span className="tabular-nums">{f.overtakeFewest.overtakeCount}</span>
            </div>
          )}
          <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
            <div className="rounded-md border-2 border-ink bg-pop-sun px-2 py-1.5">
              <div className="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-ink/75">Season total</div>
              <div className="font-display text-2xl leading-none tabular-nums">{f.overtakeTotal.toLocaleString('en-GB')}</div>
            </div>
            <div className="rounded-md border-2 border-ink bg-pop-sky px-2 py-1.5">
              <div className="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-ink/75">Per race</div>
              <div className="font-display text-2xl leading-none tabular-nums">{Math.round(f.overtakeAvg)}</div>
            </div>
          </div>
          <p className="mt-2 font-mono text-[9px] text-ink/60">On-track passes recorded by OpenF1, completed rounds only.</p>
        </>
      ) : (
        <p className="mt-2 font-mono text-[10px] text-ink/70">No overtake data yet.</p>
      )}
    </div>
  );
}

/** The season as a calendar: one column per month, a tile per race (day, flag, layout, round). */
function SeasonCalendar({ races, nextSlug, onPick }: { races: RaceSummary[]; nextSlug?: string; onPick: (slug: string) => void }) {
  const months = calendarMonths(races);
  return (
    <div className="rounded-xl border-[2.5px] border-ink bg-cream/95 p-2.5 shadow-sticker lg:col-span-3">
      <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/75">
        <span>Season calendar · tap a race</span>
        <span className="hidden items-center gap-3 sm:flex">
          <span className="flex items-center gap-1">
            <i className="inline-block h-2.5 w-2.5 rounded-sm border border-ink bg-white" /> raced
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2.5 w-2.5 rounded-sm border border-ink/50 bg-[#E9E4F5]" /> to come
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2.5 w-2.5 rounded-sm border border-dashed border-ink/50 bg-[#EADCCB]" /> cancelled
          </span>
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 xl:grid-cols-10">
        {months.map((m) => (
          <section key={m.month} aria-label={m.label} className="min-w-0">
            <h3 className="mb-1 flex items-baseline justify-between border-b-2 border-ink pb-0.5">
              <span className="font-display text-xl uppercase leading-none text-ink">{m.label}</span>
              <span className="font-mono text-[9px] font-semibold text-ink/60">{m.races.length}</span>
            </h3>
            <ul className="space-y-1.5">
              {m.races.map((r) => {
                const flag = flagUrl(r.country);
                const next = r.slug === nextSlug;
                const day = new Date(r.date).getUTCDate();
                return (
                  <li key={r.slug}>
                    <button
                      type="button"
                      onClick={() => onPick(r.slug)}
                      aria-label={`${r.name}, ${fmtDate(r.date)}${r.status === 'completed' ? '' : ` (${r.status})`}`}
                      title={`${roundLabel(r)} · ${r.name} · ${r.circuitName}`}
                      className={`relative flex w-full flex-col rounded-md border-2 px-1.5 pb-1 pt-1 text-left transition-transform hover:-translate-y-0.5 ${
                        r.status === 'cancelled'
                          ? 'border-dashed border-ink/40 bg-[repeating-linear-gradient(45deg,#F2E6D9_0_6px,#E3D3C2_6px_12px)]'
                          : r.status === 'upcoming'
                            ? 'border-ink/50 bg-[#E9E4F5]'
                            : 'border-ink bg-white'
                      } ${next ? 'ring-2 ring-pop-pink ring-offset-1' : ''}`}
                    >
                      {next && (
                        <span className="absolute -right-1 -top-2 rotate-3 rounded-[3px] border border-ink bg-pop-pink px-1 font-mono text-[8px] font-bold text-ink">NEXT</span>
                      )}
                      <span className="flex items-center justify-between gap-1">
                        <span className={`font-display text-[22px] leading-none tabular-nums text-ink ${r.status === 'cancelled' ? 'line-through decoration-2' : ''}`}>{day}</span>
                        {flag && <img src={flag} alt="" className="h-3 w-4 -rotate-6 rounded-[2px] object-cover shadow-[0_0_0_1.5px_#170F33]" />}
                      </span>
                      {r.outline ? (
                        <OfficialOutline outline={r.outline} color="#170F33" halo="rgba(45,59,255,0.12)" strokeWidth={6} className={`my-0.5 h-12 w-full ${r.status === 'cancelled' ? 'opacity-40' : ''}`} />
                      ) : (
                        <span className="my-0.5 h-12 w-full" />
                      )}
                      <span className="truncate font-mono text-[9px] font-bold uppercase leading-tight text-ink">{shortName(r.name).replace(/ GP$/, '')}</span>
                      <span className="font-mono text-[8px] font-semibold uppercase leading-tight text-ink/60">
                        {r.status === 'cancelled' ? 'cancelled' : roundLabel(r)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
