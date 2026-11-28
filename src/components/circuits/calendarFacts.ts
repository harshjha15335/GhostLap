import type { RaceSummary } from '@/types';

export interface CalendarFacts {
  total: number;
  completed: number;
  upcoming: number;
  cancelled: number;
  /** the next upcoming round (first one dated on/after `now`, else the first upcoming) */
  next: RaceSummary | null;
  /** quickest race fastest lap of the season */
  quickestLap: { race: RaceSummary; time: number } | null;
  /** slowest race fastest lap (the longest lap on the calendar by time) */
  longestLap: { race: RaceSummary; time: number } | null;
  /** completed race with the most on-track overtakes */
  mostOvertakes: RaceSummary | null;
  /** completed races ranked by overtakes (most first, up to 8) */
  overtakeTop: RaceSummary[];
  /** completed race with the fewest overtakes (among those that report any) */
  overtakeFewest: RaceSummary | null;
  /** overtakes across the completed races that report any */
  overtakeTotal: number;
  /** average overtakes per completed race that reports any (0 if none) */
  overtakeAvg: number;
}

export interface CalendarMonth {
  /** 0..11 (UTC) */
  month: number;
  label: string;
  races: RaceSummary[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Races grouped by calendar month (UTC race date), months and races in date order. */
export function calendarMonths(races: RaceSummary[]): CalendarMonth[] {
  const out: CalendarMonth[] = [];
  for (const r of [...races].sort((a, b) => a.date.localeCompare(b.date))) {
    const m = new Date(r.date).getUTCMonth();
    let g = out[out.length - 1];
    if (!g || g.month !== m) out.push((g = { month: m, label: MONTHS[m], races: [] }));
    g.races.push(r);
  }
  return out;
}

/** Season facts for the calendar hero — derived only from the season summary data. */
export function calendarFacts(races: RaceSummary[], now: Date = new Date()): CalendarFacts {
  const completed = races.filter((r) => r.status === 'completed');
  const upcoming = races.filter((r) => r.status === 'upcoming');
  const cancelled = races.filter((r) => r.status === 'cancelled');
  const byDate = [...upcoming].sort((a, b) => a.date.localeCompare(b.date));
  // compare by day so a race later today still counts as "next"
  const today = now.toISOString().slice(0, 10);
  const next = byDate.find((r) => r.date.slice(0, 10) >= today) ?? byDate[0] ?? null;

  let quickestLap: CalendarFacts['quickestLap'] = null;
  let longestLap: CalendarFacts['longestLap'] = null;
  let mostOvertakes: RaceSummary | null = null;
  for (const r of completed) {
    const t = r.fastestLap?.time;
    if (t != null && t > 0) {
      if (!quickestLap || t < quickestLap.time) quickestLap = { race: r, time: t };
      if (!longestLap || t > longestLap.time) longestLap = { race: r, time: t };
    }
    if (r.overtakeCount > 0 && (!mostOvertakes || r.overtakeCount > mostOvertakes.overtakeCount)) mostOvertakes = r;
  }
  const withOvertakes = completed.filter((r) => r.overtakeCount > 0);
  const ranked = [...withOvertakes].sort((a, b) => b.overtakeCount - a.overtakeCount);
  const overtakeTop = ranked.slice(0, 8);
  const overtakeTotal = withOvertakes.reduce((n, r) => n + r.overtakeCount, 0);
  return {
    total: races.length,
    completed: completed.length,
    upcoming: upcoming.length,
    cancelled: cancelled.length,
    next,
    quickestLap,
    longestLap,
    mostOvertakes,
    overtakeTop,
    overtakeFewest: ranked.length > 8 ? ranked[ranked.length - 1] : null,
    overtakeTotal,
    overtakeAvg: withOvertakes.length ? overtakeTotal / withOvertakes.length : 0,
  };
}

/** 1:23.456 */
export const fmtLapTime = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(3).padStart(6, '0')}`;

/** "Australian Grand Prix" → "Australian GP" */
export const shortName = (name: string) => name.replace(/ Grand Prix$/, ' GP');

/** "Australian Grand Prix" → "Australian\nGrand Prix" (two lines: a flag-friendly aspect ratio) */
export const stackedName = (name: string) => name.replace(/ Grand Prix$/, '\nGrand Prix');
