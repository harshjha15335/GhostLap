import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import type { RaceSummary } from '@/types';
import Loader from '@/components/ui/Loader';
import { CurvedSheet, Segmented, StatusBadge, fmtDate } from '@/components/ui/primitives';
import { useSeason } from '@/store/seasonStore';
import FlagName from '@/components/circuits/FlagName';
import { OfficialOutline } from '@/components/circuits/TrackOutline';
import { DriverRow, FlagCounts, launchHref, roundLabel } from '@/components/circuits/raceBits';
import { stackedName } from '@/components/circuits/calendarFacts';

type Filter = 'replay' | 'all';

/**
 * /replay on phones (the original picker): pick a race to open in the 3D Race Lab (nothing loads until one is chosen, like
 * the Circuits page). Only completed rounds with a race bundle can be replayed.
 */
export default function RaceLabCards() {
  const season = useSeason();
  const [filter, setFilter] = useState<Filter>('replay');
  const races = useMemo(() => {
    const all = season?.races ?? [];
    return filter === 'replay' ? all.filter((r) => r.status === 'completed' && r.hasBundle) : all;
  }, [season, filter]);
  if (!season) return <Loader label="Loading the season…" />;
  const ready = season.races.filter((r) => r.status === 'completed' && r.hasBundle).length;

  return (
    <main className="min-h-screen bg-pop-papaya pt-12">
      <section className="pop-dots relative bg-pop-papaya pb-20 pt-12">
        <div className="pop-halftone pop-halftone-light" />
        <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6">
          <div className="inline-flex -rotate-2 items-center gap-2 rounded-md border-2 border-ink bg-cream px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-ink shadow-sticker-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-ink" />
            3D replay · {ready} races ready
          </div>
          <h1 className="mt-2 font-display text-[clamp(4rem,13vw,11.5rem)] uppercase leading-[0.82] text-cream [text-shadow:0.04em_0.05em_0_#170F33]">
            Race <span className="text-pop-sun">Lab</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm font-medium text-ink">
            Pick a Grand Prix to replay all 22 cars from the real timing data, with the safety car, retirements, airflow, and a
            What If ghost for any strategy call.
          </p>
          <div className="mt-6">
            <Segmented<Filter>
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'replay', label: `Ready to replay ${ready}` },
                { value: 'all', label: `Whole calendar ${season.races.length}` },
              ]}
            />
          </div>
        </div>
      </section>
      <CurvedSheet bg="bg-cream" depth={72} className="pb-24">
        <ul className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 px-4 sm:grid-cols-2 sm:px-6 xl:grid-cols-3">
          {races.map((r) => (
            <RaceTile key={r.slug} race={r} />
          ))}
        </ul>
      </CurvedSheet>
    </main>
  );
}

function RaceTile({ race }: { race: RaceSummary }) {
  const playable = race.status === 'completed' && race.hasBundle;
  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl border-[2.5px] border-ink bg-white shadow-sticker ${playable ? '' : 'opacity-70'}`}>
      <div className="relative flex h-36 items-center justify-center border-b-[2.5px] border-ink bg-pop-sky/60">
        <span className="absolute left-3 top-2 font-display text-3xl leading-none text-ink">{roundLabel(race)}</span>
        {race.outline && <OfficialOutline outline={race.outline} color="#170F33" halo="rgba(255,255,255,0.7)" strokeWidth={5} className="h-[80%] w-[80%]" />}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 text-ink">
        <div className="flex items-start justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold text-ink/70">
            {fmtDate(race.date)} · {race.circuitName}
          </span>
          <StatusBadge status={race.status} />
        </div>
        <FlagName country={race.country} text={stackedName(race.name)} className="text-[clamp(28px,3vw,40px)]" />
        {race.status === 'completed' && (
          <>
            <DriverRow label="Podium" numbers={race.podium} />
            <FlagCounts race={race} />
          </>
        )}
        <div className="mt-auto pt-2">
          {playable ? (
            <Link
              to={launchHref(race.slug)}
              className="flex h-11 items-center justify-center gap-2 rounded-lg border-2 border-ink bg-pop-pink font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink shadow-sticker-sm transition-transform hover:-translate-y-px"
            >
              <Play size={14} fill="currentColor" /> Open in Race Lab
            </Link>
          ) : (
            <div className="flex h-11 items-center justify-center rounded-lg border-2 border-dashed border-ink/30 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/60">
              {race.status === 'cancelled' ? 'Not held' : race.status === 'upcoming' ? 'Not raced yet' : 'No replay data'}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
