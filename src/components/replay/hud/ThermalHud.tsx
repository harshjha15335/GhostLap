import type { CarState } from '@/types';
import { useRaceLab } from '@/store/raceLabStore';
import { useReplayPrefs } from '../lib/prefs';
import { buildRaceScene } from '../lib/raceScene';
import { WINDOW, thermalCss, thermalState, tyreTemps } from '../lib/thermal';
import { T_MAX, T_MIN, ironbowCss } from '../lib/ironbow';

/** Legend for the thermal view, with the "this is a model" note. */
export function ThermalLegend() {
  const on = useReplayPrefs((s) => s.thermal);
  if (!on) return null;
  return (
    <section aria-label="Thermal view legend" className="pointer-events-auto w-[300px] rounded-xl border-2 border-ink bg-ink p-2.5 text-cream shadow-sticker">
      <div className="flex items-center justify-between">
        <span className="font-display text-lg leading-none tracking-wide">THERMAL VIEW</span>
        <span className="rounded-[3px] bg-[#FF7A00] px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink">MODEL</span>
      </div>
      <div className="mt-2 h-2.5 rounded-full" style={{ background: ironbowCss('90deg') }} />
      <div className="mt-1 flex justify-between font-mono text-[9px] text-cream/80">
        <span>{T_MIN}°C</span>
        <span>infrared scale</span>
        <span>{T_MAX}°C</span>
      </div>
      <p className="mt-2 text-[10.5px] leading-snug text-cream/85">
        Tyres are coloured by temperature. No public feed publishes F1 tyre temperatures, so these are GhostLap estimates from
        real inputs: compound and tyre age, corners (outside tyres load up), dirty air, safety car / VSC cooling and warm-up after a
        stop. The cars&apos; and track&apos;s glow is illustrative. Working windows are illustrative too
        (soft {WINDOW.SOFT[0]}–{WINDOW.SOFT[1]}°C, medium {WINDOW.MEDIUM[0]}–{WINDOW.MEDIUM[1]}°C, hard {WINDOW.HARD[0]}–{WINDOW.HARD[1]}°C).
      </p>
    </section>
  );
}

/** Four-corner readout for the focus car (thermal view only). */
export function TyreTempGrid({ state }: { state: CarState }) {
  const on = useReplayPrefs((s) => s.thermal);
  const { timeline, bundle, time } = useRaceLab.getState();
  if (!on || !timeline || !bundle) return null;
  const scene = buildRaceScene(bundle, timeline);
  const T = tyreTemps(scene, state, time);
  const cell = (i: number, label: string) => (
    <div
      key={label}
      className="flex flex-col items-center rounded-md border-2 border-ink px-1 py-1 text-ink"
      style={{ background: thermalCss(T[i], state.compound) }}
      title={`${label}: ${thermalState(T[i], state.compound) === 'ok' ? 'in its window' : thermalState(T[i], state.compound)}`}
    >
      <span className="font-mono text-[8px] font-bold">{label}</span>
      <span className="font-display text-lg leading-none tabular-nums">{Math.round(T[i])}°</span>
    </div>
  );
  return (
    <div className="mt-2">
      <div className="mb-1 flex items-center justify-between font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/70">
        <span>Tyre temps</span>
        <span className="rounded-[3px] bg-[#FF7A00] px-1 font-bold text-ink">model</span>
      </div>
      <div className="grid grid-cols-[1fr_18px_1fr] items-center gap-1">
        {cell(0, 'FL')}
        <span className="mx-auto h-8 w-1.5 rounded-full bg-ink/80" />
        {cell(1, 'FR')}
        {cell(2, 'RL')}
        <span className="mx-auto h-8 w-1.5 rounded-full bg-ink/80" />
        {cell(3, 'RR')}
      </div>
    </div>
  );
}

/** Average modelled temperature chip for the timing tower (thermal view only). */
export function TowerTemp({ state }: { state: CarState }) {
  const on = useReplayPrefs((s) => s.thermal);
  const { timeline, bundle, time } = useRaceLab.getState();
  if (!on || !timeline || !bundle || state.retired) return null;
  const scene = buildRaceScene(bundle, timeline);
  const T = tyreTemps(scene, state, time);
  const avg = (T[0] + T[1] + T[2] + T[3]) / 4;
  return (
    <span
      className="w-[30px] rounded-[3px] border border-ink text-center font-mono text-[9.5px] font-bold tabular-nums text-ink"
      style={{ background: thermalCss(avg, state.compound) }}
      title="Average modelled tyre temperature"
    >
      {Math.round(avg)}°
    </span>
  );
}

/** Infrared-camera style vertical scale bar (°C), shown beside the timing tower. */
export function ThermalScaleBar() {
  const on = useReplayPrefs((s) => s.thermal);
  if (!on) return null;
  const ticks = [140, 120, 100, 80, 60, 40];
  const pct = (T: number) => ((T_MAX - T) / (T_MAX - T_MIN)) * 100;
  return (
    <div aria-label={`Thermal scale ${T_MIN} to ${T_MAX} degrees Celsius`} className="pointer-events-none flex h-[300px] items-stretch gap-1 self-center">
      <div className="w-3.5 rounded-full border-2 border-ink" style={{ background: ironbowCss('to top') }} />
      <div className="relative w-9 font-mono text-[10px] font-bold text-cream [text-shadow:0_1px_2px_#000]">
        {ticks.map((T) => (
          <span key={T} className="absolute left-0 -translate-y-1/2" style={{ top: `${pct(T)}%` }}>
            {T}°
          </span>
        ))}
      </div>
    </div>
  );
}
