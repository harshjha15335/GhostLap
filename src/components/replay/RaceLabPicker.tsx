import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Play, Video, Wind, Thermometer, Ghost, Eye } from 'lucide-react';
import type { RaceSummary } from '@/types';
import Loader from '@/components/ui/Loader';
import { Segmented, StatPlate, StatusBadge, fmtDate } from '@/components/ui/primitives';
import { useDriverLookup, useSeason } from '@/store/seasonStore';
import FlagName from '@/components/circuits/FlagName';
import { DriverRow, FlagCounts, launchHref, roundLabel } from '@/components/circuits/raceBits';
import { stackedName } from '@/components/circuits/calendarFacts';
import RaceLabCards from './RaceLabCards';
import { loadRace } from '@/engine/dataLoader';

type Filter = 'replay' | 'all';

const playable = (r: RaceSummary) => r.status === 'completed' && r.hasBundle;

/** Start loading a race's data and scenery as soon as it is picked, so Start replay opens fast. */
const warm = (slug: string) => {
  void loadRace(slug).catch(() => {});
  void import('@/components/track/CircuitEnvironment').then((m) => m.preloadCircuitScenery(slug, 'low'));
};

const fmtLap = (s: number) => {
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(3).padStart(6, '0')}`;
};

/**
 * The Race Lab's pit wall (wide screens). A timing-tower list of rounds on the left, a briefing for the
 * selected race on the right (the race's own numbers, podium, the tools the replay offers) and one
 * button that starts it. Deliberately unlike the Circuits page's card grid: this screen is about
 * picking a race to watch, not browsing venues. Nothing 3D loads until a replay starts.
 */
const WIDE = '(min-width: 1024px)';
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

/** /replay: the pit wall on wide screens; phones and tablets keep the original card list. */
export default function RaceLabPicker() {
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);
  return wide ? <PitWall /> : <RaceLabCards />;
}

function PitWall() {
  const season = useSeason();
  const [filter, setFilter] = useState<Filter>('replay');
  const [picked, setPicked] = useState<string | null>(null);
  const briefingRef = useRef<HTMLDivElement>(null);

  const races = useMemo(() => {
    const all = season?.races ?? [];
    return filter === 'replay' ? all.filter(playable) : all;
  }, [season, filter]);

  if (!season) return <Loader label="Loading the season…" />;
  const ready = season.races.filter(playable);
  // default: the most recent race that can be replayed
  const fallback = ready[ready.length - 1] ?? season.races[0];
  const selected = season.races.find((r) => r.slug === picked) ?? fallback;

  const choose = (slug: string) => {
    setPicked(slug);
    warm(slug);
    // on narrow screens the briefing sits above the list: bring it into view
    if (window.matchMedia('(max-width: 1023px)').matches) briefingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="min-h-screen bg-ink pt-12 text-cream">
      <section className="relative overflow-hidden border-b-[2.5px] border-pop-pink/60">
        <div className="pop-halftone pop-halftone-light opacity-20" />
        <div className="relative mx-auto flex max-w-[1600px] flex-wrap items-end justify-between gap-6 px-4 pb-8 pt-10 sm:px-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border-2 border-pop-pink px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-pop-pink">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pop-pink motion-reduce:animate-none" />
              Pit wall · {ready.length} races ready to replay
            </div>
            <h1 className="mt-3 font-display text-[clamp(3.2rem,9vw,7.5rem)] uppercase leading-[0.85]">
              Race <span className="text-pop-pink">Lab</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm text-cream/75">
              Choose a Grand Prix and watch all 22 cars race again from the real timing data, with the safety car, retirements,
              airflow and a What If ghost for any strategy call.
            </p>
          </div>
          <div className="rounded-lg bg-cream p-1">
            <Segmented<Filter>
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'replay', label: `Ready ${ready.length}` },
                { value: 'all', label: `Whole calendar ${season.races.length}` },
              ]}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(320px,440px)_minmax(0,1fr)]">
        {/* timing tower */}
        <section aria-label="Races" className="order-2 lg:order-1">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-cream/80">
            <span>Round · Grand Prix</span>
            <span>Winner</span>
          </div>
          <ol className="overflow-hidden rounded-xl border-2 border-cream/15">
            {races.map((r) => (
              <TowerRow key={r.slug} race={r} active={r.slug === selected.slug} onPick={() => choose(r.slug)} />
            ))}
          </ol>
        </section>

        {/* briefing */}
        <div ref={briefingRef} className="order-1 scroll-mt-16 lg:order-2">
          <div className="lg:sticky lg:top-16">
            <Briefing race={selected} />
          </div>
        </div>
      </div>
    </main>
  );
}

function TowerRow({ race, active, onPick }: { race: RaceSummary; active: boolean; onPick: () => void }) {
  const { code, color } = useDriverLookup();
  const ok = playable(race);
  const winner = race.podium[0];
  return (
    <li className="border-b border-cream/10 last:border-b-0">
      <button
        type="button"
        onClick={onPick}
        aria-current={active ? 'true' : undefined}
        className={`grid w-full grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-pop-sun ${
          active ? 'bg-pop-pink text-ink' : 'hover:bg-cream/5'
        } ${ok ? '' : 'opacity-55'}`}
      >
        <span className={`font-display text-2xl leading-none ${active ? 'text-ink' : 'text-cream'}`}>{roundLabel(race)}</span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold">{race.name.replace(/ Grand Prix$/, '')}</span>
          <span className={`block truncate font-mono text-[11px] ${active ? 'text-ink/80' : 'text-cream/80'}`}>
            {fmtDate(race.date)} · {race.circuitName}
            {race.safetyCars > 0 && ' · SC'}
            {race.redFlags > 0 && ' · RED'}
          </span>
        </span>
        {winner != null ? (
          <span className="inline-flex items-center gap-1 rounded-[4px] bg-white py-0.5 pr-1.5 font-mono text-[11px] font-semibold text-ink">
            <span className="h-5 w-[5px]" style={{ background: color(winner) }} />
            {code(winner)}
          </span>
        ) : (
          <span className={`font-mono text-[10px] uppercase ${active ? 'text-ink/70' : 'text-cream/50'}`}>
            {race.status === 'cancelled' ? 'not held' : race.status === 'upcoming' ? 'to come' : 'no data'}
          </span>
        )}
      </button>
    </li>
  );
}

function Briefing({ race }: { race: RaceSummary }) {
  const { code } = useDriverLookup();
  const ok = playable(race);
  return (
    <article className="overflow-hidden rounded-2xl border-[2.5px] border-ink bg-cream text-ink shadow-pop-pink">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b-[2.5px] border-ink px-5 pb-4 pt-4">
        <div className="min-w-0">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/70">
            {roundLabel(race)} · {fmtDate(race.date)} · {race.circuitName}
          </div>
          <FlagName country={race.country} text={stackedName(race.name)} className="fn-solid mt-1 text-[clamp(30px,4vw,48px)]" />
        </div>
        <StatusBadge status={race.status} />
      </header>

      <div className="grid grid-cols-1 gap-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* the lap, traced like a racing line on the pit-wall screen */}
        <div className="relative flex min-h-[240px] items-center justify-center bg-ink p-4 md:border-r-[2.5px] md:border-ink">
          {race.outline ? <RacingLine key={race.slug} outline={race.outline} /> : <span className="font-mono text-xs text-cream/60">No layout</span>}
          {race.totalLaps != null && (
            <span className="absolute bottom-3 left-3 rounded-[4px] bg-pop-sun px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
              {race.totalLaps} laps
            </span>
          )}
        </div>

        <div className="flex flex-col gap-3 p-4">
          {race.status === 'completed' ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <StatPlate label="Overtakes" value={race.overtakeCount} />
                <StatPlate label="Retirements" value={race.dnfCount} />
                <StatPlate
                  label="Winning margin"
                  value={race.winnerGapSeconds != null ? `+${race.winnerGapSeconds.toFixed(3)}s` : '—'}
                  accent="#0A6B2A"
                />
                <StatPlate
                  label="Fastest lap"
                  value={race.fastestLap ? fmtLap(race.fastestLap.time) : '—'}
                  sub={race.fastestLap ? code(race.fastestLap.driverNumber) : undefined}
                  accent="#5A14E0"
                />
              </div>
              <FlagCounts race={race} />
              <DriverRow label="Podium" numbers={race.podium} />
              <DriverRow label="Front row" numbers={race.qualifyingTop3.slice(0, 2)} />
            </>
          ) : (
            <p className="font-mono text-[11px] text-ink/70">
              {race.status === 'upcoming' ? 'This race has not been run yet. Its replay appears here after the chequered flag.' : 'This race was not held.'}
            </p>
          )}

          <ul className="flex flex-wrap gap-1.5 pt-1" aria-label="In the replay">
            {[
              { icon: Video, t: 'Broadcast cam' },
              { icon: Eye, t: 'Top-down' },
              { icon: Wind, t: 'Airflow' },
              { icon: Thermometer, t: 'Tyre heat' },
              { icon: Ghost, t: 'What If ghost' },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink/30 px-2 py-0.5 font-mono text-[10px] text-ink/80">
                <Icon size={11} aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-2">
            {ok ? (
              <Link
                to={launchHref(race.slug)}
                className="flex h-12 items-center justify-center gap-2 rounded-lg border-2 border-ink bg-pop-pink font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-ink shadow-sticker-sm transition-transform hover:-translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <Play size={15} fill="currentColor" /> Start replay
              </Link>
            ) : (
              <div className="flex h-12 items-center justify-center rounded-lg border-2 border-dashed border-ink/30 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/60">
                {race.status === 'cancelled' ? 'Not held' : race.status === 'upcoming' ? 'Not raced yet' : 'No replay data'}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** The circuit outline drawn once like a car tracing the lap, then held, with a pulsing start line. */
function RacingLine({ outline }: { outline: [number, number][] }) {
  const d = useMemo(() => outline.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + 'Z', [outline]);
  const [sx, sy] = outline[0];
  return (
    <svg viewBox="-6 -6 112 112" className="h-full max-h-[320px] w-full" aria-hidden="true">
      <path d={d} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={9} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="rgba(255,247,238,0.25)" strokeWidth={3} strokeLinejoin="round" />
      <path
        d={d}
        fill="none"
        stroke="#FF2E88"
        strokeWidth={3.2}
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={1}
        className="racelab-trace"
      />
      <circle cx={sx} cy={sy} r={3.4} fill="#FFD23F" stroke="#170F33" strokeWidth={1.2} />
      <style>{`
        .racelab-trace { stroke-dasharray: 1; stroke-dashoffset: 1; animation: racelab-trace 2.4s cubic-bezier(.6,.1,.3,1) forwards; }
        @keyframes racelab-trace { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) { .racelab-trace { animation: none; stroke-dashoffset: 0; } }
      `}</style>
    </svg>
  );
}
