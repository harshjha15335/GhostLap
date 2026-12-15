import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { Shot3D, useShot } from "../scenes/Shot3D";
import { LowPolyCar } from "../car/LowPolyCar";
import { Fan } from "../world/Bedroom";
import { CityStraight, Confetti, SafetyCar, SmokePuffs } from "../world/Circuit";
import { PitWall, StewardsOffice } from "../world/Interiors";
import { Box, GoldenHourLights, SkyGradient } from "../world/primitives";
import { Grandstand, Hairpin, Impact, R_IN, R_OUT } from "../styleframes/StyleS16";
import { PaperLines, StampCard, TimingTowerCard } from "../overlay/Cards";
import { Sticker } from "../overlay/Overlays";
import { S08, S24c } from "../scenes/ShotsPart1";
import { PAL, PINK, driver } from "../theme";
import { Explosion, FinishLine, GridSlots, Missile, Park, StartGantry } from "./World";
import { RedButtonCard, SwapCard } from "./Cards2";

/**
 * Part 1 of the second reel (brainrot/ep2/plan.json, A01–A38): one continuous satirical race told by
 * the same narrator, in the same world as LANCE PARKED IT. Every event here is made up for comedy.
 */

const RUS = driver("RUS");
const ANT = driver("ANT");
const VER = driver("VER");
const HAM = driver("HAM");
const LEC = driver("LEC");
const NOR = driver("NOR");
const PIA = driver("PIA");
const STR = driver("STR");
const ALO = driver("ALO");
const PER = driver("PER");
const BOT = driver("BOT");
const BEA = driver("BEA");
const OCO = driver("OCO");

const outCubic = Easing.out(Easing.cubic);
const blink = (f: number, every = 8) => Math.floor(f / every) % 2 === 0;

type D = ReturnType<typeof driver>;
const MERC_BODY = "#C8CDD0";
const HAAS_BODY = "#e9eaec";
/** Car props per driver, same helmets as reel 1 where the driver appeared there. */
const HELMET: Record<string, [string, string]> = {
  RUS: ["#1d2a4a", RUS.color],
  ANT: ["#ffffff", ANT.color],
  VER: ["#14215a", "#F47600"],
  HAM: ["#FFE14A", "#7a1fa2"],
  LEC: ["#f4f4f4", LEC.color],
  NOR: ["#FFE14A", "#14215a"],
  PIA: ["#14215a", PIA.color],
  STR: [STR.color, STR.color],
  ALO: ["#1868DB", "#FFE14A"],
  PER: ["#1d2a4a", "#d6262f"],
  BOT: ["#4fb3ff", "#ffffff"],
  BEA: ["#ffffff", "#1d2a4a"],
  OCO: ["#ffffff", "#d6262f"],
};
const car = (d: D) => {
  const [helmet, helmetStripe] = HELMET[d.code] ?? ["#ffffff", d.color];
  const color = d.teamId === "mercedes" ? MERC_BODY : d.teamId === "haas-f1-team" ? HAAS_BODY : d.color;
  return { color, number: d.number, helmet, helmetStripe };
};

/* ------------------------------------ park ------------------------------------ */

const ParkShot: React.FC<{
  from: { pos: [number, number, number]; target: [number, number, number]; fov?: number };
  to?: { pos: [number, number, number]; target: [number, number, number]; fov?: number };
  roll: number;
  blur?: boolean;
  pose: (s: { f: number; k: number; s: number }) => React.ComponentProps<typeof Fan>;
}> = ({ from, to, roll, blur, pose }) => {
  const st = useShot();
  return (
    <Shot3D from={from} to={to} roll={roll} blur={blur}>
      <Park />
      <Fan position={[0.1, 0.62, -0.3]} rotationY={0.35} {...pose(st)} />
    </Shot3D>
  );
};

/** A01: the Fan on a park bench, phone face down, actually touching grass. */
export const A01: React.FC = () => (
  <>
    <ParkShot
      from={{ pos: [3.2, 1.75, 4.2], target: [0.0, 1.3, -0.5], fov: 48 }}
      to={{ pos: [2.5, 1.65, 3.3], target: [0.0, 1.32, -0.5], fov: 44 }}
      roll={3}
      pose={({ s }) => ({ nod: -0.12 + Math.sin(s * 1.6) * 0.05, lean: 0.12, phoneUp: 0 })}
    />
    <Sticker text="🌱" x={820} y={1420} rot={10} size={110} bg="#ffffff" fg="#111" startFrame={10} font="caption" />
  </>
);

/** A02: push in on the fan, blissfully offline, while the race goes off without him. */
export const A02: React.FC = () => (
  <ParkShot from={{ pos: [3.4, 1.8, 4.4], target: [0.1, 1.15, -0.4], fov: 46 }} to={{ pos: [3.0, 1.75, 3.9], target: [0.1, 1.15, -0.4], fov: 44 }} roll={-5} pose={() => ({ nod: -0.1, lean: 0.12 })} />
);

/* ------------------------------------- grid ------------------------------------- */

const GRID = [RUS, VER, HAM, LEC, NOR, PIA, BEA, OCO, ALO, PER];
const GAP = 8;
const slot = (i: number): [number, number, number] => [-i * GAP, 0, i % 2 ? 2.4 : -2.4];

const GridWorld: React.FC<{ lit: number; launch?: number; f: number }> = ({ lit, launch = 0 }) => (
  <>
    <CityStraight center={[-20, 0, 0]} from={-140} to={120} />
    <GridSlots x0={0} n={GRID.length} gap={GAP} />
    <StartGantry x={16} lit={lit} />
    {GRID.map((d, i) => {
      const p = slot(i);
      const go = launch * launch * (34 - i * 1.2);
      return <LowPolyCar key={d.code} {...car(d)} position={[p[0] + go, 0, p[2]]} rotationY={Math.PI / 2} />;
    })}
  </>
);

/** A03: high wide over the grid; the five lights come on one by one. */
export const A03: React.FC = () => {
  const { f, k } = useShot();
  const lit = Math.min(5, 1 + Math.floor(k * 5.2));
  return (
    <Shot3D from={{ pos: [-52, 18, 26], target: [-12, 0, 0], fov: 44 }} to={{ pos: [-44, 15, 21], target: [-6, 1, 0], fov: 42 }} roll={8}>
      <GridWorld lit={lit} f={f} />
    </Shot3D>
  );
};

/** A04: low front three-quarter on George's #63 on pole, the lit gantry above. */
export const A04: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [8, 1.0, -7], target: [0, 0.9, -2.4], fov: 40 }} to={{ pos: [6.5, 0.9, -6], target: [0, 0.9, -2.4], fov: 36 }} roll={-9}>
        <GridWorld lit={5} f={f} />
      </Shot3D>
      <Sticker text="P1" x={300} y={760} rot={-8} size={120} bg={PINK} fg="#fff" startFrame={3} />
    </>
  );
};

/** A05: Antonelli's #12 alone at the end of the pit lane. */
export const A05: React.FC = () => (
  <>
    <Shot3D from={{ pos: [25, 1.8, 15.6], target: [32, 0.6, 12], fov: 44 }} to={{ pos: [26.5, 1.6, 15.2], target: [32, 0.6, 12], fov: 40 }} roll={7}>
      <CityStraight pitLane center={[30, 0, 10]} />
      <LowPolyCar {...car(ANT)} position={[32, 0, 12]} rotationY={Math.PI / 2} />
    </Shot3D>
    <Sticker text="🙃" x={780} y={1380} rot={8} size={110} bg="#ffffff" fg="#111" startFrame={8} font="caption" />
  </>
);

/** A06: lights out, the grid launches (low, behind the field). */
export const A06: React.FC = () => {
  const { f, d } = useShot();
  const out = 7;
  const lit = f < out ? 5 : 0;
  const launch = interpolate(f, [out + 2, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [-90, 2.6, 7], target: [0, 1.5, 0], fov: 40 }} to={{ pos: [-78, 2.4, 6], target: [12, 1.2, 0], fov: 40 }} roll={-6} ease={() => launch}>
        <GridWorld lit={lit} launch={launch} f={f} />
      </Shot3D>
      <Sticker text="GO GO GO" x={540} y={760} rot={-6} size={100} bg="#FFE14A" fg="#111" startFrame={out + 2} />
    </>
  );
};

/* ---------------------------------- the race ---------------------------------- */

/** A07: chase cam, George leads, Max then Lewis behind. */
export const A07: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 22;
  return (
    <Shot3D from={{ pos: [vx - 20, 1.6, 4.2], target: [vx - 4, 0.5, 0], fov: 40 }} to={{ pos: [vx - 17, 1.4, 3.5], target: [vx - 3, 0.5, 0], fov: 38 }} roll={-7}>
      <CityStraight center={[vx, 0, 0]} />
      <LowPolyCar {...car(RUS)} position={[vx, 0, -0.6]} rotationY={Math.PI / 2} />
      <LowPolyCar {...car(VER)} position={[vx - 7.5, 0, 0.4 + Math.sin(f * 0.2) * 0.2]} rotationY={Math.PI / 2} />
      <LowPolyCar {...car(HAM)} position={[vx - 15, 0, -0.8]} rotationY={Math.PI / 2} />
    </Shot3D>
  );
};

const BlurStraight: React.FC<{ x?: number }> = ({ x = 0 }) => (
  <Shot3D from={{ pos: [x + 8, 2, 8], target: [x, 0.5, 0], fov: 42 }} roll={0} blur>
    <CityStraight center={[x, 0, 0]} />
  </Shot3D>
);

/** A08: top three on the tower (fiction). */
export const A08: React.FC = () => (
  <>
    <BlurStraight />
    <TimingTowerCard
      title="TIMING"
      flipAt={2}
      rows={[
        { pos: "1", code: "RUS", color: RUS.color, gap: "LEADER" },
        { pos: "2", code: "VER", color: VER.color, gap: "+1.4" },
        { pos: "3", code: "HAM", color: HAM.color, gap: "+2.9", highlight: true },
      ]}
    />
  </>
);

/** A09: the back of the field crawls; the leader laps them like they're parked. */
export const A09: React.FC = () => {
  const { f, s, k } = useShot();
  const crawl = k * 2;
  const leader = interpolate(k, [0.15, 0.85], [-30, 30]);
  return (
    <>
      <Shot3D from={{ pos: [6, 2.4, 11], target: [0, 0.5, 0], fov: 46 }} to={{ pos: [5, 2.1, 9.5], target: [1, 0.5, 0], fov: 42 }} roll={8}>
        <CityStraight center={[0, 0, 0]} />
        <LowPolyCar {...car(STR)} stinky wobble={Math.sin(f * 1.1) * 0.2} position={[crawl + 2, 0, 2.2]} rotationY={Math.PI / 2} />
        <SmokePuffs at={[crawl - 0.2, 0.5, 2.2]} t={s} drift={[-1, 0]} />
        <LowPolyCar {...car(PER)} position={[crawl - 3, 0, -1.6]} rotationY={Math.PI / 2} />
        <LowPolyCar {...car(ALO)} position={[crawl - 7, 0, 2.6]} rotationY={Math.PI / 2} />
        <LowPolyCar {...car(BOT)} position={[crawl - 11, 0, -1.2]} rotationY={Math.PI / 2} />
        <LowPolyCar {...car(RUS)} position={[leader, 0, -4.4]} rotationY={Math.PI / 2} />
      </Shot3D>
      <Sticker text="🐢🐢🐢" x={540} y={1440} rot={-4} size={90} bg="#ffffff" fg="#111" startFrame={6} font="caption" />
    </>
  );
};

/** A10: the tower: lap 2 of 57, four cars already three laps down (fiction). */
export const A10: React.FC = () => (
  <>
    <BlurStraight />
    <TimingTowerCard
      title="LAP 2/57"
      flipAt={2}
      rows={[
        { pos: "19", code: "ALO", color: ALO.color, gap: "+3 LAPS" },
        { pos: "20", code: "PER", color: PER.color, gap: "+3 LAPS" },
        { pos: "21", code: "BOT", color: BOT.color, gap: "+3 LAPS" },
        { pos: "22", code: "STR", color: STR.color, gap: "+3 LAPS", highlight: true },
      ]}
    />
    <Sticker text="?" x={900} y={500} rot={12} size={200} bg={PINK} fg="#fff" startFrame={14} />
  </>
);

/** A11: Lance and Checo side by side, both smoking: the race to DNF. */
export const A11: React.FC = () => {
  const { f, s, k } = useShot();
  const x = k * 3;
  return (
    <>
      <Shot3D from={{ pos: [x + 9, 1.3, 6], target: [x, 0.5, 0], fov: 40 }} to={{ pos: [x + 7.5, 1.2, 5], target: [x, 0.5, 0], fov: 36 }} roll={-8}>
        <CityStraight center={[x, 0, 0]} />
        <LowPolyCar {...car(STR)} stinky wobble={Math.sin(f * 1.3) * 0.25} position={[x, 0, 1.6]} rotationY={Math.PI / 2} />
        <LowPolyCar {...car(PER)} wobble={Math.sin(f * 1.1 + 1) * 0.2} position={[x - 0.6, 0, -1.8]} rotationY={Math.PI / 2} />
        <SmokePuffs at={[x - 2.2, 0.5, 1.6]} t={s} drift={[-1, 0]} />
        <SmokePuffs at={[x - 2.8, 0.5, -1.8]} t={s + 0.4} drift={[-1, 0]} />
      </Shot3D>
      <Sticker text="WHO BREAKS FIRST?" x={540} y={1430} rot={-5} size={74} bg="#FFE14A" fg="#111" startFrame={6} />
    </>
  );
};

/** A12: both roll to a stop; Lance gets there first and "wins". */
export const A12: React.FC = () => {
  const { f, s, k } = useShot();
  const xs = interpolate(k, [0, 0.5], [0, 1.6], { easing: outCubic, extrapolateRight: "clamp" });
  const xp = interpolate(k, [0, 0.8], [-0.6, 0.4], { easing: outCubic, extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [7, 1.5, 6.5], target: [0.6, 0.5, 0], fov: 40 }} to={{ pos: [6, 1.4, 5.6], target: [0.6, 0.5, 0], fov: 37 }} roll={7}>
        <CityStraight center={[0, 0, 0]} />
        <LowPolyCar {...car(STR)} stinky hazards={k > 0.45 && blink(f)} position={[xs, 0, 1.6]} rotationY={Math.PI / 2} />
        <LowPolyCar {...car(PER)} hazards={k > 0.75 && blink(f)} position={[xp, 0, -1.8]} rotationY={Math.PI / 2} />
        <SmokePuffs at={[xs - 1.5, 0.6, 1.6]} t={s} drift={[0, -0.3]} />
        <SmokePuffs at={[xp - 1.5, 0.6, -1.8]} t={s + 0.3} drift={[0, -0.3]} />
      </Shot3D>
      <Sticker text="DNF 🏆 WINNER" x={540} y={760} rot={-8} size={96} bg="#d6262f" fg="#fff" startFrame={18} />
    </>
  );
};

/** A13: the two Haas cars banging wheels in the midfield. */
export const A13: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 26;
  const bang = Math.max(0, Math.sin(f * 0.32)) ** 6;
  return (
    <>
      <Shot3D from={{ pos: [vx - 12, 1.2, 2.8], target: [vx, 0.5, 0], fov: 42 }} to={{ pos: [vx - 9.5, 1.1, 2.2], target: [vx, 0.5, 0], fov: 38 }} roll={-11}>
        <CityStraight center={[vx, 0, 0]} />
        <LowPolyCar {...car(BEA)} position={[vx + 0.4, 0, -1.5 + bang * 0.55]} rotationY={Math.PI / 2 - bang * 0.08} tilt={[0, bang * 0.04]} />
        <LowPolyCar {...car(OCO)} position={[vx - 0.3, 0, 1.5 - bang * 0.55]} rotationY={Math.PI / 2 + bang * 0.08} tilt={[0, -bang * 0.04]} />
        {bang > 0.6 && <Impact at={[vx + 0.2, 0, 0]} k={0.2 + (1 - bang) * 0.6} />}
      </Shot3D>
      <Sticker text="💢" x={760} y={780} rot={8} size={120} bg="#ffffff" fg="#111" startFrame={12} font="caption" />
      <Sticker text="TEAMMATES" x={380} y={1430} rot={-5} size={76} bg="#0b0d11" fg="#fff" startFrame={30} />
    </>
  );
};

/** A14: the driver swap board over the blurred Haas pit box. */
export const A14: React.FC = () => (
  <>
    <Shot3D from={{ pos: [-1, 2.2, 4.5], target: [-2, 0.6, 13], fov: 44 }} roll={6} blur>
      <CityStraight pitLane center={[0, 0, 12]} />
      <LowPolyCar {...car(OCO)} position={[-2, 0, 13]} rotationY={Math.PI / 2} />
    </Shot3D>
    <SwapCard out="OCON" inn="CÂMARA" color="#9C9FA2" label="HAAS · MID-RACE SWAP" />
  </>
);

/** A15: the stewards stamp Ocon anyway, after he has already been swapped out. */
export const A15: React.FC = () => {
  const { f } = useShot();
  const arm = interpolate(f, [0, 6, 9], [0.9, 1, 0.2], { extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [1.6, 2.1, 3.2], target: [0, 1.25, -0.2], fov: 40 }} to={{ pos: [1.2, 1.9, 2.4], target: [0, 1.25, -0.2], fov: 36 }} roll={-5} blur={f > 10}>
        <StewardsOffice armUp={arm} />
      </Shot3D>
      {f > 8 && <StampCard lines={["OCON", "+5 s"]} start={10} paper={<PaperLines title="STEWARDS · DECISION" />} />}
    </>
  );
};

/** A16: Lewis and Max side by side up front. */
export const A16: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 30;
  return (
    <>
      <Shot3D from={{ pos: [vx + 10, 1.5, 7], target: [vx, 0.5, 0], fov: 40 }} to={{ pos: [vx + 8, 1.3, 5.5], target: [vx, 0.5, 0], fov: 36 }} roll={9}>
        <CityStraight center={[vx, 0, 0]} />
        <LowPolyCar {...car(HAM)} position={[vx, 0, 1.6 + Math.sin(f * 0.25) * 0.25]} rotationY={Math.PI / 2} />
        <LowPolyCar {...car(VER)} position={[vx + 0.5, 0, -1.6 - Math.sin(f * 0.25) * 0.25]} rotationY={Math.PI / 2} />
      </Shot3D>
      <Sticker text="SINCE 2021 🥩" x={560} y={1430} rot={-5} size={80} bg="#FFE14A" fg="#111" startFrame={12} />
    </>
  );
};

/** A17: Lewis attacks from behind, weaving for a gap; Max mirrors every move to block. */
export const A17: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 18;
  const hz = Math.sin(f * 0.3) * 1.7;
  const mz = Math.sin((f - 5) * 0.3) * 1.5;
  const hYaw = Math.cos(f * 0.3) * 0.12;
  const mYaw = Math.cos((f - 5) * 0.3) * 0.11;
  return (
    <>
      <Shot3D from={{ pos: [vx - 12, 2.6, 3.2], target: [vx + 1.2, 0.4, 0], fov: 40 }} to={{ pos: [vx - 10.5, 2.4, 2.8], target: [vx + 1.2, 0.4, 0], fov: 38 }} roll={-8}>
        <CityStraight center={[vx, 0, 0]} />
        <LowPolyCar {...car(HAM)} position={[vx - 2.4, 0, hz]} rotationY={Math.PI / 2 - hYaw} />
        <LowPolyCar {...car(VER)} position={[vx + 3.2, 0, mz]} rotationY={Math.PI / 2 - mYaw} />
      </Shot3D>
      <Sticker text="DEFEND 🛡️" x={720} y={760} rot={7} size={84} bg="#1e41ff" fg="#fff" startFrame={9} />
      <Sticker text="ATTACK ⚔️" x={360} y={1420} rot={-6} size={84} bg="#d6262f" fg="#fff" startFrame={3} />
    </>
  );
};

/* hairpin pair for A18/A19: Lewis dives up the inside of Max (paths shared with reel 1's S16 layout) */
function usePair(local: number) {
  const k = local;
  const spin = interpolate(k, [0.3, 1], [0, 1], { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const r = (R_IN + R_OUT) / 2 - 2.5;
  const inA = Math.PI + 0.18 - k * 0.25;
  const outA = Math.PI + 0.32 - k * 0.22;
  const ham: [number, number, number] = [Math.cos(inA) * r, 0, -Math.sin(inA) * r];
  const ver: [number, number, number] = [Math.cos(outA) * (r + 3.1) + spin * 0.8, 0, -Math.sin(outA) * (r + 3.1) + spin * 0.6];
  const heading = (a: number) => -a + Math.PI;
  return { ham, ver, hamYaw: heading(inA) + spin * 2.4, verYaw: heading(outA) - spin * 1.9, spin, r, contact: [(ham[0] + ver[0]) / 2, 0, (ham[2] + ver[2]) / 2] as [number, number, number] };
}

const HairpinWorld: React.FC<{ k: number; s: number; impact?: number; cars?: boolean }> = ({ k, s, impact, cars = true }) => {
  const p = usePair(k);
  return (
    <>
      <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
      <GoldenHourLights shadowSize={30} sunDir={[0.5, 0.55, 0.65]} center={[-p.r, 0, 0]} />
      <Box size={[400, 0.01, 400]} at={[0, -0.01, 0]} color={PAL.grass} cast={false} />
      <Hairpin />
      <Grandstand at={[-R_OUT - 9, 0, -3]} rotY={Math.PI / 2} t={s} />
      {cars && <LowPolyCar {...car(HAM)} position={p.ham} rotationY={p.hamYaw} tilt={[0, p.spin * 0.05]} />}
      {cars && <LowPolyCar {...car(VER)} position={p.ver} rotationY={p.verYaw} tilt={[0, -p.spin * 0.06]} />}
      {impact != null && <Impact at={p.contact} k={impact} />}
    </>
  );
};

/** A18: apex cam, Lewis lunges up the inside (slow motion). */
export const A18: React.FC = () => {
  const { k, s } = useShot();
  const p = usePair(k * 0.25);
  return (
    <Shot3D from={{ pos: [-p.r + 9, 2.4, 9.5], target: [p.contact[0], 0.6, p.contact[2]], fov: 46 }} to={{ pos: [-p.r + 8.5, 2.3, 9], target: [p.contact[0], 0.6, p.contact[2]], fov: 44 }} roll={10}>
      <HairpinWorld k={k * 0.25} s={s} />
    </Shot3D>
  );
};

/* Where Lewis's car comes to rest: half on top of Max's, in Max's local frame (car forward = +z). */
const PARK = { lat: 1.05, up: 0.55, fwd: -0.2, yaw: 0.45, pitch: 0.28, roll: -0.55 };

/** A19: contact at the hairpin; Lewis's car is launched and lands half on top of Max's. Both out. */
export const A19: React.FC = () => {
  const { k, s } = useShot();
  const k0 = 0.12;
  const pk = 0.25 + Math.min(k, 0.45) * 0.75;
  const p = usePair(pk);
  const h = usePair(0.25 + Math.min(k, k0) * 0.75);
  const t = interpolate(k, [k0, 0.5], [0, 1], { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = Math.cos(p.verYaw);
  const sy = Math.sin(p.verYaw);
  const restX = p.ver[0] + PARK.lat * cy + PARK.fwd * sy;
  const restZ = p.ver[2] - PARK.lat * sy + PARK.fwd * cy;
  const startHam = { pos: h.ham, yaw: h.hamYaw };
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const hamPos: [number, number, number] = [lerp(startHam.pos[0], restX), lerp(0, PARK.up) + Math.sin(t * Math.PI) * 0.9, lerp(startHam.pos[2], restZ)];
  const hamRot: [number, number, number, "YXZ"] = [PARK.pitch * t, lerp(startHam.yaw, p.verYaw + PARK.yaw), PARK.roll * t, "YXZ"];
  return (
    <>
      <Shot3D
        from={{ pos: [p.ver[0] + 8 * sy - 9.5 * cy, 4.6, p.ver[2] + 8 * cy + 9.5 * sy], target: [p.ver[0] + 0.5 * cy, 0.7, p.ver[2] - 0.5 * sy], fov: 40 }}
        to={{ pos: [p.ver[0] + 7 * sy - 8.2 * cy, 4.0, p.ver[2] + 7 * cy + 8.2 * sy], target: [p.ver[0] + 0.5 * cy, 0.7, p.ver[2] - 0.5 * sy], fov: 38 }}
        roll={-8}
      >
        <HairpinWorld k={pk} s={s} cars={false} impact={interpolate(k, [0.08, 1], [0, 1], { extrapolateLeft: "clamp" })} />
        <LowPolyCar {...car(VER)} position={p.ver} rotationY={p.verYaw} />
        <group position={hamPos} rotation={hamRot}>
          <LowPolyCar {...car(HAM)} />
        </group>
      </Shot3D>
      <Sticker text="BONK!" x={560} y={620} rot={-9} size={120} bg="#FFE14A" fg="#111" startFrame={4} />
      <Sticker text="🅿️ PARKED" x={700} y={1420} rot={5} size={70} bg="#ffffff" fg="#111" startFrame={22} />
    </>
  );
};

/** A20: safety car out (the same shot as reel 1's S08). */
export const A20: React.FC = () => <S08 />;

/** A21: George dives into the pit lane for his cheap stop. */
export const A21: React.FC = () => {
  const { k } = useShot();
  const x = interpolate(k, [0, 1], [-28, -8], { easing: outCubic });
  const z = interpolate(k, [0, 0.4], [4, 12], { easing: outCubic, extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [-1, 2.2, 15.8], target: [-14, 0.6, 10], fov: 48 }} to={{ pos: [-2, 2.0, 15.6], target: [-10, 0.6, 11], fov: 44 }} roll={6}>
        <CityStraight pitLane center={[-10, 0, 10]} />
        <LowPolyCar {...car(RUS)} position={[x, 0, z]} rotationY={Math.PI / 2 - interpolate(k, [0, 0.4], [0.45, 0], { extrapolateRight: "clamp" })} />
      </Shot3D>
      <Sticker text="🤑" x={780} y={1400} rot={8} size={110} bg="#ffffff" fg="#111" startFrame={8} font="caption" />
    </>
  );
};

/** A22: wide: George is in the lane; the safety car swings in right behind him. */
export const A22: React.FC = () => {
  const { f, k } = useShot();
  const g = interpolate(k, [0, 1], [-8, 2], { easing: outCubic });
  const scX = interpolate(k, [0, 1], [-34, -10]);
  const scZ = interpolate(k, [0.2, 0.75], [0, 11.5], { easing: Easing.inOut(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [-8, 11, -16], target: [-10, 0, 8], fov: 46 }} to={{ pos: [-7, 10, -14], target: [-8, 0, 8], fov: 44 }} roll={5}>
        <CityStraight pitLane center={[-10, 0, 8]} />
        <LowPolyCar {...car(RUS)} position={[g, 0, 12]} rotationY={Math.PI / 2} />
        <SafetyCar position={[scX, 0, scZ]} rotationY={Math.PI / 2 - interpolate(k, [0.2, 0.5, 0.75], [0, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} strobe={blink(f, 4)} />
      </Shot3D>
      <Sticker text="WAIT WHAT" x={540} y={1430} rot={-6} size={96} bg="#FFE14A" fg="#111" startFrame={Math.round(0.45 * 92)} />
    </>
  );
};

/** A23: the tower: Kimi in sixth, the safety car "helping". */
export const A23: React.FC = () => (
  <>
    <BlurStraight />
    <TimingTowerCard
      title="TIMING"
      flipAt={2}
      rows={[
        { pos: "5", code: "NOR", color: NOR.color, gap: "+4.1" },
        { pos: "6", code: "ANT", color: ANT.color, gap: "+4.6", highlight: true },
        { pos: "7", code: "PIA", color: PIA.color, gap: "+5.0" },
      ]}
    />
    <Sticker text="SC 🤝 KIMI" x={560} y={1400} rot={-6} size={84} bg={PINK} fg="#fff" startFrame={14} />
  </>
);

/** A24: George sits in his box while the field streams past on the track. */
export const A24: React.FC = () => {
  const { f, k } = useShot();
  const pack = interpolate(k, [0, 1], [-40, 30]);
  const field = [ANT, NOR, PIA, LEC, BEA];
  return (
    <>
      <Shot3D from={{ pos: [-7, 2.4, 15.8], target: [2, 0.6, 9], fov: 50 }} to={{ pos: [-6, 2.2, 15.6], target: [2, 0.6, 9], fov: 46 }} roll={-6}>
        <CityStraight pitLane center={[0, 0, 8]} />
        <LowPolyCar {...car(RUS)} hazards={blink(f)} position={[1, 0, 13]} rotationY={Math.PI / 2} />
        {field.map((d, i) => (
          <LowPolyCar key={d.code} {...car(d)} position={[pack - i * 7, 0, i % 2 ? 1.6 : -1.6]} rotationY={Math.PI / 2} />
        ))}
      </Shot3D>
      <Sticker text="⏳ STILL HERE" x={540} y={1420} rot={-5} size={80} bg="#ffffff" fg="#111" startFrame={4} />
    </>
  );
};

/** A25: the tower flips: Kimi leads, George way down (fiction). */
export const A25: React.FC = () => (
  <>
    <BlurStraight />
    <TimingTowerCard
      title="TIMING"
      flipAt={2}
      rows={[
        { pos: "1", code: "ANT", color: ANT.color, gap: "LEADER", highlight: true },
        { pos: "2", code: "NOR", color: NOR.color, gap: "+2.2" },
        { pos: "…", code: "", color: "#333", gap: "" },
        { pos: "11", code: "RUS", color: RUS.color, gap: "+24.8" },
      ]}
    />
  </>
);

/** A26: George carves back through the field. */
export const A26: React.FC = () => {
  const { k } = useShot();
  const vx = k * 34;
  const slow = [LEC, PIA, NOR];
  return (
    <>
      <Shot3D from={{ pos: [vx - 9, 3.2, 8], target: [vx + 2, 0.5, 0], fov: 46 }} to={{ pos: [vx - 7, 2.8, 7], target: [vx + 3, 0.5, 0], fov: 42 }} roll={8}>
        <CityStraight center={[vx, 0, 0]} />
        <LowPolyCar {...car(RUS)} position={[vx, 0, 0]} rotationY={Math.PI / 2} />
        {slow.map((d, i) => (
          <LowPolyCar key={d.code} {...car(d)} position={[-2 + i * 11 + k * 12, 0, i % 2 ? 2.6 : -2.6]} rotationY={Math.PI / 2} />
        ))}
      </Shot3D>
      <Sticker text="+1" x={260} y={720} rot={-10} size={100} bg={PINK} fg="#fff" startFrame={6} />
      <Sticker text="+1" x={560} y={660} rot={6} size={100} bg={PINK} fg="#fff" startFrame={20} />
      <Sticker text="+1" x={830} y={740} rot={-4} size={100} bg={PINK} fg="#fff" startFrame={34} />
    </>
  );
};

/** A27: final lap: George glued to Kimi's gearbox. */
export const A27: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 20;
  const wob = Math.sin(f * 0.35) * 0.25;
  return (
    <Shot3D from={{ pos: [vx - 13, 0.8, 1.6], target: [vx, 0.5, -0.2], fov: 40 }} to={{ pos: [vx - 11, 0.75, 1.3], target: [vx, 0.5, -0.2], fov: 36 }} roll={-8}>
      <CityStraight center={[vx, 0, 0]} />
      <LowPolyCar {...car(ANT)} position={[vx, 0, 0]} rotationY={Math.PI / 2} />
      <LowPolyCar {...car(RUS)} position={[vx - 5.2 + wob * 0.3, 0, -0.3 + wob]} rotationY={Math.PI / 2} />
    </Shot3D>
  );
};

/* ------------------------------------ Toto ------------------------------------ */

const MERC_WALL = { base: "#1a1d22", roof: "#2b2e33", post: "#0e0f12", shirt: "#0e0f12" };

const TotoWall: React.FC<{ turn: number; s: number }> = ({ turn, s }) => (
  <>
    <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
    <GoldenHourLights shadowSize={14} sunDir={[0.4, 0.6, -0.6]} />
    <Box size={[40, 0.04, 40]} at={[0, 0, 0]} color={PAL.asphalt} cast={false} />
    <PitWall headYaw={turn} t={s} colors={MERC_WALL} />
    <Box size={[9, 0.08, 0.05]} at={[0, 3.18, 1.31]} color="#00D7B6" />
  </>
);

/** A28: the Mercedes pit wall; the boss stares into the distance (2016 flashbacks). */
export const A28: React.FC = () => {
  const { s } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [5.5, 2.6, 6.5], target: [0, 1.5, 0], fov: 46 }} to={{ pos: [3.8, 2.3, 4.6], target: [0, 1.5, 0], fov: 40 }} roll={5}>
        <TotoWall turn={-0.4} s={s} />
      </Shot3D>
      <Sticker text="💭 2016" x={720} y={700} rot={8} size={100} bg="#ffffff" fg="#111" startFrame={10} />
    </>
  );
};

/** A29: snap zoom, every head turns: NOT AGAIN. */
export const A29: React.FC = () => {
  const { f, s } = useShot();
  const zoom = interpolate(f, [0, 6], [0, 1], { easing: outCubic, extrapolateRight: "clamp" });
  const turn = interpolate(f, [2, 10], [-0.4, -2.1], { easing: outCubic, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [interpolate(zoom, [0, 1], [5, 3.0]), interpolate(zoom, [0, 1], [2.6, 2.2]), interpolate(zoom, [0, 1], [6, 3.6])], target: [0, 1.5, 0], fov: interpolate(zoom, [0, 1], [46, 34]) }} roll={-3} ease={() => 0}>
        <TotoWall turn={turn} s={s} />
      </Shot3D>
      <Sticker text="NOT AGAIN" x={520} y={800} rot={-10} size={120} bg="#d6262f" fg="#fff" startFrame={4} />
    </>
  );
};

/** A30: the strike panel over the blurred pit wall; the button goes down. */
export const A30: React.FC = () => (
  <>
    <Shot3D from={{ pos: [3.2, 2.2, 4.0], target: [0, 1.5, 0], fov: 34 }} roll={-4} blur>
      <TotoWall turn={-2.1} s={0} />
    </Shot3D>
    <RedButtonCard target="#63" pressAt={20} />
  </>
);

/** A31: the missile drops onto George's car mid-straight. Cartoon: the car goes up in panels, Kimi drives on. */
export const A31: React.FC = () => {
  const { f, s } = useShot();
  const hit = 11;
  const vx = Math.min(f, hit) * 0.9 + Math.max(0, f - hit) * 0.15;
  const kimiX = f * 0.9;
  const my = interpolate(f, [0, hit], [13, 1.2], { easing: Easing.in(Easing.quad), extrapolateRight: "clamp" });
  const boom = interpolate(f, [hit, hit + 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rusX = hit * 0.9 - 5.2;
  return (
    <>
      <Shot3D from={{ pos: [rusX - 5, 4.6, 10.5], target: [rusX + 0.5, 2.2, 0], fov: 60 }} to={{ pos: [rusX - 6, 5.2, 11.5], target: [rusX + 0.5, 2.8, 0], fov: 62 }} roll={9}>
        <CityStraight center={[vx, 0, 0]} />
        <LowPolyCar {...car(ANT)} position={[kimiX, 0, 0]} rotationY={Math.PI / 2} />
        {f < hit && <LowPolyCar {...car(RUS)} position={[vx - 5.2, 0, -0.3]} rotationY={Math.PI / 2} />}
        {f < hit && <Missile at={[rusX + 0.4, my + 1.6, -0.3]} flame={Math.abs(Math.sin(f * 1.9))} />}
        {f >= hit && <Explosion at={[rusX, 0, -0.3]} k={boom} panel={MERC_BODY} />}
        {f >= hit && <SmokePuffs at={[rusX, 0.3, -0.3]} t={s} drift={[0, -0.2]} />}
      </Shot3D>
      {f >= hit && <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [hit, hit + 4], [0.8, 0], { extrapolateRight: "clamp" }) }} />}
      <Sticker text="BOOM" x={600} y={620} rot={-8} size={128} bg="#FFE14A" fg="#111" startFrame={hit + 1} />
      <Sticker text="(he's fine 👍)" x={650} y={1430} rot={4} size={56} bg="#ffffff" fg="#111" startFrame={hit + 8} font="caption" />
    </>
  );
};

/** A32: Kimi takes the chequered flag; confetti. */
export const A32: React.FC = () => {
  const { k } = useShot();
  const x = interpolate(k, [0, 1], [-6, 8]);
  return (
    <>
      <Shot3D from={{ pos: [10, 2.2, 9], target: [2, 0.6, 0], fov: 44 }} to={{ pos: [9, 2.0, 8], target: [3, 0.6, 0], fov: 40 }} roll={-7}>
        <CityStraight center={[0, 0, 0]} />
        <FinishLine x={2} />
        <LowPolyCar {...car(ANT)} position={[x, 0, 0]} rotationY={Math.PI / 2} />
        <Confetti at={[3, 0, 0]} k={interpolate(k, [0.3, 1], [0, 1], { extrapolateLeft: "clamp" })} />
      </Shot3D>
      <Sticker text="🏆" x={800} y={760} rot={8} size={120} bg="#ffffff" fg="#111" startFrame={8} font="caption" />
    </>
  );
};

/** A33: a generic official in the stewards' office throws a party. */
export const A33: React.FC = () => {
  const { f, k } = useShot();
  const arm = 0.6 + Math.abs(Math.sin(f * 0.5)) * 0.4;
  return (
    <>
      <Shot3D from={{ pos: [1.8, 2.0, 3.4], target: [0, 1.4, -0.6], fov: 40 }} to={{ pos: [1.3, 1.85, 2.6], target: [0, 1.4, -0.6], fov: 36 }} roll={-6}>
        <StewardsOffice armUp={arm} />
        <Confetti at={[0, 1.4, -0.2]} k={k} />
      </Shot3D>
      <Sticker text="🎉🎉" x={780} y={760} rot={8} size={110} bg="#ffffff" fg="#111" startFrame={4} font="caption" />
    </>
  );
};

/** A34: the safety report gets its stamp. */
export const A34: React.FC = () => (
  <>
    <Shot3D from={{ pos: [0.4, 3.6, 0.6], target: [0, 1.2, 0], fov: 40 }} roll={6} blur>
      <StewardsOffice armUp={1} />
    </Shot3D>
    <StampCard lines={["SAFER THAN", "MEXICO", "& BRAZIL"]} start={8} color="#1f8a3b" size={92} paper={<PaperLines title="SAFETY REPORT" />} />
  </>
);

/* ---------------------------------- the payoff ---------------------------------- */

/** A35: back in the park, the Fan finally looks at his phone. */
export const A35: React.FC = () => (
  <>
    <ParkShot
      from={{ pos: [1.4, 1.65, 1.6], target: [0.1, 1.35, -0.3], fov: 40 }}
      to={{ pos: [1.15, 1.6, 1.25], target: [0.1, 1.38, -0.3], fov: 36 }}
      roll={-6}
      pose={() => ({ nod: 0.25, lean: 0.05, phoneUp: 0.45, screen: 0.6 })}
    />
    <Sticker text="😶" x={760} y={760} rot={8} size={120} bg="#ffffff" fg="#111" startFrame={3} font="caption" />
  </>
);

/** A36: the last two races, binned. */
export const A36: React.FC = () => (
  <>
    <ParkShot from={{ pos: [2.0, 1.5, 2.5], target: [0.0, 1.05, -0.5], fov: 42 }} roll={4} blur pose={() => ({ nod: 0.25, lean: 0.05, phoneUp: 0.45, screen: 0.6 })} />
    <Sticker text="RACE 1" x={330} y={680} rot={-12} size={84} bg="#0b0d11" fg="#fff" startFrame={6} />
    <Sticker text="RACE 2" x={750} y={700} rot={10} size={84} bg="#0b0d11" fg="#fff" startFrame={14} />
    <Sticker text="🗑️" x={540} y={1390} rot={-3} size={190} bg="#ffffff" fg="#111" startFrame={26} font="caption" />
  </>
);

/** A37: his phone slides up over the park with the real GhostLap landing page (still from the live site). */
export const A37: React.FC = () => {
  const st = useShot();
  const slide = Easing.out(Easing.back(1.2))(interpolate(st.k, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }));
  const glow = interpolate(st.k, [0.45, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ParkShot from={{ pos: [2.0, 1.5, 2.5], target: [0.0, 1.05, -0.5], fov: 42 }} roll={4} blur pose={() => ({ nod: 0.25, lean: 0.05, phoneUp: 0.45, screen: 0.6 })} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, rgba(255,46,147,${0.35 * glow}) 0%, rgba(0,0,0,${0.45 * glow}) 60%)` }} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: `${interpolate(slide, [0, 1], [130, 46])}%`,
          width: 360,
          height: 740,
          transform: `translate(-50%, -50%) rotate(${interpolate(slide, [0, 1], [14, -4])}deg)`,
          borderRadius: 54,
          background: "#0b0d11",
          border: "10px solid #1a1d22",
          boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 ${80 * glow}px rgba(255,46,147,${0.55 * glow})`,
          overflow: "hidden",
        }}
      >
        <Img src={staticFile("brainrot/demo/D01-phone.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.35 + glow * 0.65 }} />
      </div>
    </AbsoluteFill>
  );
};

/** A38: dive into the phone → D01 (reel 1's S24c, unchanged). */
export const A38: React.FC = () => <S24c />;

export const PART1_EP2: Record<string, React.FC> = {
  A01, A02, A03, A04, A05, A06, A07, A08, A09, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20,
  A21, A22, A23, A24, A25, A26, A27, A28, A29, A30, A31, A32, A33, A34, A35, A36, A37, A38,
};
