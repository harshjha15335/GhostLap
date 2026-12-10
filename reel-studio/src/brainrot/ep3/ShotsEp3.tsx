import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Shot3D, useShot } from "../scenes/Shot3D";
import { LowPolyCar } from "../car/LowPolyCar";
import { CityStraight, Confetti, SmokePuffs } from "../world/Circuit";
import { Figure, PitWall } from "../world/Interiors";
import { Box, GoldenHourLights, SkyGradient } from "../world/primitives";
import { Grandstand, Hairpin, Impact, R_IN, R_OUT } from "../styleframes/StyleS16";
import { PaperLines, StampCard, TimingTowerCard } from "../overlay/Cards";
import { Sticker } from "../overlay/Overlays";
import { S24c } from "../scenes/ShotsPart1";
import { PAL, PINK, driver } from "../theme";
import { FinishLine, GridSlots, StartGantry } from "../ep2/World";
import { A37 as PhoneCatchUp } from "../ep2/ShotsEp2";
import { Bottle, Can, Runner, type RunnerProps } from "./Runner";
import { Desert, FoamRing, FuelCell, Geyser, PODIUM, Podium, RedFlag, SpecTag, Studio, TyreStack, WetBands } from "./Sets3";
import { RecipeCard, StatsCard } from "./Cards3";

/**
 * Part 1 of the third reel (brainrot/ep3/plan.json, B01–B35): you rebuild your legs with a titanium frame
 * and an F1 power unit, win your only race, and Lando's champagne ends your career. Made up for comedy;
 * the engine spec line is the real 2026 one (1.6-litre turbo V6 hybrid).
 */

const COL = driver("COL");
const PIA = driver("PIA");
const HAD = driver("HAD");
const LEC = driver("LEC");
const NOR = driver("NOR");
const VER = driver("VER");
const RUS = driver("RUS");
const HAM = driver("HAM");
const ANT = driver("ANT");
const ALO = driver("ALO");

type D = ReturnType<typeof driver>;
type V3 = [number, number, number];
const MERC_BODY = "#C8CDD0";
const HELMET: Record<string, [string, string]> = {
  RUS: ["#1d2a4a", RUS.color],
  ANT: ["#ffffff", ANT.color],
  VER: ["#14215a", "#F47600"],
  HAM: ["#FFE14A", "#7a1fa2"],
  LEC: ["#f4f4f4", LEC.color],
  NOR: ["#FFE14A", "#14215a"],
  PIA: ["#14215a", PIA.color],
  ALO: ["#1868DB", "#FFE14A"],
  COL: ["#ff87bc", "#14215a"],
  GAS: ["#14215a", "#ff87bc"],
  HAD: ["#ffffff", "#1868DB"],
};
const car = (d: D) => {
  const [helmet, helmetStripe] = HELMET[d.code] ?? ["#ffffff", d.color];
  return { color: d.teamId === "mercedes" ? MERC_BODY : d.color, number: d.number, helmet, helmetStripe };
};

const S = 0.75; // your scale next to the cars
const you = (extra: Partial<RunnerProps> = {}): RunnerProps => ({ legs: "ti", engine: 1, battery: 1, scale: S, ...extra });
const HIP = 0.98 * S;
const ease = Easing.out(Easing.cubic);

/* ----------------------------------- workshop ----------------------------------- */

/** Soft x-ray glow over the swap moment (no hard flash). */
const SwapGlow: React.FC<{ f: number; at: number; color: string }> = ({ f, at, color }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: color, opacity: interpolate(f, [at - 5, at, at + 7], [0, 0.42, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
);

/** B01: you in the workshop; the legs go x-ray, down to bare bone. */
export const B01: React.FC = () => {
  const { f, d, s } = useShot();
  const at = Math.round(d * 0.5);
  return (
    <>
      <Shot3D from={{ pos: [0.4, 1.35, 3.9], target: [0, 1.0, 0], fov: 44 }} to={{ pos: [0.3, 0.95, 2.9], target: [0, 0.72, 0], fov: 42 }} roll={-3}>
        <Studio />
        <Runner legs={f < at ? "skin" : "bone"} scale={0.9} nod={-0.05 + Math.sin(s * 2) * 0.03} armL={[0.05, 0.12]} armR={[0.05, 0.12]} />
      </Shot3D>
      <SwapGlow f={f} at={at} color="#8fd6ff" />
      <Sticker text="🦴" x={820} y={1420} rot={10} size={110} bg="#ffffff" fg="#111" startFrame={at + 2} font="caption" />
    </>
  );
};

/** B02: orbit to the knee; bone becomes a titanium frame. */
export const B02: React.FC = () => {
  const { f, d } = useShot();
  const at = Math.round(d * 0.32);
  return (
    <>
      <Shot3D from={{ pos: [1.5, 0.75, 1.7], target: [0, 0.55, 0], fov: 42 }} to={{ pos: [1.15, 0.6, 1.25], target: [0, 0.5, 0], fov: 40 }} roll={6}>
        <Studio />
        <Runner legs={f < at ? "bone" : "ti"} scale={0.9} />
      </Shot3D>
      <SwapGlow f={f} at={at} color="#cfe0ff" />
      <Sticker text="🦴 → 🔩" x={560} y={1420} rot={-5} size={92} bg="#ffffff" fg="#111" startFrame={at + 3} font="caption" />
    </>
  );
};

/*
 * B03–B06: the power unit assembles on your hips and every spec is a tag pinned to the part it belongs to
 * (real 2026 rules only): the 1.6-litre V6 block, its turbo, the 350 kW MGU-K, the sustainable-fuel cell.
 * World positions follow Runner at scale 0.9 (engine group at hip height, 0.3 behind the hips).
 */
const ES = 0.9;
const ENG: V3 = [0, 0.98 * ES, -0.3 * ES];
const at = (x: number, y: number, z: number, drop = 0): V3 => [ENG[0] + x * ES, ENG[1] + (y + drop) * ES, ENG[2] + z * ES];
const FUEL_AT: V3 = [-0.42, 0.88, -0.42];
const FUEL_TO: V3 = at(-0.2, 0.0, -0.15);
const pop = (f: number, a: number, len = 10) => interpolate(f, [a, a + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/**
 * Tag placement relative to the camera, so every tag sits up-and-beside its part on screen at the same size
 * in every shot: `r` sideways and `u` upward in units of the camera distance.
 */
const tagOffset = (cam: V3, anchor: V3, r: number, u: number): { offset: V3; w: number } => {
  const c = new THREE.Vector3(...cam);
  const p = new THREE.Vector3(...anchor);
  const d = c.distanceTo(p);
  const dir = p.clone().sub(c).normalize();
  const right = dir.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
  const up = right.clone().cross(dir).normalize();
  const o = right.multiplyScalar(r * d).add(up.multiplyScalar(u * d)).add(dir.multiplyScalar(-0.12 * d));
  return { offset: [o.x, o.y, o.z], w: 0.16 * d };
};

type Lay = Partial<Record<"v6" | "turbo" | "k" | "fuel", [number, number]>>;
type Build = { cam: V3; lay?: Lay; drop?: number; bolts?: number; tV6?: number; tTurbo?: number; mguk?: number; tK?: number; battery?: number; fuel?: number; flow?: number; tFuel?: number; turbo?: number; flame?: number };
const EngineBuild: React.FC<Build> = ({ cam, lay = {}, drop = 0, bolts = 1, tV6 = 1, tTurbo = 1, mguk = 1, tK = 1, battery = 1, fuel = 1, flow = 1, tFuel = 1, turbo = 0, flame = 0 }) => {
  const aV6 = at(-0.12, 0.12, -0.2, drop);
  const aTurbo = at(0, 0.16, -0.36, drop);
  const aK = at(0.4, -0.02, 0.04);
  const aFuel: V3 = [FUEL_AT[0], FUEL_AT[1] + 0.05, FUEL_AT[2] - 0.1];
  const t1 = tagOffset(cam, aV6, ...(lay.v6 ?? [-0.1, 0.12]));
  const t2 = tagOffset(cam, aTurbo, ...(lay.turbo ?? [0.1, 0.05]));
  const t3 = tagOffset(cam, aK, ...(lay.k ?? [0.08, 0.06]));
  const t4 = tagOffset(cam, aFuel, ...(lay.fuel ?? [-0.03, 0.1]));
  return (
    <>
      <Runner legs="ti" scale={ES} engine={1} engineDrop={drop} bolts={bolts} mguk={mguk} battery={battery} turbo={turbo} flame={flame} />
      <FuelCell at={FUEL_AT} to={FUEL_TO} k={fuel} flow={flow} />
      <SpecTag anchor={aV6} offset={t1.offset} w={t1.w} text="1.6 L V6" sub="COMBUSTION ENGINE" k={tV6} color="#ff5a5f" />
      <SpecTag anchor={aTurbo} offset={t2.offset} w={t2.w} text="TURBO" sub="SINGLE TURBOCHARGER" k={tTurbo} color="#9fd8ff" />
      <SpecTag anchor={aK} offset={t3.offset} w={t3.w} text="350 kW" sub="MGU-K · ELECTRIC MOTOR" k={tK} color="#FFE14A" />
      <SpecTag anchor={aFuel} offset={t4.offset} w={t4.w * 1.05} text="100% SUSTAINABLE" sub="FUEL" k={tFuel} color="#7CF29A" />
    </>
  );
};

/** B03 "bolted a 1.6-litre turbo V6 into your hips…": the block drops on (tag), bolts spin in, the turbo spins up (tag). */
export const B03: React.FC = () => {
  const { f } = useShot();
  const drop = interpolate(f, [0, 22], [1.8, 0], { easing: Easing.bounce, extrapolateRight: "clamp" });
  const bolts = interpolate(f, [60, 76], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spin = Math.max(0, f - 40);
  return (
    <>
      <Shot3D from={{ pos: [-2.3, 1.55, -2.6], target: [0, 1.05, -0.35], fov: 44 }} to={{ pos: [-1.7, 1.35, -1.95], target: [0, 1.05, -0.35], fov: 42 }} roll={-6}>
        <Studio />
        <EngineBuild cam={[-1.7, 1.35, -1.95]} drop={drop} bolts={bolts} tV6={pop(f, 14)} tTurbo={pop(f, 43)} mguk={0} tK={0} battery={0} fuel={0} tFuel={0} turbo={spin * spin * 0.012} />
      </Shot3D>
      <Sticker text="BOLTED 🔩" x={560} y={1430} rot={-4} size={84} bg="#FFE14A" fg="#111" startFrame={74} />
    </>
  );
};

/** B04 "with a 350-kilowatt electric motor…": the MGU-K slides onto the block (tag), the battery straps on above. */
export const B04: React.FC = () => {
  const { f } = useShot();
  const m = interpolate(f, [0, 10], [0, 1], { easing: Easing.out(Easing.back(1.6)), extrapolateRight: "clamp" });
  const b = interpolate(f, [34, 44], [0, 1], { easing: Easing.out(Easing.back(2)), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [1.75, 1.45, -2.05], target: [0.15, 1.05, -0.3], fov: 44 }} to={{ pos: [1.3, 1.3, -1.55], target: [0.15, 1.05, -0.3], fov: 42 }} roll={5}>
        <Studio />
        <EngineBuild cam={[1.3, 1.3, -1.55]} lay={{ k: [0.04, 0.17] }} mguk={m} tV6={0} tTurbo={0} tK={pop(f, 9)} battery={b} fuel={0} tFuel={0} turbo={f * 0.3} />
      </Shot3D>
      <Sticker text="⚡" x={860} y={1430} rot={8} size={110} bg="#FFE14A" fg="#111" startFrame={44} font="caption" />
    </>
  );
};

/** B05 "on one hundred percent sustainable fuel…": the fuel cell clips on (tag), fuel flows, the V6 fires. */
export const B05: React.FC = () => {
  const { f } = useShot();
  const c = interpolate(f, [0, 12], [0, 1], { easing: Easing.out(Easing.back(1.4)), extrapolateRight: "clamp" });
  const flow = interpolate(f, [14, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fire = interpolate(f, [45, 49], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [-1.7, 1.35, -1.95], target: [-0.18, 1.05, -0.38], fov: 44 }} to={{ pos: [-1.3, 1.25, -1.5], target: [-0.18, 1.05, -0.38], fov: 42 }} roll={-5}>
        <Studio />
        <EngineBuild cam={[-1.3, 1.25, -1.5]} fuel={c} flow={flow} tV6={0} tTurbo={0} tK={0} tFuel={pop(f, 24)} turbo={f * (0.3 + fire)} flame={fire * (0.6 + Math.sin(f * 1.7) * 0.4)} />
      </Shot3D>
      {fire > 0 && <Sticker text="VROOM 🔥" x={560} y={1430} rot={-5} size={84} bg={PINK} fg="#fff" startFrame={46} />}
    </>
  );
};

/** B06 "and raced in Formula One?": pull back on the finished build, engine running, every tag on. */
export const B06: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [0.95, 1.65, -3.6], target: [0, 1.15, -0.2], fov: 48 }} to={{ pos: [1.0, 1.75, -4.0], target: [0, 1.15, -0.2], fov: 48 }} roll={4}>
        <Studio />
        <EngineBuild cam={[1.0, 1.75, -4.0]} lay={{ v6: [-0.06, 0.16], turbo: [0.08, 0.12], k: [-0.025, 0.07], fuel: [0.0, 0.055] }} turbo={f * 1.2} flame={0.6 + Math.sin(f * 1.7) * 0.4} />
      </Shot3D>
      <Sticker text="WHAT IF? 🤔" x={560} y={1430} rot={-5} size={96} bg="#ffffff" fg="#111" startFrame={20} />
    </>
  );
};

/* ------------------------------------- grid ------------------------------------- */

const GRID = [VER, NOR, RUS, LEC, PIA, HAM, null, ANT, COL, ALO];
const GAP = 8;
const slot = (i: number): [number, number, number] => [-i * GAP, 0, i % 2 ? 2.4 : -2.4];
const YOU_SLOT = 6;

const GridWorld: React.FC<{ lit: number; launch?: number; youLaunch?: number; f: number; crouch?: number }> = ({ lit, launch = 0, youLaunch = 0, f, crouch = 0 }) => {
  const ys = slot(YOU_SLOT);
  const run = youLaunch > 0;
  return (
    <>
      <CityStraight center={[-20, 0, 0]} from={-140} to={160} />
      <GridSlots x0={0} n={GRID.length} gap={GAP} />
      <StartGantry x={16} lit={lit} />
      {GRID.map((d, i) => {
        if (!d) return null;
        const p = slot(i);
        const go = launch * launch * (30 - i * 1.4);
        return <LowPolyCar key={d.code} {...car(d)} position={[p[0] + go, 0, p[2]]} rotationY={Math.PI / 2} />;
      })}
      <Runner
        {...you()}
        position={[ys[0] + 1.6 + youLaunch * youLaunch * 46, 0, ys[2] + youLaunch * 2.4]}
        rotationY={Math.PI / 2}
        crouch={run ? 0.15 : crouch}
        lean={run ? 0.45 : crouch * 0.4}
        phase={f * 1.1}
        stride={run ? 1 : 0}
        armL={run ? [Math.sin(f * 1.1) * 0.9, 0.1] : [0.2, 0.1]}
        armR={run ? [-Math.sin(f * 1.1) * 0.9, 0.1] : [0.2, 0.1]}
        flame={run ? 1 : 0.15 + Math.abs(Math.sin(f * 0.9)) * 0.15}
        turbo={f * (run ? 1.2 : 0.3)}
      />
    </>
  );
};

/** B07: low three-quarter on you, standing in grid slot 7 between the cars. */
export const B07: React.FC = () => {
  const { f } = useShot();
  const ys = slot(YOU_SLOT);
  return (
    <>
      <Shot3D from={{ pos: [ys[0] + 6.2, 1.3, 2.6], target: [ys[0] + 1.6, 1.0, ys[2]], fov: 42 }} to={{ pos: [ys[0] + 5.2, 1.2, 2.0], target: [ys[0] + 1.6, 1.05, ys[2]], fov: 38 }} roll={-7}>
        <GridWorld lit={0} f={f} />
      </Shot3D>
      <Sticker text="P7" x={300} y={760} rot={-8} size={120} bg={PINK} fg="#fff" startFrame={30} />
    </>
  );
};

/** B08: five lights, you crouch, lights out, and you launch on a blue flame. */
export const B08: React.FC = () => {
  const { f, d } = useShot();
  const out = 16;
  const lit = f < out ? Math.min(5, 1 + Math.floor(f / 3)) : 0;
  const crouch = interpolate(f, [0, out - 2], [0, 1], { extrapolateRight: "clamp" });
  const go = interpolate(f, [out + 1, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ys = slot(YOU_SLOT);
  return (
    <>
      <Shot3D from={{ pos: [ys[0] - 7, 1.6, -0.6], target: [ys[0] + 10, 1.4, -1.2], fov: 46 }} to={{ pos: [ys[0] + 10, 1.8, 0.4], target: [ys[0] + 40, 1.0, 0], fov: 44 }} roll={6} ease={() => go}>
        <GridWorld lit={lit} launch={go * 0.8} youLaunch={go} crouch={crouch} f={f} />
      </Shot3D>
      <Sticker text="🚀" x={800} y={1420} rot={8} size={120} bg="#ffffff" fg="#111" startFrame={out + 3} font="caption" />
    </>
  );
};

/** B09: chase cam on the straight; you run past three cars. */
export const B09: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 40;
  const yx = interpolate(k, [0, 1], [-7, 8], { easing: Easing.inOut(Easing.quad) });
  const cars: [D, number, number][] = [
    [PIA, 4.5, 2.6],
    [LEC, 0.5, -2.4],
    [RUS, -3.5, 2.2],
  ];
  return (
    <>
      <Shot3D from={{ pos: [vx - 13, 2.4, 6.5], target: [vx + 1, 0.8, 0], fov: 42 }} to={{ pos: [vx - 11, 2.2, 5.5], target: [vx + 3, 0.8, 0], fov: 40 }} roll={-6} ease={(t) => t}>
        <CityStraight center={[vx, 0, 0]} />
        {cars.map(([dd, x, z]) => (
          <LowPolyCar key={dd.code} {...car(dd)} position={[vx + x, 0, z]} rotationY={Math.PI / 2} />
        ))}
        <Runner {...you()} position={[vx + yx, 0, 0]} rotationY={Math.PI / 2} phase={f * 1.2} stride={1} lean={0.4} armL={[Math.sin(f * 1.2) * 0.9, 0.1]} armR={[-Math.sin(f * 1.2) * 0.9, 0.1]} flame={0.9} turbo={f} />
      </Shot3D>
      {[0, 1, 2].map((i) => (
        <Sticker key={i} text="+1" x={300 + i * 230} y={780 - i * 30} rot={-8 + i * 8} size={90} bg={PINK} fg="#fff" startFrame={14 + i * 14} />
      ))}
    </>
  );
};

/* ----------------------------------- hairpin ----------------------------------- */

const RM = (R_IN + R_OUT) / 2;

const HairpinWorld: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => (
  <>
    <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
    <GoldenHourLights shadowSize={30} sunDir={[0.5, 0.55, 0.65]} center={[-RM, 0, 0]} />
    <Box size={[400, 0.01, 400]} at={[0, -0.01, 0]} color={PAL.grass} cast={false} />
    <Hairpin />
    <Grandstand at={[-R_OUT - 9, 0, -3]} rotY={Math.PI / 2} t={s} />
    {children}
  </>
);

/**
 * The divebomb, on the entry straight into the hairpin (cars run along -x at z = 7…19, the inside of the
 * corner is low z). Piastri (outside) and Hadjar (middle) brake for the hairpin with a clear gap between
 * them; Colapinto comes from miles back up the inside, locks up and slides wide: he hits Hadjar, who is
 * shoved into Piastri. `approach(k)` is B10 (no contact anywhere), `crash(k)` is B11, `crash(1)` the wrecks.
 */
const HEAD = -Math.PI / 2; // facing -x
const brake = (k: number) => 1 - Math.pow(1 - k, 1.8);
const approach = (k: number) => ({
  pia: { pos: [22 - 14 * brake(k), 0, 16.6] as V3, yaw: HEAD },
  had: { pos: [25 - 15.5 * brake(k), 0, 13.4] as V3, yaw: HEAD },
  col: { pos: [47 - 36 * (1 - Math.pow(1 - k, 1.25)), 0, interpolate(k, [0, 0.7, 1], [9.2, 9.4, 10.5])] as V3, yaw: HEAD - interpolate(k, [0.75, 1], [0, 0.1], { extrapolateLeft: "clamp" }) },
  lock: interpolate(k, [0.62, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
});
const C1 = 0.14; // Colapinto hits Hadjar
const C2 = 0.34; // Hadjar hits Piastri
const crash = (k: number) => {
  const cl = (a: number, b: number) => interpolate(k, [a, b], [0, 1], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const c1 = cl(C1, 1);
  const c2 = cl(C2, 1);
  const pre = interpolate(k, [0, C1], [0, 1], { extrapolateRight: "clamp" });
  return {
    col: { pos: [11 - pre * 1.6 - c1 * 2.6, 0, 10.5 + pre * 1.6 + c1 * 1.2] as V3, yaw: HEAD - 0.1 - pre * 0.15 + c1 * 2.9 },
    had: { pos: [9.5 - pre * 0.7 - c1 * 2.8, 0, 13.4 + interpolate(k, [C1, C2], [0, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + c2 * 1.2] as V3, yaw: HEAD - c1 * 2.4 },
    pia: { pos: [8 - (k * 0.9) - c2 * 2.4, 0, 16.6 + c2 * 2.3] as V3, yaw: HEAD + c2 * 2.1 },
    hit1: [12.1, 0, 12.6] as V3,
    hit2: [8.2, 0, 15.6] as V3,
  };
};

/** B10: chase cam into the braking zone; Colapinto arrives from miles back up the inside, then locks up. */
export const B10: React.FC = () => {
  const { k, s } = useShot();
  const p = approach(k);
  return (
    <>
      <Shot3D from={{ pos: [52, 6, 18], target: [33, 0.5, 12.5], fov: 46 }} to={{ pos: [24, 4.5, 17], target: [9, 0.5, 12.5], fov: 44 }} roll={6} ease={(t) => t}>
        <HairpinWorld s={s}>
          <LowPolyCar {...car(PIA)} position={p.pia.pos} rotationY={p.pia.yaw} />
          <LowPolyCar {...car(HAD)} position={p.had.pos} rotationY={p.had.yaw} />
          <LowPolyCar {...car(COL)} position={p.col.pos} rotationY={p.col.yaw} />
          {p.lock > 0 && <SmokePuffs at={[p.col.pos[0] + 2, 0.15, p.col.pos[2]]} t={s} drift={[1.2, 0]} />}
        </HairpinWorld>
      </Shot3D>
      <Sticker text="SEND IT 🫡" x={720} y={1430} rot={6} size={80} bg={PINK} fg="#fff" startFrame={20} />
      {p.lock > 0 && <Sticker text="LOCKED UP 🔒" x={330} y={760} rot={-6} size={70} bg="#ffffff" fg="#111" startFrame={Math.round(0.66 * 67)} />}
    </>
  );
};

/** B11: from in front of the cars: Colapinto slides into Hadjar, Hadjar is shoved into Piastri, all three spin. */
export const B11: React.FC = () => {
  const { k, s } = useShot();
  const p = crash(k);
  const i1 = interpolate(k, [C1, 1], [0, 1], { extrapolateLeft: "clamp" });
  const i2 = interpolate(k, [C2, 1], [0, 1], { extrapolateLeft: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [-3, 3.2, 6.5], target: [9.5, 0.6, 13.2], fov: 46 }} to={{ pos: [-2.5, 3.6, 5.5], target: [8, 0.6, 14], fov: 48 }} roll={-9}>
        <HairpinWorld s={s}>
          <LowPolyCar {...car(PIA)} position={p.pia.pos} rotationY={p.pia.yaw} />
          <LowPolyCar {...car(HAD)} position={p.had.pos} rotationY={p.had.yaw} />
          <LowPolyCar {...car(COL)} position={p.col.pos} rotationY={p.col.yaw} />
          {k >= C1 && <Impact at={p.hit1} k={i1} />}
          {k >= C2 && <Impact at={p.hit2} k={i2} />}
          {k >= C1 && <SmokePuffs at={[p.col.pos[0], 0.2, p.col.pos[2]]} t={s} drift={[0.3, 0.4]} />}
        </HairpinWorld>
      </Shot3D>
      <Sticker text="💥 x2" x={560} y={720} rot={-9} size={130} bg="#FFE14A" fg="#111" startFrame={Math.round(C2 * 33)} />
    </>
  );
};

/** B12: the red flag at the marshal post, the three wrecks smoking behind it. */
export const B12: React.FC = () => {
  const { k, s } = useShot();
  const p = crash(1);
  const c = p.had.pos;
  return (
    <>
      <Shot3D from={{ pos: [c[0] - 6, 1.4, c[2] - 9], target: [c[0] - 1.5, 2.2, c[2] - 3], fov: 44 }} to={{ pos: [c[0] - 5.5, 1.3, c[2] - 8], target: [c[0] - 1.5, 2.3, c[2] - 3], fov: 40 }} roll={5}>
        <HairpinWorld s={s}>
          <LowPolyCar {...car(PIA)} position={p.pia.pos} rotationY={p.pia.yaw} />
          <LowPolyCar {...car(HAD)} position={p.had.pos} rotationY={p.had.yaw} />
          <LowPolyCar {...car(COL)} position={p.col.pos} rotationY={p.col.yaw} />
          <SmokePuffs at={[c[0], 0.2, c[2]]} t={s} drift={[0.2, 0.3]} />
          <RedFlag at={[c[0] - 2.4, 0, c[2] - 4]} t={s} rotY={0.6 + Math.PI} />
        </HairpinWorld>
      </Shot3D>
      <AbsoluteFill style={{ pointerEvents: "none", background: "#ff1020", opacity: 0.1 + Math.sin(k * Math.PI * 3) * 0.06 }} />
      <Sticker text="SESSION STOPPED" x={560} y={1430} rot={-4} size={74} bg="#e0141e" fg="#fff" startFrame={8} />
    </>
  );
};

/* ---------------------------------- pit lane ---------------------------------- */

const PitWorld: React.FC<{ s: number; wets?: boolean }> = ({ s, wets }) => (
  <>
    <CityStraight pitLane center={[0, 0, 10]} />
    {([
      [VER, -12],
      [NOR, -4],
      [LEC, 4],
    ] as [D, number][]).map(([dd, x], i) => (
      <group key={dd.code}>
        <LowPolyCar {...car(dd)} position={[x, 0.08 + Math.abs(Math.sin(s * 3 + i)) * 0.04, 12]} rotationY={Math.PI / 2} />
        {dd.code === "LEC" && wets && <WetBands position={[x, 0.08, 12]} rotationY={Math.PI / 2} />}
        <Figure at={[x + 1.6, 0, 13.6]} shirt={dd.color} skin={i} armUp={Math.abs(Math.sin(s * 4 + i))} rotY={Math.PI} />
        <Figure at={[x - 1.4, 0, 13.6]} shirt={dd.color} skin={i + 1} armUp={Math.abs(Math.sin(s * 4.5 + i + 1))} rotY={Math.PI} headset />
      </group>
    ))}
  </>
);

/** B13: red-flag pit lane, crews swarming the cars. */
export const B13: React.FC = () => {
  const { s } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [-11, 2.6, 4.5], target: [-3, 0.7, 12.5], fov: 46 }} to={{ pos: [-9, 2.3, 5.5], target: [-2, 0.7, 12.5], fov: 42 }} roll={-6}>
        <PitWorld s={s} />
      </Shot3D>
      <Sticker text="🔧🔧🔧" x={760} y={1430} rot={6} size={80} bg="#ffffff" fg="#111" startFrame={10} font="caption" />
    </>
  );
};

/** B14: engineers on the pit wall, deep in the data. */
export const B14: React.FC = () => {
  const { s } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [5.5, 2.6, 6.5], target: [0, 1.5, 0], fov: 46 }} to={{ pos: [4.2, 2.3, 5], target: [0, 1.5, 0], fov: 42 }} roll={5}>
        <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
        <GoldenHourLights shadowSize={14} sunDir={[0.4, 0.6, -0.6]} />
        <Box size={[40, 0.04, 40]} at={[0, 0, 0]} color={PAL.asphalt} cast={false} />
        <PitWall headYaw={Math.sin(s * 3) * 0.4} t={s} colors={{ base: "#1a2a55", roof: "#22346a", post: "#0e1530", shirt: "#1a2a55" }} />
      </Shot3D>
      <Sticker text="📻 blah blah" x={720} y={720} rot={8} size={80} bg="#ffffff" fg="#111" startFrame={6} font="caption" />
    </>
  );
};

const YouPit: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <CityStraight pitLane center={[0, 0, 10]} />
    <TyreStack at={[0, 0, 12]} />
    {children}
  </>
);

/** B15: you, sitting on a tyre stack, massaging your titanium knees. */
export const B15: React.FC = () => {
  const { f } = useShot();
  const rub = Math.sin(f * 0.8) * 0.12;
  return (
    <>
      <Shot3D from={{ pos: [2.6, 1.3, 9.2], target: [0, 0.75, 12], fov: 42 }} to={{ pos: [2.0, 1.15, 9.9], target: [0, 0.7, 12], fov: 38 }} roll={-5}>
        <YouPit>
          <Runner {...you()} position={[0, 0.1, 12]} rotationY={2.4} sit lean={0.35} nod={0.35} armL={[-0.75 + rub, 0.05]} armR={[-0.75 - rub, 0.05]} turbo={f * 0.1} />
        </YouPit>
      </Shot3D>
      <Sticker text="💆" x={800} y={760} rot={8} size={110} bg="#ffffff" fg="#111" startFrame={8} font="caption" />
    </>
  );
};

/** B16: chugging can number three; the empties pile up. */
export const B16: React.FC = () => {
  const { f, k } = useShot();
  const empties = 2;
  return (
    <>
      <Shot3D from={{ pos: [2.6, 1.5, 9.3], target: [0, 1.05, 12], fov: 42 }} to={{ pos: [2.2, 1.45, 9.8], target: [0, 1.1, 12], fov: 38 }} roll={6}>
        <YouPit>
          <Runner {...you()} position={[0, 0.1, 12]} rotationY={2.4} sit lean={-0.15} nod={-0.45} armL={[-0.6, 0.05]} armR={[-2.2 + Math.sin(f * 0.6) * 0.06, -0.55]} holding="can" wired={k > 0.6} />
          {Array.from({ length: empties }).map((_, i) => (
            <group key={i} position={[0.35 + i * 0.25, 0.05, 11.45 - i * 0.12]} rotation={[0, 0, Math.PI / 2]}>
              <Can />
            </group>
          ))}
        </YouPit>
      </Shot3D>
      <Sticker text="×3" x={300} y={760} rot={-8} size={120} bg="#2fbf3a" fg="#fff" startFrame={4} />
    </>
  );
};

/** B17: the red-flag menu card over the blurred pit lane. */
export const B17: React.FC = () => (
  <>
    <Shot3D from={{ pos: [2.0, 1.4, 10.0], target: [0, 1.0, 12], fov: 40 }} roll={6} blur>
      <YouPit>
        <Runner {...you()} position={[0, 0.1, 12]} rotationY={2.4} sit wired />
      </YouPit>
    </Shot3D>
    <RecipeCard every={11} />
  </>
);

/* ---------------------------------- restart ---------------------------------- */

const RaceRun: React.FC<{ f: number; x: number; z?: number; wired?: boolean }> = ({ f, x, z = 0, wired }) => (
  <Runner
    {...you()}
    position={[x, 0, z]}
    rotationY={Math.PI / 2}
    phase={f * 1.3}
    stride={1}
    lean={0.42}
    armL={[Math.sin(f * 1.3) * 0.95, 0.1]}
    armR={[-Math.sin(f * 1.3) * 0.95, 0.1]}
    flame={1}
    turbo={f * 1.4}
    wired={wired}
    glitch={wired ? 0.15 : 0}
    t={f / 30}
  />
);

/** B18: restart: low side-on, you rocket off, sparking, eyes wide. */
export const B18: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 30;
  return (
    <>
      <Shot3D from={{ pos: [vx + 1, 1.0, 5.2], target: [vx + 1, 1.0, 0], fov: 46 }} to={{ pos: [vx + 3, 0.95, 4.6], target: [vx + 3, 1.0, 0], fov: 42 }} roll={-8} ease={(t) => t}>
        <CityStraight center={[vx, 0, 0]} />
        <LowPolyCar {...car(NOR)} position={[vx - 5 - k * 6, 0, -2.4]} rotationY={Math.PI / 2} />
        <RaceRun f={f} x={vx + interpolate(k, [0, 1], [-3, 5])} wired />
      </Shot3D>
      <Sticker text="⚡ WIRED" x={330} y={760} rot={-7} size={90} bg="#FFE14A" fg="#111" startFrame={6} />
    </>
  );
};

/** B19: chase: you pass two more cars, up to second. */
export const B19: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 34;
  const yx = interpolate(k, [0, 1], [-6, 6]);
  return (
    <>
      <Shot3D from={{ pos: [vx - 12, 2.2, -6], target: [vx + 2, 0.8, 0], fov: 42 }} to={{ pos: [vx - 10, 2.0, -5], target: [vx + 4, 0.8, 0], fov: 40 }} roll={7} ease={(t) => t}>
        <CityStraight center={[vx, 0, 0]} />
        <LowPolyCar {...car(VER)} position={[vx + 2, 0, 2.4]} rotationY={Math.PI / 2} />
        <LowPolyCar {...car(PIA)} position={[vx - 2.5, 0, -2.4]} rotationY={Math.PI / 2} />
        <RaceRun f={f} x={vx + yx} />
      </Shot3D>
      <Sticker text="P2" x={780} y={760} rot={8} size={120} bg={PINK} fg="#fff" startFrame={26} />
    </>
  );
};

/** B20: timing tower over the blurred chase: Leclerc leads, you second. */
export const B20: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [-14, 2.0, 4.5], target: [2, 0.8, 0], fov: 40 }} roll={-6} blur>
        <CityStraight center={[0, 0, 0]} />
        <LowPolyCar {...car(LEC)} position={[6, 0, 0]} rotationY={Math.PI / 2} />
        <RaceRun f={f} x={0} />
      </Shot3D>
      <TimingTowerCard
        rows={[
          { pos: "1", code: "LEC", color: LEC.color, gap: "LEADER" },
          { pos: "2", code: "YOU", color: "#229971", gap: "+0.8", highlight: true },
          { pos: "3", code: "VER", color: VER.color, gap: "+4.2" },
        ]}
      />
    </>
  );
};

/* ---------------------------------- Ferrari ---------------------------------- */

/** B21: the red pit wall; every strategist has the same idea. */
export const B21: React.FC = () => {
  const { s } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [5.5, 2.6, 6.5], target: [0, 1.5, 0], fov: 46 }} to={{ pos: [3.8, 2.3, 4.6], target: [0, 1.5, 0], fov: 40 }} roll={-5}>
        <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
        <GoldenHourLights shadowSize={14} sunDir={[0.4, 0.6, -0.6]} />
        <Box size={[40, 0.04, 40]} at={[0, 0, 0]} color={PAL.asphalt} cast={false} />
        <PitWall headYaw={0.3} t={s} />
      </Shot3D>
      <Sticker text="💡 BIG BRAIN" x={720} y={720} rot={8} size={84} bg="#ffffff" fg="#111" startFrame={14} />
    </>
  );
};

/** B22: Leclerc's car in the box: blue-banded wets going on. */
export const B22: React.FC = () => {
  const { s } = useShot();
  return (
    <Shot3D from={{ pos: [6.6, 1.0, 9.2], target: [4.8, 0.45, 12], fov: 40 }} to={{ pos: [6.2, 0.9, 9.8], target: [4.8, 0.45, 12], fov: 36 }} roll={8}>
      <PitWorld s={s} wets />
    </Shot3D>
  );
};

/** B23: the desert, bone dry; Leclerc crawls along on full wets. */
export const B23: React.FC = () => {
  const { k } = useShot();
  const x = k * 12;
  return (
    <>
      <Shot3D from={{ pos: [x + 7, 1.6, 7.5], target: [x, 0.6, 0], fov: 46 }} to={{ pos: [x + 6, 1.5, 6.5], target: [x + 1, 0.6, 0], fov: 42 }} roll={-6}>
        <Desert center={x} />
        <LowPolyCar {...car(LEC)} position={[x, 0, 0]} rotationY={Math.PI / 2} />
        <WetBands position={[x, 0, 0]} rotationY={Math.PI / 2} />
      </Shot3D>
      <Sticker text="☀️ 0% RAIN" x={330} y={760} rot={-7} size={86} bg="#FFE14A" fg="#111" startFrame={10} />
      <Sticker text="🌵" x={820} y={1420} rot={8} size={110} bg="#ffffff" fg="#111" startFrame={30} font="caption" />
    </>
  );
};

/** B24: you breeze past Leclerc into the lead. */
export const B24: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 10;
  return (
    <>
      <Shot3D from={{ pos: [vx - 9, 1.8, 5.5], target: [vx + 2, 0.8, 0], fov: 42 }} to={{ pos: [vx - 8, 1.7, 5], target: [vx + 3, 0.8, 0], fov: 40 }} roll={6} ease={(t) => t}>
        <Desert center={vx} />
        <LowPolyCar {...car(LEC)} position={[vx + 1, 0, 2.2]} rotationY={Math.PI / 2} />
        <WetBands position={[vx + 1, 0, 2.2]} rotationY={Math.PI / 2} />
        <RaceRun f={f} x={vx + interpolate(k, [0, 1], [-3, 6])} z={-1.6} />
      </Shot3D>
      <Sticker text="P1" x={780} y={760} rot={8} size={130} bg={PINK} fg="#fff" startFrame={16} />
    </>
  );
};

/** B25: across the line under the chequered flag; confetti. */
export const B25: React.FC = () => {
  const { f, k } = useShot();
  const x = interpolate(k, [0, 0.6], [-10, 6], { extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [8, 2.2, 7], target: [1, 0.9, 0], fov: 44 }} to={{ pos: [7, 2.0, 6], target: [2, 0.9, 0], fov: 40 }} roll={-7}>
        <Desert center={0} />
        <FinishLine x={1} />
        <RaceRun f={f} x={x} />
        <Confetti at={[3, 0, 0]} k={interpolate(k, [0.3, 1], [0, 1], { extrapolateLeft: "clamp" })} />
      </Shot3D>
      <Sticker text="🏆" x={800} y={760} rot={8} size={120} bg="#ffffff" fg="#111" startFrame={20} font="caption" />
    </>
  );
};

/* ----------------------------------- podium ----------------------------------- */

const LANDO = { top: "#F47600", trousers: "#F47600", hair: "#4a2e1a", skin: "#e8b48f", cap: "#F47600" };
const CHARLES = { top: "#d6262f", trousers: "#d6262f", hair: "#2a1a10", skin: "#e8b48f", cap: "#d6262f" };
const P1Y: [number, number, number] = [PODIUM.p1[0], PODIUM.p1[1], PODIUM.p1[2]];
const P2Y: [number, number, number] = [PODIUM.p2[0], PODIUM.p2[1], PODIUM.p2[2]];
const P3Y: [number, number, number] = [PODIUM.p3[0], PODIUM.p3[1], PODIUM.p3[2]];
const YOUR_ENGINE: [number, number, number] = [0, P1Y[1] + HIP, -0.3];

/*
 * Lando's classic: bottle gripped by the neck, lifted high, then slammed base-first onto the podium step so
 * the cork blows and champagne erupts. The bottle hangs off his right hand (same chain as Runner's arm),
 * so it always sits in his hand; `slamPitch` puts its base exactly on the step at the bottom of the swing.
 */
const LANDO_POS: [number, number, number] = [P2Y[0], P2Y[1], -0.2];
const LANDO_RY = 0.25;
const BOTTLE_K = 1.3; // bottle scale in Lando's (scaled) space
const BOTTLE_L = 0.5 * BOTTLE_K; // base to foil
const GRIP = 0.7; // hand distance from the shoulder
const SLAM_CROUCH = 1;
const SLAM_LEAN = 0.8;
const shoulderY = (crouch: number, lean: number) => 0.98 - crouch * 0.32 + 0.06 + 0.62 * Math.cos(lean);
const SLAM_PITCH = -Math.acos(shoulderY(SLAM_CROUCH, SLAM_LEAN) / (GRIP + BOTTLE_L)) - SLAM_LEAN;

/** World position of a point `d` along Lando's right arm (from the shoulder) for a pose. */
const alongArm = (pitch: number, crouch: number, lean: number, d: number): V3 => {
  const hy = 0.98 - crouch * 0.32 + 0.06;
  const sy = hy + 0.62 * Math.cos(lean);
  const sz = 0.62 * Math.sin(lean);
  const th = lean + pitch;
  const lx = 0.39;
  const ly = sy - d * Math.cos(th);
  const lz = sz - d * Math.sin(th);
  const c = Math.cos(LANDO_RY);
  const sn = Math.sin(LANDO_RY);
  return [LANDO_POS[0] + S * (lx * c + lz * sn), LANDO_POS[1] + S * ly, LANDO_POS[2] + S * (-lx * sn + lz * c)];
};
const MOUTH = alongArm(SLAM_PITCH, SLAM_CROUCH, SLAM_LEAN, GRIP - 0.08);
const BASE = alongArm(SLAM_PITCH, SLAM_CROUCH, SLAM_LEAN, GRIP + BOTTLE_L);
/** Geyser drift: arcs over from Lando's step and comes down on your engine. */
const TOWARD: [number, number] = [(YOUR_ENGINE[0] - MOUTH[0]) / 1.55, (YOUR_ENGINE[2] - MOUTH[2]) / 1.55];

const Lando: React.FC<{ pitch?: number; crouch?: number; lean?: number; bottle?: boolean; armL?: [number, number] }> = ({ pitch = 0.1, crouch = 0, lean = 0, bottle = false, armL = [0.1, 0.1] }) => (
  <>
    <Runner {...LANDO} scale={S} position={LANDO_POS} rotationY={LANDO_RY} armL={armL} armR={[pitch, 0]} crouch={crouch} lean={lean} />
    {bottle && (
      <group position={LANDO_POS} rotation={[0, LANDO_RY, 0]} scale={S}>
        <group position={[0, 0.98 - crouch * 0.32 + 0.06, 0]} rotation={[lean, 0, 0]}>
          <group position={[0.39, 0.62, 0]} rotation={[pitch, 0, 0]}>
            <group position={[0, -GRIP - BOTTLE_L, 0.02]} scale={BOTTLE_K}>
              <Bottle />
            </group>
          </group>
        </group>
      </group>
    )}
  </>
);

const PodiumWorld: React.FC<{ youProps?: Partial<RunnerProps>; lando?: React.ComponentProps<typeof Lando>; confetti?: number; t: number }> = ({ youProps = {}, lando = {}, confetti = 0, t }) => (
  <>
    <Podium />
    <Runner {...you()} position={P1Y} armL={[-2.7, 0.35]} armR={[-2.7, 0.35]} t={t} {...youProps} />
    <Lando {...lando} />
    <Runner {...CHARLES} scale={S} position={P3Y} rotationY={-0.25} armL={[-0.3, 0.1]} armR={[-0.3, 0.1]} nod={0.25} />
    {confetti > 0 && <Confetti at={[0, 2.5, 0.5]} k={confetti} />}
  </>
);

/** B26: you on the top step, arms up, confetti. */
export const B26: React.FC = () => {
  const { k, s } = useShot();
  const wave = Math.sin(s * 8) * 0.15;
  return (
    <Shot3D from={{ pos: [0.6, 2.4, 7.2], target: [0, 2.0, 0], fov: 44 }} to={{ pos: [0.4, 2.3, 6.2], target: [0, 2.05, 0], fov: 42 }} roll={-4}>
      <PodiumWorld youProps={{ armL: [-2.7 + wave, 0.35], armR: [-2.7 - wave, 0.35] }} lando={{ bottle: true }} confetti={k} t={s} />
    </Shot3D>
  );
};

/** B27: Lando grips the bottle by the neck and lifts it high. You, unaware, still celebrating. */
export const B27: React.FC = () => {
  const { k, s } = useShot();
  const lift = interpolate(k, [0.05, 0.6], [0.1, -2.95], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [-3.0, 2.0, 4.8], target: [-1.5, 1.9, 0], fov: 44 }} to={{ pos: [-2.7, 2.0, 4.1], target: [-1.5, 2.1, 0], fov: 42 }} roll={6}>
        <PodiumWorld lando={{ pitch: lift, bottle: true, lean: -0.08 * k }} t={s} />
      </Shot3D>
      <Sticker text="uh oh" x={760} y={1430} rot={6} size={84} bg="#ffffff" fg="#111" startFrame={14} font="caption" />
    </>
  );
};

const SLAM_HIT = 14; // B28 frame the base hits the step ("smashes")

/** B28: SLAM: base-first onto the step, the cork blows and a champagne geyser erupts and arcs toward you. */
export const B28: React.FC = () => {
  const { f, s } = useShot();
  const w = interpolate(f, [2, SLAM_HIT], [0, 1], { easing: Easing.in(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pitch = -2.95 + (SLAM_PITCH + 2.95) * w;
  const tt = (f - SLAM_HIT) / 30;
  const shake = f >= SLAM_HIT ? Math.exp(-tt * 6) * 0.12 : 0;
  const up = interpolate(f, [SLAM_HIT, SLAM_HIT + 30], [0, 1], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const jx = Math.sin(f * 2.7) * shake;
  const jy = Math.cos(f * 3.1) * shake;
  return (
    <>
      <Shot3D from={{ pos: [-0.5 + up * 0.4 + jx, 1.6 + up * 0.6 + jy, 5.0 + up * 1.8], target: [-1.2 + up * 0.4, 1.4 + up * 1.2, 0.2], fov: 44 + up * 6 }} roll={-8}>
        <PodiumWorld lando={{ pitch, crouch: SLAM_CROUCH * w, lean: SLAM_LEAN * w, bottle: true, armL: [-0.6 * w, 0.3] }} t={s} />
        {f >= SLAM_HIT && <FoamRing at={[BASE[0], LANDO_POS[1], BASE[2]]} k={Math.min(1, tt * 2)} />}
        <Geyser mouth={MOUTH} t={tt} toward={TOWARD} n={240} emit={4.2} floor={0.6} />
      </Shot3D>
      <Sticker text="SLAM 🍾" x={300} y={1450} rot={-8} size={110} bg="#FFE14A" fg="#111" startFrame={SLAM_HIT + 1} />
    </>
  );
};

/** B29: behind you: the geyser comes down right on the V6; it coughs smoke and sparks. */
export const B29: React.FC = () => {
  const { f, k, s } = useShot();
  const g = interpolate(k, [0.3, 1], [0, 0.6], { extrapolateLeft: "clamp" });
  const tt = (76 - SLAM_HIT + f) / 30;
  return (
    <>
      <Shot3D from={{ pos: [-3.2, 3.0, 2.2], target: [-0.3, 1.8, -0.2], fov: 46 }} to={{ pos: [-2.6, 2.8, 1.8], target: [-0.2, 1.85, -0.2], fov: 42 }} roll={7}>
        <PodiumWorld youProps={{ glitch: g, turbo: f * 0.4 }} lando={{ pitch: SLAM_PITCH, crouch: SLAM_CROUCH, lean: SLAM_LEAN, bottle: true, armL: [-0.6, 0.3] }} t={s} />
        <Geyser mouth={MOUTH} t={tt} toward={TOWARD} n={240} emit={4.2} floor={0.6} />
        {k > 0.35 && <SmokePuffs at={[YOUR_ENGINE[0], YOUR_ENGINE[1], YOUR_ENGINE[2] - 0.2]} t={s} drift={[0, -0.2]} />}
      </Shot3D>
      <Sticker text="💦 ⚡" x={300} y={760} rot={8} size={100} bg="#ffffff" fg="#111" startFrame={10} font="caption" />
    </>
  );
};

/** B30: knees short-circuit: sparks, twitching. */
export const B30: React.FC = () => {
  const { f, s } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [1.6, 1.7, 2.8], target: [0, 1.55, 0], fov: 42 }} to={{ pos: [1.3, 1.65, 2.3], target: [0, 1.55, 0], fov: 38 }} roll={-9}>
        <PodiumWorld youProps={{ glitch: 1, armL: [-0.4, 0.6], armR: [-0.4, 0.6], turbo: f }} t={s} />
      </Shot3D>
      <Sticker text="BZZZT ⚡" x={560} y={720} rot={-8} size={110} bg="#FFE14A" fg="#111" startFrame={2} />
    </>
  );
};

/** B31: hips jammed in reverse: you moonwalk backwards off the top step and drop. */
export const B31: React.FC = () => {
  const { f, k, s } = useShot();
  const back = interpolate(k, [0, 0.7], [0, -0.95], { extrapolateRight: "clamp" });
  const fall = interpolate(k, [0.68, 1], [0, 1], { easing: Easing.in(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [3.4, 2.4, 4.4], target: [0, 1.6, -0.3], fov: 44 }} to={{ pos: [3.8, 2.2, 5.0], target: [0, 1.3, -0.5], fov: 44 }} roll={8}>
        <Podium />
        <Runner {...LANDO} scale={S} position={LANDO_POS} rotationY={0.6} armL={[-1.2, 0.3]} armR={[-1.2, 0.3]} />
        <Runner {...CHARLES} scale={S} position={P3Y} rotationY={-0.6} armL={[-1.2, 0.3]} armR={[-1.2, 0.3]} />
        <group position={[0, P1Y[1] - fall * 1.2, back - fall * 0.4]} rotation={[-fall * 1.2, 0, 0]}>
          <Runner {...you()} phase={-f * 0.9} stride={0.7} glitch={0.6} t={s} armL={[-0.4, 0.7]} armR={[-0.4, 0.7]} turbo={-f} />
        </group>
      </Shot3D>
      <Sticker text="⏪ R" x={300} y={760} rot={-8} size={110} bg="#0b0d11" fg="#fff" startFrame={4} />
    </>
  );
};

/** B32: CAREER: OVER stamp over the blurred podium. */
export const B32: React.FC = () => {
  const { s } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [3.8, 2.2, 5.0], target: [0, 1.3, -0.5], fov: 44 }} roll={8} blur>
        <PodiumWorld youProps={{ position: [0, 0, -1.0], glitch: 0.4 }} t={s} />
      </Shot3D>
      <StampCard lines={["F1 CAREER", "OVER"]} start={8} size={104} paper={<PaperLines title="DRIVER STATUS" />} />
    </>
  );
};

/** B33: career stats over the blurred workshop, you standing with smoking legs. */
export const B33: React.FC = () => {
  const { s } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [0.4, 1.35, 3.9], target: [0, 1.0, 0], fov: 44 }} roll={-3} blur>
        <Studio />
        <Runner {...you({ scale: 0.9 })} glitch={0.3} t={s} crouch={0.2} />
      </Shot3D>
      <StatsCard every={20} />
    </>
  );
};

/** B34: back on the bench, phone out: you watch F1 now. (Same shot language as reel 2's ending.) */
export const B34: React.FC = () => <PhoneCatchUp />;

/** B35: the phone fills the frame: GhostLap. */
export const B35: React.FC = () => <S24c />;

export const PART1_EP3: Record<string, React.FC> = {
  B01, B02, B03, B04, B05, B06, B07, B08, B09, B10, B11, B12, B13, B14, B15, B16, B17, B18, B19, B20,
  B21, B22, B23, B24, B25, B26, B27, B28, B29, B30, B31, B32, B33, B34, B35,
};
