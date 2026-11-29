import * as THREE from 'three';
import type { CarState, Compound } from '@/types';
import type { RaceScene } from './raceScene';
import { sampleLane } from './laneTrack';

/**
 * MODELLED tyre temperatures for the Race Lab thermal view.
 *
 * No public source publishes F1 tyre temperatures (OpenF1 and the timing feed carry none),
 * so these are estimates, labelled as such everywhere they are shown. They are a
 * deterministic function of real inputs at time t (seek-safe, no history):
 *   - compound → an illustrative working window (centre = baseline)
 *   - tyre age → worn, thinner tread runs hotter
 *   - corners  → the outside tyres load up (smoothed track curvature just behind the car)
 *   - dirty air → sliding behind another car within ~2 s heats the tyres
 *   - safety car / VSC → slower running cools them
 *   - pit stop / race start → fresh, cooler tyres warm up over the first minute or so
 * Index order everywhere: [FL, FR, RL, RR].
 */

/** illustrative working windows (°C) used for colouring; not Pirelli figures */
export const WINDOW: Record<Compound, [number, number]> = {
  SOFT: [90, 110],
  MEDIUM: [95, 115],
  HARD: [100, 120],
  INTERMEDIATE: [60, 85],
  WET: [45, 70],
};

const WARM_TAU = 35; // s: warm-up after a stop / the start
const COLD_DROP = 32; // °C below the window centre on fresh tyres
const NEUTRAL_DROP = 26; // °C cooler at safety-car pace
const NEUTRAL_IN = 25; // s
const NEUTRAL_OUT = 20; // s

interface ThermalCtx {
  /** per driver: race times their tyres were fitted (0 = start, then each pit exit) */
  fitted: Map<number, number[]>;
  /** SC / VSC windows in race seconds */
  neutral: { start: number; end: number }[];
}

const cache = new WeakMap<RaceScene, ThermalCtx>();

function ctxFor(scene: RaceScene): ThermalCtx {
  const hit = cache.get(scene);
  if (hit) return hit;
  const { bundle, timeline } = scene;
  const fitted = new Map<number, number[]>();
  for (const car of bundle.cars) {
    const cum = timeline.cumulative.get(car.driverNumber) ?? [];
    // a stop on lap L: the car leaves the pit lane as lap L+1 starts (end of the in-lap)
    const times = [0, ...car.pits.map((p) => cum[p.lap - 1]).filter((x): x is number => x != null)];
    fitted.set(car.driverNumber, times.sort((a, b) => a - b));
  }
  const neutral = bundle.trackStatus
    .filter((w) => w.type === 'SC' || w.type === 'VSC')
    .map((w) => ({
      start: timeline.timeAtLap(w.startLap),
      end: w.endLap + 1 <= timeline.totalLaps ? timeline.timeAtLap(w.endLap + 1) : timeline.duration,
    }));
  const c = { fitted, neutral };
  cache.set(scene, c);
  return c;
}

/** 0..1 share of the safety-car cooling at time t (eases in after the start, out after the end) */
function neutralShare(n: ThermalCtx['neutral'], t: number): number {
  let best = 0;
  for (const w of n) {
    if (t < w.start) continue;
    const inF = 1 - Math.exp(-(Math.min(t, w.end) - w.start) / NEUTRAL_IN);
    const f = t <= w.end ? inF : inF * Math.exp(-(t - w.end) / NEUTRAL_OUT);
    best = Math.max(best, f);
  }
  return best;
}

/** signed corner load −1..1 just behind arc position s (+ = right-hander → left tyres loaded) */
function cornerLoad(scene: RaceScene, s: number): number {
  const lt = scene.lt;
  const W = lt.length * 0.025;
  let acc = 0;
  let wsum = 0;
  for (let k = 0; k < 8; k++) {
    const w = 1 - k / 8;
    acc += sampleLane(lt.kappa, lt, s - (W * k) / 7) * w;
    wsum += w;
  }
  return Math.tanh((acc / wsum) * 14);
}

/** Modelled [FL, FR, RL, RR] tyre temperatures (°C) of a car at race time t. */
export function tyreTemps(scene: RaceScene, s: CarState, t: number, out: number[] = [0, 0, 0, 0]): number[] {
  const c = ctxFor(scene);
  const [lo, hi] = WINDOW[s.compound] ?? WINDOW.MEDIUM;
  const slick = s.compound === 'SOFT' || s.compound === 'MEDIUM' || s.compound === 'HARD';
  let base = (lo + hi) / 2;
  if (slick) base += Math.min(12, s.tyreAge * 0.35);
  // dirty air: sliding in the wake of the car ahead
  const gap = s.gapAhead;
  if (Number.isFinite(gap) && gap < 2 && !s.inPit) base += 6 * (1 - gap / 2);
  // safety car / VSC
  base -= NEUTRAL_DROP * (slick ? 1 : 0.5) * neutralShare(c.neutral, t);
  // warm-up on fresh tyres
  const fit = c.fitted.get(s.driverNumber) ?? [0];
  let since = t;
  for (const f of fit) if (f <= t) since = t - f;
  base -= COLD_DROP * Math.exp(-since / WARM_TAU);
  if (s.inPit) base -= 8;

  const load = s.inPit || s.retired ? 0 : cornerLoad(scene, s.lapFraction * scene.lt.length);
  const L = Math.max(0, load); // right-hander: left side loaded
  const R = Math.max(0, -load);
  out[0] = base + 2 + 9 * L - 4 * R;
  out[1] = base + 2 + 9 * R - 4 * L;
  out[2] = base + 1 + 6 * L - 3 * R;
  out[3] = base + 1 + 6 * R - 3 * L;
  return out;
}

const STOPS: [number, string][] = [
  [-1.0, '#1B2BFF'], // well below the window: cold
  [-0.45, '#00C8FF'],
  [0.0, '#28E06E'], // bottom of the window
  [0.5, '#9BEF2A'],
  [1.0, '#FFE600'], // top of the window
  [1.45, '#FF7A00'],
  [1.9, '#FF1E1E'], // overheating
];
const STOP_COLORS = STOPS.map(([, c]) => new THREE.Color(c));

/** Thermal colour for a temperature, relative to the compound's working window. */
export function thermalColor(T: number, compound: Compound, out = new THREE.Color()): THREE.Color {
  const [lo, hi] = WINDOW[compound] ?? WINDOW.MEDIUM;
  const x = (T - lo) / (hi - lo);
  if (x <= STOPS[0][0]) return out.copy(STOP_COLORS[0]);
  for (let i = 1; i < STOPS.length; i++) {
    if (x <= STOPS[i][0]) {
      const k = (x - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]);
      return out.copy(STOP_COLORS[i - 1]).lerp(STOP_COLORS[i], k);
    }
  }
  return out.copy(STOP_COLORS[STOP_COLORS.length - 1]);
}

/** CSS colour string for the HUD */
export function thermalCss(T: number, compound: Compound): string {
  return `#${thermalColor(T, compound).getHexString()}`;
}

/** cold / in window / hot, for labels */
export function thermalState(T: number, compound: Compound): 'cold' | 'ok' | 'hot' {
  const [lo, hi] = WINDOW[compound] ?? WINDOW.MEDIUM;
  return T < lo ? 'cold' : T > hi ? 'hot' : 'ok';
}
