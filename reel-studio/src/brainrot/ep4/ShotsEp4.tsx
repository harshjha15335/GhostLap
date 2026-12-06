import React from "react";
import * as THREE from "three";
import { Billboard } from "@react-three/drei";
import { Easing, interpolate } from "remotion";
import { Shot3D, useShot } from "../scenes/Shot3D";
import { LowPolyCar } from "../car/LowPolyCar";
import { CityStraight, Confetti, SafetyCar, SmokePuffs } from "../world/Circuit";
import { Figure } from "../world/Interiors";
import { GroundText } from "../world/primitives";
import { Impact } from "../styleframes/StyleS16";
import { StampCard, TimingTowerCard } from "../overlay/Cards";
import { Sticker } from "../overlay/Overlays";
import { S24c } from "../scenes/ShotsPart1";
import { PINK, driver } from "../theme";
import { GridSlots, StartGantry } from "../ep2/World";
import { A37 as PhoneCatchUp } from "../ep2/ShotsEp2";
import { Runner, type RunnerProps } from "../ep3/Runner";
import { PODIUM, Podium, TyreStack } from "../ep3/Sets3";
import { ContractCard, PedalCard, PhoneCallCard, Q3Card, QuoteCard, SpeedLines, SpeedoCard } from "./Cards4";

/**
 * Part 1 of the fourth reel (brainrot/ep4/plan.json, C01–C33): Lance Stroll and Kimi Antonelli swap seats
 * for a made-up season. Satire; no race is named. Real 2026 facts it leans on come from the site data
 * (22-car grid, Q1 cuts 6; Lance and both Cadillacs on 0 points; Kimi's 2026 title).
 */

type V3 = [number, number, number];
const STR = driver("STR");
const RUS = driver("RUS");
const PER = driver("PER");
const BOT = driver("BOT");
const OCO = driver("OCO");
const ALB = driver("ALB");
const HUL = driver("HUL");
const BOR = driver("BOR");
const SAI = driver("SAI");
const HIR = driver("HIR");
const CAM = driver("CAM");
const LIN = driver("LIN");

const MERC = "#C8CDD0";
const AM = STR.color; // Aston Martin green
const MERC_TEAL = RUS.color;
const ease = Easing.out(Easing.cubic);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const H = Math.PI / 2; // car facing +x

/* liveries: helmets travel with the driver, the car colour with the seat */
const LANCE_HELMET = { helmet: AM, helmetStripe: "#ffffff" };
const KIMI_HELMET = { helmet: "#ffffff", helmetStripe: MERC_TEAL };
const LANCE_IN_MERC = { color: MERC, number: 18, ...LANCE_HELMET };
const KIMI_IN_AM = { color: AM, number: 12, ...KIMI_HELMET };
const LANCE_IN_AM = { color: AM, number: 18, ...LANCE_HELMET };
const other = (d: ReturnType<typeof driver>, helmet = "#ffffff") => ({ color: d.color, number: d.number, helmet, helmetStripe: d.color });

/* people (Runner with plain legs): race suits by seat */
const S = 0.75;
const MERC_KIT = { top: "#16181c", trousers: "#16181c", cap: MERC_TEAL };
const AM_KIT = { top: AM, trousers: AM, cap: "#cedc00" };
const LANCE_FACE = { hair: "#2a1a10", skin: "#e8b48f" };
const KIMI_FACE = { hair: "#1a1a1a", skin: "#e2ad86" };
const lanceP = (kit = MERC_KIT, extra: Partial<RunnerProps> = {}): RunnerProps => ({ legs: "skin", scale: S, ...kit, ...LANCE_FACE, ...extra });
const kimiP = (kit = AM_KIT, extra: Partial<RunnerProps> = {}): RunnerProps => ({ legs: "skin", scale: S, ...kit, ...KIMI_FACE, ...extra });
const HEAD_Y = 2.1 * S;

/** A name tag floating over someone's head: a compact card sized to its text, drawn on top. */
const NameTag: React.FC<{ at: V3; text: string; sub?: string; color: string; k?: number; w?: number }> = ({ at, text, sub, color, k = 1, w = 0.5 }) => {
  const tex = React.useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = sub ? 300 : 220;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0b0d11";
    g.beginPath();
    g.roundRect(8, 8, 496, c.height - 16, 44);
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = "#ffffff";
    g.stroke();
    g.fillStyle = color;
    g.fillRect(8, c.height - 34, 496, 18);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#ffffff";
    g.font = '150px "BR Anton", Impact, sans-serif';
    g.fillText(text, 256, sub ? 112 : 104, 440);
    if (sub) {
      g.fillStyle = color;
      g.font = '800 60px "BR Mono", monospace';
      g.fillText(sub, 256, 222, 440);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return { t, aspect: c.height / c.width };
  }, [text, sub, color]);
  if (k <= 0) return null;
  const pop = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.25 : 1;
  return (
    <Billboard position={[at[0], at[1] + HEAD_Y + 0.45, at[2]]}>
      <mesh scale={k * pop} renderOrder={10}>
        <planeGeometry args={[w, w * tex.aspect]} />
        <meshBasicMaterial map={tex.t} transparent toneMapped={false} depthTest={false} />
      </mesh>
    </Billboard>
  );
};

/** A taut rope between two points. */
const Rope: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q}>
      <cylinderGeometry args={[0.025, 0.025, d.length(), 6]} />
      <meshStandardMaterial color="#d9b77a" roughness={0.9} />
    </mesh>
  );
};

/** Gold trophy. */
const Trophy: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.06, 0]}>
      <boxGeometry args={[0.22, 0.12, 0.22]} />
      <meshStandardMaterial color="#3a2a18" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.22, 0]}>
      <cylinderGeometry args={[0.03, 0.05, 0.22, 10]} />
      <meshStandardMaterial color="#e8c35a" metalness={0.6} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.44, 0]}>
      <cylinderGeometry args={[0.16, 0.06, 0.26, 14]} />
      <meshStandardMaterial color="#f1cf5f" metalness={0.6} roughness={0.25} emissive="#5a4210" emissiveIntensity={0.3} />
    </mesh>
  </group>
);

/* ------------------------------------- the swap ------------------------------------- */

const PIT_Z = 12;
/** Two cars nose to tail in the pit lane, their drivers standing in front; `swap` 0..1 runs them past each other. */
const SwapScene: React.FC<{ f: number; swap: number; back?: boolean }> = ({ f, swap, back = false }) => {
  const xa = -3.2;
  const xb = 3.2;
  const run = swap > 0 && swap < 1;
  // before the swap (or after swapping back) Lance stands by the green car
  const lanceFrom = back ? xb : xa;
  const lanceTo = back ? xa : xb;
  const lx = lanceFrom + (lanceTo - lanceFrom) * swap;
  const kx = lanceTo + (lanceFrom - lanceTo) * swap;
  const lane = (i: number) => PIT_Z - 2.2 + (run ? Math.sin(swap * Math.PI) * (i ? 0.7 : -0.7) : 0);
  const lanceKit = back ? (swap < 0.5 ? MERC_KIT : AM_KIT) : swap < 0.5 ? AM_KIT : MERC_KIT;
  const kimiKit = back ? (swap < 0.5 ? AM_KIT : MERC_KIT) : swap < 0.5 ? MERC_KIT : AM_KIT;
  const yawL = lanceTo > lanceFrom ? H : -H;
  return (
    <>
      <CityStraight pitLane center={[0, 0, 10]} />
      <LowPolyCar color={AM} number={back ? (swap < 1 ? 12 : 18) : swap < 1 ? 18 : 12} {...(back ? (swap < 1 ? KIMI_HELMET : LANCE_HELMET) : swap < 1 ? LANCE_HELMET : KIMI_HELMET)} position={[xa, 0, PIT_Z]} rotationY={H} />
      <LowPolyCar color={MERC} number={back ? (swap < 1 ? 18 : 12) : swap < 1 ? 12 : 18} {...(back ? (swap < 1 ? LANCE_HELMET : KIMI_HELMET) : swap < 1 ? KIMI_HELMET : LANCE_HELMET)} position={[xb, 0, PIT_Z]} rotationY={H} />
      <Runner {...lanceP(lanceKit)} position={[lx, 0, lane(0)]} rotationY={run ? yawL : 0} phase={f * 0.9} stride={run ? 1 : 0} lean={run ? 0.3 : 0} armL={run ? [Math.sin(f * 0.9) * 0.8, 0.1] : [0.1, 0.1]} armR={run ? [-Math.sin(f * 0.9) * 0.8, 0.1] : [0.1, 0.1]} />
      <Runner {...kimiP(kimiKit)} position={[kx, 0, lane(1)]} rotationY={run ? -yawL : 0} phase={f * 0.9 + 1} stride={run ? 1 : 0} lean={run ? 0.3 : 0} armL={run ? [Math.sin(f * 0.9 + 1) * 0.8, 0.1] : [0.1, 0.1]} armR={run ? [-Math.sin(f * 0.9 + 1) * 0.8, 0.1] : [0.1, 0.1]} />
      <NameTag at={[lx, 0, lane(0)]} text="LANCE" color={AM} />
      <NameTag at={[kx, 0, lane(1)]} text="KIMI" color={MERC_TEAL} />
    </>
  );
};

/** C01 "What if Lance Stroll and Kimi Antonelli swapped seats next year?" */
export const C01: React.FC = () => {
  const { f } = useShot();
  const swap = interpolate(f, [50, 74], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <Shot3D from={{ pos: [0, 2.2, 1.5], target: [0, 1.1, 10.8], fov: 46 }} to={{ pos: [0, 1.9, 3.2], target: [0, 1.1, 10.8], fov: 44 }} roll={-4}>
        <SwapScene f={f} swap={swap} />
      </Shot3D>
      <Sticker text="🔄" x={540} y={1430} rot={6} size={120} bg="#ffffff" fg="#111" startFrame={52} font="caption" />
    </>
  );
};

/** Side-on tracking shot of one car on the straight. */
const Cruise: React.FC<{ livery: React.ComponentProps<typeof LowPolyCar>; f: number; speed?: number; z?: number; wobble?: number; stinky?: boolean }> = ({ livery, f, speed = 0.5, z = 0, wobble = 0, stinky }) => {
  const x = f * speed;
  return (
    <Shot3D from={{ pos: [x - 3.5, 1.4, z - 6.2], target: [x + 0.6, 0.6, z], fov: 40 }} roll={-5}>
      <CityStraight />
      <LowPolyCar {...livery} position={[x, 0, z + Math.sin(f * 0.6) * wobble]} rotationY={H + Math.sin(f * 0.6 + 0.6) * wobble * 0.25} spin={f * 0.8} stinky={stinky} />
    </Shot3D>
  );
};

/** C03 "Lance in the Mercedes…" */
export const C03: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Cruise livery={LANCE_IN_MERC} f={f} />
      <Sticker text="LANCE · #18" x={330} y={760} rot={-6} size={84} bg={MERC_TEAL} fg="#0b0d11" startFrame={4} />
    </>
  );
};

/** C04 "Kimi in the Aston Martin." */
export const C04: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Cruise livery={KIMI_IN_AM} f={f} />
      <Sticker text="KIMI · #12" x={330} y={760} rot={-6} size={84} bg={AM} fg="#fff" startFrame={4} />
    </>
  );
};

/* -------------------------------------- race 1 -------------------------------------- */

const BlurTrack: React.FC<{ livery?: React.ComponentProps<typeof LowPolyCar> }> = ({ livery = LANCE_IN_MERC }) => (
  <Shot3D from={{ pos: [-3.5, 1.4, -6.2], target: [0.6, 0.6, 0], fov: 40 }} roll={-5} blur>
    <CityStraight />
    <LowPolyCar {...livery} position={[0, 0, 0]} rotationY={H} />
  </Shot3D>
);

/** C05 "Race one. Our GOAT qualifies a shocking P20." */
export const C05: React.FC = () => (
  <>
    <BlurTrack />
    <TimingTowerCard
      title="QUALI · RACE 1"
      flipAt={4}
      rows={[
        { pos: "18", code: OCO.code, color: OCO.color, gap: "+1.402" },
        { pos: "19", code: ALB.code, color: ALB.color, gap: "+1.517" },
        { pos: "20", code: "STR", color: MERC_TEAL, gap: "+2.960", highlight: true },
        { pos: "21", code: PER.code, color: PER.color, gap: "+3.001" },
        { pos: "22", code: BOT.code, color: BOT.color, gap: "+3.114" },
      ]}
    />
    <Sticker text="🐐?" x={860} y={1430} rot={8} size={110} bg="#ffffff" fg="#111" startFrame={30} font="caption" />
  </>
);

/** C06 "He's just not used to this kind of speed." The Mercedes weaves, speed streaks. */
export const C06: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Cruise livery={LANCE_IN_MERC} f={f} speed={1.4} wobble={1.4} />
      <SpeedLines />
      <Sticker text="TOO FAST 😵‍💫" x={560} y={1430} rot={-5} size={90} bg={PINK} fg="#fff" startFrame={18} />
    </>
  );
};

/* grid: the back of it, Lance in P20 */
const GAP = 8;
const BACK: (ReturnType<typeof other> | "LANCE")[] = [other(HUL), other(BOR), other(SAI), other(LIN), other(HIR), other(CAM), other(OCO), other(ALB), "LANCE", other(PER), other(BOT)];
const slot = (i: number): V3 => [-i * GAP, 0, i % 2 ? 2.4 : -2.4];
const LANCE_SLOT = 8;
const GridBack: React.FC<{ lit: number; go: number; f: number }> = ({ lit, go, f }) => (
  <>
    <CityStraight center={[-30, 0, 0]} from={-160} to={140} />
    <GridSlots x0={0} n={BACK.length} gap={GAP} />
    <StartGantry x={16} lit={lit} />
    {BACK.map((c, i) => {
      const p = slot(i);
      const lance = c === "LANCE";
      const d = go * go * (lance ? 24 : 18 - i * 0.4);
      return <LowPolyCar key={i} {...(lance ? LANCE_IN_MERC : c)} position={[p[0] + d, 0, p[2]]} rotationY={H} spin={f * go} />;
    })}
  </>
);

/** C07 "Lights out, Lance gets a great start…" */
export const C07: React.FC = () => {
  const { f, d } = useShot();
  const out = 12;
  const lit = f < out ? Math.min(5, 1 + Math.floor(f / 2.4)) : 0;
  const go = interpolate(f, [out + 1, d], [0, 1], cl);
  const p = slot(LANCE_SLOT);
  return (
    <>
      <Shot3D from={{ pos: [p[0] - 7, 1.7, p[2] - 3.5], target: [p[0] + 10, 1.0, 0], fov: 46 }} to={{ pos: [p[0] + 8, 1.8, p[2] - 3.5], target: [p[0] + 30, 1.0, 0], fov: 44 }} roll={6} ease={() => go}>
        <GridBack lit={lit} go={go} f={f} />
      </Shot3D>
      <Sticker text="GREAT START ✅" x={560} y={1430} rot={-4} size={84} bg="#2fbf3a" fg="#fff" startFrame={44} />
    </>
  );
};

/** C08 "and he's already down three places." Pérez, Bottas… and the Safety Car go past. */
export const C08: React.FC = () => {
  const { f } = useShot();
  const lx = f * 0.75;
  const pass = (i: number) => lx - 12 + i * 2 + f * (0.55 - i * 0.05);
  return (
    <>
      <Shot3D from={{ pos: [lx - 9, 2.4, -6], target: [lx + 3, 0.6, 0], fov: 44 }} roll={-6}>
        <CityStraight />
        <LowPolyCar {...LANCE_IN_MERC} position={[lx, 0, -2]} rotationY={H} spin={f} />
        <LowPolyCar {...other(PER)} position={[pass(0), 0, 2.4]} rotationY={H} spin={f} />
        <LowPolyCar {...other(BOT)} position={[pass(1) - 6, 0, 1.2]} rotationY={H} spin={f} />
        <SafetyCar position={[pass(2) - 13, 0, 2.6]} rotationY={H} />
      </Shot3D>
      <Sticker text="P23 (OF 22) 🤨" x={560} y={760} rot={-5} size={84} bg="#ffffff" fg="#111" startFrame={32} />
      {f >= 40 && <Sticker text="…the SAFETY CAR?" x={600} y={1430} rot={5} size={70} bg="#FFB800" fg="#111" startFrame={40} />}
    </>
  );
};

/* ------------------------------------- pit stop -------------------------------------- */

/** Ten crew in bowling-pin formation at the box, apex toward the incoming car. */
const PINS: V3[] = (() => {
  const out: V3[] = [];
  for (let r = 0; r < 4; r++) for (let j = 0; j <= r; j++) out.push([2.6 + r * 0.95, 0, PIT_Z + (j - r / 2) * 1.0]);
  return out;
})();
const CAR_V = 0.5; // pit lane "speed" (m/frame) — the throttle one
const HIT = 44; // C11 frame the nose reaches the first pin
const carX = (f: number) => PINS[0][0] - 2.3 + (f - HIT) * CAR_V;
const CREW = ["#00D7B6", "#16181c"];

const Pins: React.FC<{ f: number }> = ({ f }) => (
  <>
    {PINS.map((p, i) => {
      const ti = HIT + (p[0] - PINS[0][0]) / CAR_V;
      const t = Math.max(0, (f - ti) / 30);
      const vy = 4.5 + ((i * 37) % 10) * 0.25;
      const vx = 4 + ((i * 53) % 7) * 0.4;
      const vz = (p[2] - PIT_Z) * 2.4 + (i % 2 ? 1 : -1) * 0.8;
      const y = Math.max(0, vy * t - 4.9 * t * t);
      const air = t > 0 && t < (2 * vy) / 9.8;
      const lay = t >= (2 * vy) / 9.8 ? 1 : 0;
      const tt = Math.min(t, (2 * vy) / 9.8);
      return (
        <group key={i} position={[p[0] + vx * tt, y, p[2] + vz * tt]} rotation={[lay ? H : tt * 9, 0, lay ? 0.3 * (i % 3) : tt * 7 * (i % 2 ? 1 : -1)]}>
          <Figure at={[0, 0, 0]} shirt={CREW[i % 2]} skin={i} armUp={air ? 1 : 0} rotY={-H} headset={i === 0} />
        </group>
      );
    })}
  </>
);

/** C09 "He comes in to pit," the crew waits in formation. */
export const C09: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [-11, 2.8, 5], target: [0, 0.8, 12.5], fov: 46 }} to={{ pos: [-9, 2.5, 6], target: [1, 0.8, 12.5], fov: 42 }} roll={-6}>
        <CityStraight pitLane center={[0, 0, 10]} />
        <LowPolyCar {...LANCE_IN_MERC} position={[-26 + f * 0.25, 0, PIT_Z]} rotationY={H} spin={f * 0.3} />
        <Pins f={0} />
      </Shot3D>
      <Sticker text="📻 BOX BOX" x={330} y={760} rot={-6} size={84} bg="#0b0d11" fg="#fff" startFrame={6} />
    </>
  );
};

/** C10 "but instead of the brake, he hits the throttle…" */
export const C10: React.FC = () => (
  <>
    <Shot3D from={{ pos: [-11, 2.8, 5], target: [0, 0.8, 12.5], fov: 46 }} roll={-6} blur>
      <CityStraight pitLane center={[0, 0, 10]} />
      <LowPolyCar {...LANCE_IN_MERC} position={[-18, 0, PIT_Z]} rotationY={H} />
      <Pins f={0} />
    </Shot3D>
    <PedalCard swerve={36} press={46} />
  </>
);

/** C11 "and takes out his whole pit crew like bowling pins." Bowling-lane view from behind the car. */
export const C11: React.FC = () => {
  const { f } = useShot();
  const shake = f >= HIT ? Math.exp(-(f - HIT) / 6) * 0.15 : 0;
  return (
    <>
      <Shot3D from={{ pos: [-13 + Math.sin(f * 2.3) * shake, 1.5 + Math.cos(f * 2.9) * shake, PIT_Z + 0.4], target: [4, 0.8, PIT_Z], fov: 40 }} roll={0}>
        <CityStraight pitLane center={[0, 0, 10]} />
        <LowPolyCar {...LANCE_IN_MERC} position={[carX(f), 0, PIT_Z]} rotationY={H} spin={f} />
        <Pins f={f} />
        {f >= HIT && <Impact at={[PINS[0][0], 0, PIT_Z]} k={Math.min(1, (f - HIT) / 20)} />}
      </Shot3D>
      <Sticker text="🎳" x={820} y={760} rot={8} size={130} bg="#ffffff" fg="#111" startFrame={HIT + 2} font="caption" />
    </>
  );
};

/** C12 "Strike." */
export const C12: React.FC = () => (
  <>
    <Shot3D from={{ pos: [-13, 1.5, PIT_Z + 0.4], target: [4, 0.8, PIT_Z], fov: 40 }} blur>
      <CityStraight pitLane center={[0, 0, 10]} />
      <LowPolyCar {...LANCE_IN_MERC} position={[carX(HIT + 30), 0, PIT_Z]} rotationY={H} />
      <Pins f={HIT + 60} />
    </Shot3D>
    <StampCard lines={["STRIKE!", "🎳 X"]} start={2} size={120} color="#d6262f" />
  </>
);

/* -------------------------------------- race 2 -------------------------------------- */

/** C13 "Next race, six cars skip qualifying," 22 cars, Q1 cuts 6, so P16 is in. */
export const C13: React.FC = () => (
  <>
    <BlurTrack />
    <TimingTowerCard
      title="QUALI · RACE 2 · Q1"
      flipAt={26}
      rows={[
        { pos: "15", code: HUL.code, color: HUL.color, gap: "+0.911" },
        { pos: "16", code: "STR", color: MERC_TEAL, gap: "Q2 ✓", highlight: true },
        { pos: "17", code: OCO.code, color: OCO.color, gap: "DNS" },
        { pos: "18", code: ALB.code, color: ALB.color, gap: "DNS" },
        { pos: "19", code: HIR.code, color: HIR.color, gap: "DNS" },
        { pos: "20", code: CAM.code, color: CAM.color, gap: "DNS" },
        { pos: "21", code: PER.code, color: PER.color, gap: "DNS" },
        { pos: "22", code: BOT.code, color: BOT.color, gap: "DNS" },
      ]}
    />
  </>
);

/** C14 "so Lance makes Q2!" arms up in the pit lane, confetti. */
export const C14: React.FC = () => {
  const { f, k } = useShot();
  const jump = Math.abs(Math.sin(f * 0.35)) * 0.35;
  return (
    <>
      <Shot3D from={{ pos: [1.8, 1.6, 6.5], target: [0, 1.2, 10.5], fov: 42 }} to={{ pos: [1.4, 1.5, 7.4], target: [0, 1.25, 10.5], fov: 40 }} roll={6}>
        <CityStraight pitLane center={[0, 0, 10]} />
        <LowPolyCar {...LANCE_IN_MERC} position={[-1.5, 0, PIT_Z]} rotationY={H} />
        <Runner {...lanceP()} position={[0.4, jump, 10.2]} rotationY={-0.3} armL={[-2.8, 0.3]} armR={[-2.8, 0.3]} />
        <Confetti at={[0.4, 2.6, 10.2]} k={k} />
      </Shot3D>
      <Sticker text="Q2!! 🎉" x={760} y={1430} rot={6} size={100} bg={PINK} fg="#fff" startFrame={20} />
    </>
  );
};

/** C15 "Then the car crosses a hundred kilometres an hour…" */
export const C15: React.FC = () => {
  const { f } = useShot();
  const x = f * f * 0.006;
  return (
    <>
      <Shot3D from={{ pos: [x - 3.5, 1.4, -6.2], target: [x + 0.6, 0.6, 0], fov: 40 }} roll={-5}>
        <CityStraight />
        <LowPolyCar {...LANCE_IN_MERC} position={[x, 0, 0]} rotationY={H} spin={x * 2.5} />
      </Shot3D>
      <SpeedoCard to={100} reach={60} />
    </>
  );
};

/** C16 "and he bins it." Spins across into the wall. */
export const C16: React.FC = () => {
  const { f, s } = useShot();
  const k = interpolate(f, [0, 14], [0, 1], { ...cl, easing: ease });
  const x = 8 + k * 9;
  const z = k * 5.6;
  const hit = f >= 14;
  return (
    <>
      <Shot3D from={{ pos: [10, 3.2, -8], target: [14, 0.6, 3], fov: 46 }} roll={8}>
        <CityStraight />
        <LowPolyCar {...LANCE_IN_MERC} position={[x, 0, z]} rotationY={H + k * 4.4} tilt={[0, hit ? 0.08 : 0]} />
        {hit && <Impact at={[x + 0.5, 0, 6.6]} k={Math.min(1, (f - 14) / 16)} />}
        {hit && <SmokePuffs at={[x, 0.3, z]} t={s} drift={[0.2, -0.3]} />}
      </Shot3D>
      <Sticker text="BINNED 🗑️" x={560} y={760} rot={-7} size={110} bg="#FFE14A" fg="#111" startFrame={15} />
    </>
  );
};

/* -------------------------------------- race 3 -------------------------------------- */

const PARK_X = 6;
/** C17 "Race three? He just parks it." Rolls to a stop at the side, hazards on. */
export const C17: React.FC = () => {
  const { f } = useShot();
  const k = interpolate(f, [0, 44], [0, 1], { ...cl, easing: ease });
  const x = PARK_X - 14 + k * 14;
  const z = k * 4.6;
  return (
    <>
      <Shot3D from={{ pos: [PARK_X - 4, 2.4, -6.5], target: [PARK_X - 2, 0.6, 3], fov: 44 }} to={{ pos: [PARK_X - 1, 2.0, -4.5], target: [PARK_X, 0.6, 4.2], fov: 42 }} roll={-5}>
        <CityStraight />
        <LowPolyCar {...LANCE_IN_MERC} position={[x, 0, z]} rotationY={H - k * 0.25} spin={x * 2.5} hazards={k > 0.6 && Math.floor(f / 6) % 2 === 0} />
      </Shot3D>
      <Sticker text="🅿️" x={820} y={1430} rot={8} size={130} bg="#1868DB" fg="#fff" startFrame={40} font="caption" />
    </>
  );
};

/** C18 "He hadn't retired in a while. He missed it." Lance relaxing on tyres beside the parked car. */
export const C18: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [PARK_X + 5.6, 1.7, -2.6], target: [PARK_X + 0.5, 0.75, 3.6], fov: 44 }} to={{ pos: [PARK_X + 4.9, 1.6, -1.8], target: [PARK_X + 0.5, 0.8, 3.6], fov: 42 }} roll={5}>
        <CityStraight />
        <LowPolyCar {...LANCE_IN_MERC} position={[PARK_X, 0, 4.6]} rotationY={H - 0.25} hazards={Math.floor(f / 6) % 2 === 0} />
        <TyreStack at={[PARK_X + 1.2, 0, 2.6]} />
        <Runner {...lanceP()} position={[PARK_X + 1.2, 0.72 - 0.56 * S, 2.6]} rotationY={-0.9} sit armL={[-2.6, -0.4]} armR={[-2.6, -0.4]} nod={-0.15 + Math.sin(f * 0.15) * 0.05} />
      </Shot3D>
      <Sticker text="DNF 🥹❤️" x={560} y={1430} rot={-5} size={96} bg="#ffffff" fg="#111" startFrame={20} />
    </>
  );
};

/* --------------------------------------- Kimi --------------------------------------- */

/** C19 "Meanwhile, Kimi is dragging the Ass-ton Martin into Q3." On foot, with a rope. */
export const C19: React.FC = () => {
  const { f } = useShot();
  const cx = -6 + f * 0.07;
  const kx = cx + 4.2;
  const hand: V3 = [kx - 0.25, 0.95, -0.05];
  return (
    <>
      <Shot3D from={{ pos: [cx + 1.5, 1.8, -7.5], target: [cx + 2.6, 0.8, 0], fov: 44 }} to={{ pos: [cx + 2.2, 1.6, -6.6], target: [cx + 3.0, 0.85, 0], fov: 42 }} roll={-4}>
        <CityStraight />
        <GroundText text="Q3" at={[4.5, 0.03, 0]} width={6} color="#ffffff" rotZ={H} />
        <LowPolyCar {...KIMI_IN_AM} position={[cx, 0, 0]} rotationY={H} spin={f * 0.07 * 2.5} />
        <Runner {...kimiP()} position={[kx, 0, 0]} rotationY={H} phase={f * 0.35} stride={0.8} lean={0.55} armL={[0.7, 0.1]} armR={[0.7, 0.1]} />
        <Rope a={hand} b={[cx + 2.35, 0.3, 0]} />
      </Shot3D>
      <Sticker text="🍑" x={820} y={760} rot={10} size={130} bg="#ffffff" fg="#111" startFrame={50} font="caption" />
      <Sticker text="KIMI" x={300} y={1430} rot={-6} size={84} bg={AM} fg="#fff" startFrame={24} />
    </>
  );
};

/** C20 "Every. Single. Weekend." */
export const C20: React.FC = () => (
  <>
    <Shot3D from={{ pos: [-4.5, 1.8, -7.5], target: [-3.4, 0.8, 0], fov: 44 }} roll={-4} blur>
      <CityStraight />
      <LowPolyCar {...KIMI_IN_AM} position={[-6, 0, 0]} rotationY={H} />
    </Shot3D>
    <Q3Card waves={[2, 22, 45]} />
  </>
);

/** C21 "Alonso sees how young Kimi is…" Ages at the start of the made-up next season. */
export const C21: React.FC = () => {
  const { f } = useShot();
  const look = interpolate(f, [8, 20], [0, 1], cl);
  return (
    <>
      <Shot3D from={{ pos: [0.2, 1.5, 4.0], target: [0, 1.25, 10.4], fov: 42 }} to={{ pos: [0.1, 1.45, 4.6], target: [0, 1.3, 10.4], fov: 40 }} roll={4}>
        <CityStraight pitLane center={[0, 0, 10]} />
        <Runner {...AM_KIT} legs="skin" scale={S} hair="#1d1410" skin="#d9a27a" position={[-0.6, 0, 10.4]} rotationY={look * 1.1} nod={0.1} armL={[0.1, 0.1]} armR={[-0.4 * look, 0.2]} />
        <Runner {...kimiP()} position={[0.6, 0, 10.4]} rotationY={-0.3} armL={[-2.6, 0.3]} armR={[0.1, 0.1]} />
        <NameTag at={[-0.6, 0, 10.4]} text="ALONSO" sub="AGE 45" color={AM} w={0.6} />
        <NameTag at={[0.6, 0, 10.4]} text="KIMI" sub="AGE 20" color="#cedc00" w={0.6} k={interpolate(f, [24, 34], [0, 1], cl)} />
      </Shot3D>
      <Sticker text="👀" x={300} y={1430} rot={-8} size={120} bg="#ffffff" fg="#111" startFrame={14} font="caption" />
    </>
  );
};

/** C22 "and signs a contract for another decade." */
export const C22: React.FC = () => (
  <>
    <Shot3D from={{ pos: [0.2, 1.5, 4.0], target: [0, 1.25, 10.4], fov: 42 }} roll={4} blur>
      <CityStraight pitLane center={[0, 0, 10]} />
      <Runner {...AM_KIT} legs="skin" scale={S} hair="#1d1410" skin="#d9a27a" position={[-0.6, 0, 10.4]} />
    </Shot3D>
    <ContractCard sign={6} stamp={44} />
  </>
);

/* ------------------------------------- podiums -------------------------------------- */

const P1: V3 = [PODIUM.p1[0], PODIUM.p1[1], PODIUM.p1[2]];
const P2: V3 = [PODIUM.p2[0], PODIUM.p2[1], PODIUM.p2[2]];
const P3: V3 = [PODIUM.p3[0], PODIUM.p3[1], PODIUM.p3[2]];
const GENERIC = [
  { top: "#4781D7", trousers: "#4781D7", cap: "#4781D7", hair: "#2a1a10", skin: "#e8b48f" },
  { top: "#ED1131", trousers: "#ED1131", cap: "#ED1131", hair: "#3b2618", skin: "#d9a27a" },
];

/** C23 "Kimi starts scoring podiums." Kimi (green) on the third step. */
export const C23: React.FC = () => {
  const { s } = useShot();
  const wave = Math.sin(s * 8) * 0.2;
  return (
    <>
      <Shot3D from={{ pos: [1.4, 2.2, 6.6], target: [0.6, 1.7, 0], fov: 44 }} to={{ pos: [1.6, 2.1, 5.6], target: [1.0, 1.6, 0], fov: 42 }} roll={-4}>
        <Podium />
        <Runner legs="skin" scale={S} {...GENERIC[0]} position={P1} armL={[-2.6, 0.3]} armR={[-2.6, 0.3]} />
        <Runner legs="skin" scale={S} {...GENERIC[1]} position={P2} rotationY={0.25} />
        <Runner {...kimiP()} position={P3} rotationY={-0.25} armL={[-2.7 + wave, 0.35]} armR={[0.1, 0.1]} />
        <NameTag at={P3} text="KIMI" color="#cedc00" w={0.5} />
      </Shot3D>
      <Sticker text="P3 🍾" x={760} y={1430} rot={6} size={96} bg={AM} fg="#fff" startFrame={30} />
    </>
  );
};

/** C24 "Then wins." Top step, confetti. */
export const C24: React.FC = () => {
  const { k, s } = useShot();
  const wave = Math.sin(s * 8) * 0.15;
  return (
    <Shot3D from={{ pos: [0.4, 2.4, 6.4], target: [0, 2.0, 0], fov: 44 }} to={{ pos: [0.3, 2.35, 5.8], target: [0, 2.05, 0], fov: 42 }} roll={5}>
      <Podium />
      <Runner {...kimiP()} position={P1} armL={[-2.7 + wave, 0.35]} armR={[-2.7 - wave, 0.35]} />
      <Runner legs="skin" scale={S} {...GENERIC[0]} position={P2} rotationY={0.25} />
      <Runner legs="skin" scale={S} {...GENERIC[1]} position={P3} rotationY={-0.25} />
      <Confetti at={[0, 2.6, 0.5]} k={k} />
    </Shot3D>
  );
};

/** C25 "Lance can't even get a fight with the Cadillacs." Both Cadillacs pull away. */
export const C25: React.FC = () => {
  const { f } = useShot();
  const lx = f * 0.6;
  return (
    <>
      <Shot3D from={{ pos: [lx - 7, 2.0, -3.5], target: [lx + 6, 0.6, 0], fov: 44 }} roll={-5}>
        <CityStraight />
        <LowPolyCar {...LANCE_IN_MERC} position={[lx, 0, -0.5]} rotationY={H} spin={f} />
        <LowPolyCar {...other(PER, "#1a1a1a")} position={[lx + 8 + f * 0.12, 0, 1.6]} rotationY={H} spin={f} />
        <LowPolyCar {...other(BOT, "#1a1a1a")} position={[lx + 14 + f * 0.16, 0, -1.4]} rotationY={H} spin={f} />
      </Shot3D>
      <Sticker text="CADILLAC 👋" x={720} y={760} rot={6} size={84} bg="#909090" fg="#fff" startFrame={40} />
    </>
  );
};

/* -------------------------------------- swap back ------------------------------------- */

/** C26 "Mid-season, Lance calls his dad." */
export const C26: React.FC = () => (
  <>
    <Shot3D from={{ pos: [1.8, 1.6, 6.5], target: [0, 1.2, 10.5], fov: 42 }} roll={6} blur>
      <CityStraight pitLane center={[0, 0, 10]} />
      <Runner {...lanceP()} position={[0.4, 0, 10.2]} rotationY={-0.3} armR={[-2.2, -0.5]} nod={0.3} />
    </Shot3D>
    <PhoneCallCard />
  </>
);

/** C27 "Seats swapped back." */
export const C27: React.FC = () => {
  const { f } = useShot();
  const swap = interpolate(f, [4, 26], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <Shot3D from={{ pos: [0, 2.2, 1.5], target: [0, 1.1, 10.8], fov: 46 }} to={{ pos: [0, 1.9, 3.0], target: [0, 1.1, 10.8], fov: 44 }} roll={4}>
        <SwapScene f={f} swap={swap} back />
      </Shot3D>
      <Sticker text="🔄" x={540} y={1430} rot={-6} size={120} bg="#ffffff" fg="#111" startFrame={6} font="caption" />
    </>
  );
};

/** C28 "And like Dom Toretto would say: it's not the car, it's the driver." */
export const C28: React.FC = () => (
  <>
    <BlurTrack livery={LANCE_IN_AM} />
    <QuoteCard l1={50} l2={81} />
  </>
);

/** C29 "Lance takes Aston Martin to the Destructors' Championship." On top of the wreckage, trophy up. */
export const C29: React.FC = () => {
  const { s, k } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [4.4, 2.3, -7.6], target: [0.2, 1.75, 0], fov: 46 }} to={{ pos: [3.6, 2.2, -6.6], target: [0.2, 1.8, 0], fov: 44 }} roll={-6}>
        <CityStraight />
        <LowPolyCar {...LANCE_IN_AM} position={[-0.6, 0, 0.4]} rotationY={H + 0.5} tilt={[0.25, 0.4]} />
        <LowPolyCar {...LANCE_IN_AM} position={[1.6, 0, -0.3]} rotationY={-0.6} tilt={[-0.3, -0.2]} />
        <group position={[0.4, 0.55, 0.1]} rotation={[0.4, 1.2, 0.2]}>
          <LowPolyCar {...LANCE_IN_AM} position={[0, 0, 0]} rotationY={0} tilt={[0.5, 0]} />
        </group>
        <TyreStack at={[-2.4, 0, -1.2]} />
        <TyreStack at={[2.8, 0, 1.4]} />
        <Runner {...lanceP(AM_KIT)} position={[0.3, 1.0, -0.2]} rotationY={Math.PI + 0.4} armL={[-2.9, 0.2]} armR={[-2.9, 0.2]} />
        <Trophy at={[0.3 - 0.05, 1.0 + 2.25 * S, -0.2]} s={1.4} />
        <SmokePuffs at={[-0.6, 0.6, 0.4]} t={s} drift={[0.2, 0.2]} />
        <Confetti at={[0.3, 3.2, -0.2]} k={Math.min(1, k * 1.5)} />
      </Shot3D>
      <Sticker text="DESTRUCTORS' CHAMPIONS 🏆" x={540} y={760} rot={-4} size={66} bg="#e8c35a" fg="#111" startFrame={40} />
      <Sticker text="💸 REPAIR BILL: YES" x={560} y={1430} rot={5} size={66} bg="#ffffff" fg="#111" startFrame={58} />
    </>
  );
};

/** C30 "Kimi: back-to-back world champion." Back in Mercedes kit, two trophies. */
export const C30: React.FC = () => {
  const { k } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [0.4, 2.4, 6.4], target: [0, 2.0, 0], fov: 44 }} roll={5} blur>
        <Podium />
        <Runner {...kimiP(MERC_KIT)} position={P1} armL={[-2.7, 0.35]} armR={[-2.7, 0.35]} />
        <Confetti at={[0, 2.6, 0.5]} k={k} />
      </Shot3D>
      <StampCard lines={["WORLD CHAMPION", "× 2"]} start={20} size={96} color="#00a19a" />
    </>
  );
};

/** C31 "Lance: back in Dad's car." The green car, air freshener and all. */
export const C31: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Cruise livery={LANCE_IN_AM} f={f} stinky />
      <Sticker text="DAD'S CAR 💚" x={330} y={760} rot={-6} size={84} bg={AM} fg="#fff" startFrame={20} />
    </>
  );
};

/** C32 "And you? You analyse" — the phone comes out (same shot as reels 2–3). */
export const C32: React.FC = () => <PhoneCatchUp />;

/** C33 "F1 races like everyone else does… on GhostLap." */
export const C33: React.FC = () => <S24c />;

export const PART1_EP4: Record<string, React.FC> = {
  C01, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20,
  C21, C22, C23, C24, C25, C26, C27, C28, C29, C30, C31, C32, C33,
};
