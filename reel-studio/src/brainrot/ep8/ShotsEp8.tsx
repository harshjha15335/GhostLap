import React from "react";
import { interpolate, spring } from "remotion";
import { Shot3D, useShot } from "../scenes/Shot3D";
import { LowPolyCar } from "../car/LowPolyCar";
import { CityStraight, Confetti, SmokePuffs } from "../world/Circuit";
import { Sticker } from "../overlay/Overlays";
import { S24c } from "../scenes/ShotsPart1";
import { A37 as PhoneCatchUp } from "../ep2/ShotsEp2";
import { Runner, type RunnerProps } from "../ep3/Runner";
import { TyreStack } from "../ep3/Sets3";
import { SpeedLines } from "../ep4/Cards4";
import { Impact } from "../styleframes/StyleS16";
import { Banana } from "../ep7/Ring7";
import { Box, SkyGradient } from "../world/primitives";
import { driver } from "../theme";
import { H, NameTag, PEOPLE, S, Sign, civ, cl, type V3 } from "../ep5/Kit5";
import {
  ALO,
  ALO_AM,
  Cobweb,
  FER,
  FinishGantry,
  Fire,
  Flies,
  GTCar,
  LEC,
  MAX,
  NightTrack,
  PitWallEnv,
  RUS,
  RainCloud,
  SimRig,
  Sparks,
  Stink,
  TPChair,
  Tractor,
  Trophy,
  TrophyRoom,
} from "./Sets8";
import { BoardingCard, CandidateCard, ContractCard8, ControlCard, DNFCard, NewsCard, RadioDuo, StrategyBoard, WinsCard } from "./Cards8";

/**
 * Part 1 of the eighth reel (brainrot/ep8/plan.json, F01–F34): Fred Vasseur has resigned from Ferrari
 * (real, 14 Dec 2026); four drivers try his job. Everything after the news card is made up (satire).
 */

const AM = driver("ALO").color;
const MERC = driver("RUS").color;
const RBR = driver("VER").color;
const PIT_Z = 12;
const FRONT = 2.2; // where the boss stands in front of the pit-wall gantry (facing +z, the camera side)
const SEAT = (h: number) => h - 0.56 * S;
const car16 = { color: FER, number: 16, helmet: "#ffd23f", helmetStripe: FER };
const car44 = { color: FER, number: 44, helmet: "#f4f4f4", helmetStripe: "#7a1fd1" };
const car14 = { color: FER, number: 14, helmet: "#cedc00", helmetStripe: "#1d6fd1" };
const pop = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 9, stiffness: 260, mass: 0.5 } }));

type Cam = { pos: V3; target: V3; fov?: number };

/** The Ferrari pit wall, camera on the +z side looking at the boss in front of the gantry. */
const PW_CAM: Cam = { pos: [0.5, 1.9, 8.6], target: [0, 1.6, 1.6], fov: 42 };
const PitWallShot: React.FC<{ cam?: Cam; to?: Cam; blur?: boolean; crew?: number[]; roll?: number; children?: React.ReactNode }> = ({ cam, to, blur, crew, roll = 3, children }) => {
  const { s } = useShot();
  return (
    <Shot3D from={cam ?? PW_CAM} to={to ?? (cam ? undefined : { pos: [0.3, 1.85, 7.9], target: [0, 1.6, 1.6], fov: 41 })} roll={roll} blur={blur}>
      <PitWallEnv t={s} crew={crew}>
        {children}
      </PitWallEnv>
    </Shot3D>
  );
};

/** Someone standing in front of the pit wall, facing the camera. */
const Boss: React.FC<{ p: RunnerProps; x?: number; z?: number; armL?: [number, number]; armR?: [number, number]; nod?: number; lean?: number; rotY?: number }> = ({
  p,
  x = 0,
  z = FRONT,
  armL = [0.1, 0.18],
  armR = [0.1, 0.18],
  nod = 0,
  lean = 0,
  rotY = 0,
}) => <Runner {...p} position={[x, 0, z]} rotationY={rotY} armL={armL} armR={armR} nod={nod} lean={lean} />;

/** The garage (pit lane), camera on the -z side. */
const Garage: React.FC<{ cam: Cam; to?: Cam; blur?: boolean; children?: React.ReactNode }> = ({ cam, to, blur, children }) => (
  <Shot3D from={cam} to={to} roll={-3} blur={blur}>
    <CityStraight pitLane center={[0, 0, 10]} />
    {children}
  </Shot3D>
);

/* ------------------------------------------------ the news ------------------------------------------------ */

/** F01 "Fred Vasseur just resigned from Ferrari." (real) */
export const F01: React.FC = () => (
  <>
    <PitWallShot blur>
      <TPChair at={[0, 0, FRONT]} />
    </PitWallShot>
    <NewsCard stamp={28} />
  </>
);

/** F02 "Who gets his job? Four candidates." Empty chair, then the four line up. */
export const F02: React.FC = () => {
  const { f } = useShot();
  const people: [RunnerProps, string, string][] = [
    [ALO_AM, "ALONSO", AM],
    [LEC, "LECLERC", FER],
    [PEOPLE.russell, "RUSSELL", MERC],
    [PEOPLE.max, "MAX", RBR],
  ];
  return (
    <PitWallShot cam={{ pos: [0.3, 1.95, 8.6], target: [0, 1.68, 1.8], fov: 44 }} to={{ pos: [0.15, 1.9, 8.2], target: [0, 1.68, 1.8], fov: 43 }}>
      <Sign at={[0, 2.72, 1.34]} text="NOW HIRING" w={2.4} bg="#FFE14A" rotY={0} />
      <TPChair at={[0, 0, 1.7]} />
      {people.map(([p, name, col], i) => {
        const at = 35 + i * 3;
        const k = pop(f, at);
        const x = -0.93 + i * 0.62;
        return (
          <React.Fragment key={name}>
            {k > 0 && (
              <group position={[x, 0, 2.6]} scale={[1, k, 1]}>
                <Runner {...p} position={[0, 0, 0]} armL={[0.1, 0.18]} armR={[0.1, 0.18]} rotationY={-x * 0.12} />
              </group>
            )}
            <NameTag at={[x, 0, 2.6]} text={name} color={col} w={0.55} dy={i % 2 ? 0.62 : 0.28} k={interpolate(f, [at + 2, at + 9], [0, 1], cl)} />
          </React.Fragment>
        );
      })}
    </PitWallShot>
  );
};

/* ------------------------------------------------ 1. Alonso ------------------------------------------------ */

/** F03 "Fernando Alonso." */
export const F03: React.FC = () => (
  <>
    <PitWallShot blur>
      <Boss p={ALO_AM} />
    </PitWallShot>
    <CandidateCard n={1} first="FERNANDO" last="ALONSO" sub="2× WORLD CHAMPION · AGE 45" color={AM} />
  </>
);

/** F04 "Sick of his stinky-ass tractor of an Aston Martin," Alonso on a green tractor, flies included. */
export const F04: React.FC = () => {
  const { f, s } = useShot();
  const tx = -2 + f * 0.035;
  return (
    <>
      <Shot3D from={{ pos: [tx + 5.6, 2.0, -6.2], target: [tx, 1.35, 0], fov: 42 }} roll={-3}>
        <CityStraight />
        <Tractor position={[tx, 0, 0]} spin={-f * 0.06} color={AM} />
        <Runner {...ALO_AM} sit position={[tx - 0.5, SEAT(1.07), 0]} rotationY={H} armL={[-1.15, 0.12]} armR={[-1.15, 0.12]} lean={0.05} nod={0.1 + Math.sin(f * 0.2) * 0.05} />
        <SmokePuffs at={[tx + 1.0, 1.4, 0.25]} t={s} drift={[-1, 0]} />
        <Stink at={[tx - 1.1, 0.7, -0.2]} t={s} />
        <Flies at={[tx - 0.4, 2.0, 0]} t={s} />
      </Shot3D>
      <Sticker text="🐌 TOP SPEED: 19 KM/H" x={540} y={1430} rot={-4} size={70} bg="#ffffff" fg="#111" startFrame={34} />
    </>
  );
};

/** F05 "he wants real speed… so he takes over Ferrari." Walks in, poof, Ferrari red. */
export const F05: React.FC = () => {
  const { f } = useShot();
  const walk = interpolate(f, [0, 34], [0, 1], cl);
  const swapped = f >= 44;
  const x = -2.0 + walk * 2.0;
  const cheer = Math.sin(f * 0.5) * 0.25;
  return (
    <>
      <PitWallShot>
        {swapped ? (
          <Boss p={ALO} armL={[-2.7 + cheer, 0.3]} armR={[-2.7 - cheer, 0.3]} />
        ) : (
          <Runner {...ALO_AM} position={[x, 0, FRONT]} rotationY={walk < 1 ? H * 0.75 : 0} phase={f * 0.5} stride={walk < 1 ? 0.6 : 0} armL={[0.1, 0.18]} armR={[0.1, 0.18]} />
        )}
        {f >= 38 && f < 56 && <Impact at={[0, 0.4, FRONT]} k={interpolate(f, [38, 56], [0, 1], cl)} />}
        {f >= 40 && <Confetti at={[0, 2.6, FRONT]} k={interpolate(f, [40, 84], [0, 1], cl)} />}
        <NameTag at={[0, 0, FRONT]} text="FERNANDO" sub="TEAM PRINCIPAL" color={FER} w={0.62} k={interpolate(f, [54, 62], [0, 1], cl)} />
      </PitWallShot>
      <Sticker text="⚡ REAL SPEED?" x={540} y={1430} rot={-4} size={80} bg="#FFE14A" fg="#111" startFrame={14} />
    </>
  );
};

/** The qualifying crash: approach, spin, wall (shared by F06 and the backdrop of F07). */
const QualiCrash: React.FC<{ f: number; blur?: boolean; car?: typeof car16 }> = ({ f, blur, car = car16 }) => {
  const app = interpolate(f, [0, 34], [-30, 2], cl);
  const k = interpolate(f, [34, 56], [0, 1], { ...cl, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const x = f < 34 ? app : 2 + k * 6;
  const z = k * 7.1;
  const rot = H + k * 4.4;
  return (
    <Shot3D from={{ pos: [4, 2.4, -3.8], target: [Math.max(x, -14) + 0.5, 0.5, z * 0.9], fov: 36 }} roll={-4} blur={blur}>
      <CityStraight />
      <LowPolyCar {...car} position={[x, 0, z]} rotationY={rot} spin={x * 2.5} tilt={[0, k > 0 && k < 1 ? 0.08 : 0]} />
      {f >= 52 && <Impact at={[8.4, 0, 8.0]} k={interpolate(f, [52, 70], [0, 1], cl)} />}
      {f >= 52 && <SmokePuffs at={[8, 0, 7]} t={f / 30} drift={[0.3, -0.4]} />}
    </Shot3D>
  );
};

/** F06 "Mid-season, Leclerc bins it in qualifying. Again." */
export const F06: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <QualiCrash f={f} />
      {f < 34 && <SpeedLines k={0.5} />}
      <Sticker text="LECLERC 💥" x={300} y={760} rot={-6} size={84} bg={FER} fg="#fff" startFrame={52} />
      <Sticker text="AGAIN. 🙃" x={540} y={1430} rot={4} size={100} bg="#ffffff" fg="#111" startFrame={73} />
    </>
  );
};

/** F07 "So Fernando signs a new driver." The contract, signature first. */
export const F07: React.FC = () => (
  <>
    <PitWallShot blur>
      <Boss p={ALO} armR={[-1.3, -0.1]} />
    </PitWallShot>
    <ContractCard8 at={[1e9, 1e9, 1e9]} sign={23} />
  </>
);

/** F08 "Himself. Ten-year deal. He'll be fifty-five." The fields fill in. */
export const F08: React.FC = () => (
  <>
    <Shot3D from={{ pos: [-4.5, 1.6, -6.5], target: [0, 0.7, 0], fov: 40 }} roll={-3} blur>
      <CityStraight />
      <LowPolyCar {...car14} position={[0, 0, 0]} rotationY={H} />
    </Shot3D>
    <ContractCard8 cont at={[3, 28, 65]} sign={-100} />
  </>
);

/* ------------------------------------------------ 2. Leclerc ------------------------------------------------ */

/** F09 "Charles Leclerc." */
export const F09: React.FC = () => (
  <>
    <PitWallShot blur>
      <Boss p={LEC} />
    </PitWallShot>
    <CandidateCard n={2} first="CHARLES" last="LECLERC" sub="FERRARI DRIVER SINCE 2019" color={FER} />
  </>
);

/** F10 "He wants that title, so he takes control." Dreams of the trophy, then takes the boss's chair. */
export const F10: React.FC = () => {
  const { f, s } = useShot();
  const seated = f >= 41;
  const tk = pop(f, 19);
  return (
    <>
      <PitWallShot>
        <TPChair at={[0, 0, 2.0]} />
        {seated ? (
          <Runner {...LEC} sit position={[0, SEAT(0.54), 2.08]} rotationY={0} armL={[-0.9, 0.35]} armR={[-0.9, 0.35]} lean={-0.05} />
        ) : (
          <Boss p={LEC} x={0.75} z={2.5} armR={[-2.6, -0.15]} nod={-0.2} />
        )}
        {!seated && tk > 0 && <Trophy at={[0.75, 2.2 + Math.sin(s * 3) * 0.04, 2.5]} s={0.45 * tk} />}
        <NameTag at={[0, 0, 2.0]} text="CHARLES" sub="IN CHARGE" color={FER} w={0.6} dy={-0.1} k={interpolate(f, [49, 57], [0, 1], cl)} />
      </PitWallShot>
      <Sticker text="🏆 THE TITLE" x={760} y={1430} rot={5} size={80} bg="#FFE14A" fg="#111" startFrame={19} />
    </>
  );
};

/** F11 "Car development. Strategy. No more “we are checking.”" */
export const F11: React.FC = () => (
  <>
    <PitWallShot blur>
      <TPChair at={[0, 0, 2.0]} />
      <Runner {...LEC} sit position={[0, SEAT(0.54), 2.08]} rotationY={0} armL={[-0.9, 0.35]} armR={[-0.9, 0.35]} />
    </PitWallShot>
    <ControlCard at={[3, 34, 61]} strike={86} />
  </>
);

/** F12 "Ferrari finally builds a championship car." Golden light in the garage. */
export const F12: React.FC = () => {
  const { f } = useShot();
  const glow = interpolate(f, [30, 44], [0, 1], cl);
  return (
    <>
      <Garage cam={{ pos: [-3.4, 1.9, 6.6], target: [0, 0.7, PIT_Z], fov: 42 }} to={{ pos: [-2.8, 1.75, 7.4], target: [0, 0.7, PIT_Z], fov: 40 }}>
        <LowPolyCar {...car16} position={[0, 0, PIT_Z]} rotationY={H} />
        <pointLight position={[0, 3, PIT_Z - 1.5]} intensity={40 * glow} distance={9} color="#ffd56b" />
        <Runner {...LEC} position={[-0.4, 0, 10.5]} rotationY={-2.5} armL={[-2.6, 0.35]} armR={[-2.6, 0.35]} />
        {f >= 36 && <Confetti at={[0, 2.6, PIT_Z]} k={interpolate(f, [36, 68], [0, 1], cl)} />}
      </Garage>
      <Sticker text="🏆 TITLE-WORTHY" x={540} y={1430} rot={-4} size={88} bg="#FFE14A" fg="#111" startFrame={36} />
    </>
  );
};

/** F13 "The simulator puts it on pole." Over Charles's shoulder at the sim screens. */
export const F13: React.FC = () => {
  const { f } = useShot();
  const pole = f >= 35;
  return (
    <>
      <Shot3D from={{ pos: [0.95, 1.65, 2.9], target: [0, 1.1, -0.8], fov: 44 }} to={{ pos: [0.7, 1.55, 2.4], target: [0, 1.15, -0.8], fov: 42 }} roll={3}>
        <SkyGradient top="#0b0f1e" bottom="#1a2140" />
        <ambientLight intensity={0.55} color="#c7d4ff" />
        <hemisphereLight args={["#5a6aa8", "#0b0d11", 0.5]} />
        <pointLight position={[0, 1.6, -0.2]} intensity={14} distance={6} color={pole ? "#7CF29A" : "#6fa2ff"} />
        <pointLight position={[1.5, 3, 2.5]} intensity={18} distance={9} color="#ffffff" />
        <Box size={[12, 0.04, 12]} at={[0, 0, 0]} color="#1a1c22" cast={false} />
        <Box size={[12, 5, 0.2]} at={[0, 2.5, -2.4]} color="#14161c" />
        <SimRig at={[0, 0, 0]} screen={pole ? "P1 · POLE" : "LAP 1:11.982"} glow={pole ? "#7CF29A" : "#ffffff"} />
        <Runner {...LEC} sit position={[0, SEAT(0.425), 0.45]} rotationY={Math.PI} armL={[-1.25, 0.12]} armR={[-1.25, 0.12]} lean={-0.1} />
      </Shot3D>
      <Sticker text="SIM: P1 ✅" x={540} y={1430} rot={-4} size={92} bg="#7CF29A" fg="#111" startFrame={35} />
    </>
  );
};

/** F14 "Charles puts it in the wall." The same car, the real track. */
export const F14: React.FC = () => {
  const { f } = useShot();
  const app = interpolate(f, [0, 20], [-14, -1], cl);
  const k = interpolate(f, [20, 30], [0, 1], { ...cl, easing: (t) => t * t });
  const x = f < 20 ? app : -1 + k * 4.5;
  const z = k * 7.1;
  return (
    <>
      <Shot3D from={{ pos: [-7.5, 1.5, -4.5], target: [1.5, 0.7, 3.5], fov: 44 }} roll={-5}>
        <CityStraight />
        <LowPolyCar {...car16} position={[x, 0, z]} rotationY={H - k * 0.9} spin={x * 2.5} tilt={[0, -k * 0.06]} />
        {f >= 29 && <Impact at={[4.2, 0, 8.0]} k={interpolate(f, [29, 41], [0, 1], cl)} />}
        {f >= 29 && <SmokePuffs at={[3.6, 0, 7.4]} t={f / 30} drift={[0.2, -0.5]} />}
      </Shot3D>
      {f < 22 && <SpeedLines k={0.6} />}
      <Sticker text="SIM ≠ REAL 🫠" x={540} y={1430} rot={4} size={90} bg="#ffffff" fg="#111" startFrame={30} />
    </>
  );
};

/** F15 "Ferrari's last drivers' title? Still 2007." The dusty trophy. */
export const F15: React.FC = () => {
  const { s, f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [0.9, 1.25, 4.3], target: [0, 1.0, 0], fov: 38 }} to={{ pos: [0.45, 1.12, 3.1], target: [0, 1.0, 0], fov: 36 }} roll={-3}>
        <TrophyRoom t={s}>
          <Trophy at={[0, 0.72, 0]} dusty plate="2007" />
          <Cobweb at={[-0.48, 1.55, 0.06]} s={0.9} rotZ={-Math.PI / 2} />
          <Cobweb at={[0.42, 1.05, 0.0]} s={0.6} rotY={0.3} />
          <mesh position={[-0.28, 1.45 - Math.sin(s * 2) * 0.05, 0.08]}>
            <sphereGeometry args={[0.03, 8, 6]} />
            <meshStandardMaterial color="#111" />
          </mesh>
          <Box size={[0.004, 0.2, 0.004]} at={[-0.28, 1.58 - Math.sin(s * 2) * 0.025, 0.08]} color="#e6e6e6" />
        </TrophyRoom>
      </Shot3D>
      <Sticker text="LAST DRIVERS' TITLE: 2007" x={540} y={760} rot={-3} size={64} bg="#ffffff" fg="#111" startFrame={24} />
      {f >= 63 && <Sticker text="⏳ 19 YEARS AGO" x={540} y={1430} rot={4} size={88} bg="#FFE14A" fg="#111" startFrame={63} />}
    </>
  );
};

/* ------------------------------------------------ 3. Russell ------------------------------------------------ */

/** F16 "George Russell." */
export const F16: React.FC = () => {
  const { s } = useShot();
  return (
    <>
      <PitWallShot blur>
        <Boss p={PEOPLE.russell} />
        <RainCloud at={[0, 2.55, FRONT]} t={s} />
      </PitWallShot>
      <CandidateCard n={3} first="GEORGE" last="RUSSELL" sub="MERCEDES DRIVER" color={MERC} />
    </>
  );
};

/** F17 "Tired of his bad luck, he tries being the boss." Rain on him only; then Ferrari red, sun out. */
export const F17: React.FC = () => {
  const { f, s } = useShot();
  const boss = f >= 39;
  return (
    <>
      <PitWallShot>
        {boss ? (
          <>
            <TPChair at={[0, 0, 1.5]} />
            <Boss p={RUS} armL={[-0.4, 0.6]} armR={[-0.4, 0.6]} />
          </>
        ) : (
          <>
            <Boss p={PEOPLE.russell} nod={0.35} armL={[0.05, 0.08]} armR={[0.05, 0.08]} />
            <RainCloud at={[0, 2.55, FRONT]} t={s} />
          </>
        )}
        <NameTag at={[0, 0, FRONT]} text="GEORGE" sub="TEAM PRINCIPAL" color={FER} w={0.62} k={interpolate(f, [50, 58], [0, 1], cl)} />
      </PitWallShot>
      <Sticker text="☀️ LUCK: FIXED?" x={540} y={1430} rot={-4} size={86} bg="#FFE14A" fg="#111" startFrame={59} />
    </>
  );
};

/** F18 "Five wins in a row!" Over the line, the counter ticking to five. */
export const F18: React.FC = () => {
  const { f } = useShot();
  const x = -9 + f * 0.45;
  return (
    <>
      <Shot3D from={{ pos: [2.5, 2.3, -8.8], target: [0, 2.2, 0], fov: 44 }} roll={-3}>
        <CityStraight />
        <FinishGantry x={0} />
        <LowPolyCar {...car16} position={[x, 0, -0.8]} rotationY={H} spin={f * 0.9} />
        {f >= 18 && <Confetti at={[0, 3.2, -0.5]} k={interpolate(f, [18, 43], [0, 1], cl)} />}
      </Shot3D>
      <WinsCard first={3} every={5} />
    </>
  );
};

/** A Ferrari on the straight with a following camera; `x(f)` places it. */
const Follow: React.FC<{ x: number; z?: number; side?: number; blur?: boolean; children: React.ReactNode }> = ({ x, z = 0, side = -1, blur, children }) => (
  <Shot3D from={{ pos: [x - 6.5, 2.1, z + side * 6.2], target: [x + 1, 0.7, z], fov: 44 }} roll={-4} blur={blur}>
    <CityStraight from={-60} to={220} />
    {children}
  </Shot3D>
);

/** F19 "Race six: the engine explodes." */
export const F19: React.FC = () => {
  const { f } = useShot();
  const boom = 42;
  const x = f < boom ? f * 0.9 : boom * 0.9 + (1 - Math.exp(-(f - boom) / 6)) * 5.4;
  const kb = interpolate(f, [boom, boom + 14], [0, 1], cl);
  return (
    <>
      <Follow x={x}>
        <LowPolyCar {...car16} position={[x, 0, 0]} rotationY={H} spin={x * 2.5} hazards={f >= boom} />
        {f >= boom && <Impact at={[x - 0.9, 0.3, 0]} k={kb} />}
        {f >= boom && <Fire at={[x - 0.9, 0.55, 0]} t={f / 30} k={0.9} />}
        {f >= boom && <SmokePuffs at={[x - 1.2, 0.6, 0]} t={f / 30} drift={[-1, 0]} />}
      </Follow>
      {f < boom && <SpeedLines k={0.45} />}
      <Sticker text="🔥 BOOM" x={760} y={1430} rot={6} size={100} bg="#ff8a1f" fg="#111" startFrame={boom} />
    </>
  );
};

/** F20 "Race seven, his cars crash into each other." */
export const F20: React.FC = () => {
  const { f } = useShot();
  const hit = 38;
  const run = (fr: number) => fr * 0.9;
  const xb = run(Math.min(f, hit));
  const k = interpolate(f, [hit, hit + 22], [0, 1], { ...cl, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const x = xb + k * 9;
  const zIn = interpolate(f, [28, hit], [1.6, 0.35], cl);
  return (
    <>
      <Shot3D from={{ pos: [x - 4, 6.8, -9.5], target: [x + 2.5, 0, 0], fov: 46 }} roll={-4}>
        <CityStraight from={-60} to={220} />
        <LowPolyCar {...car16} position={[x, 0, -1.6 - k * 3.8]} rotationY={H - k * 3.2} spin={x * 2.5} />
        <LowPolyCar {...car44} position={[x + k * 1.5, 0, zIn + k * 2.6]} rotationY={H + (f < hit ? -0.18 * interpolate(f, [28, hit], [0, 1], cl) : k * 3.8)} spin={x * 2.5} />
        {f >= hit && <Impact at={[x, 0.2, -0.6]} k={interpolate(f, [hit, hit + 16], [0, 1], cl)} />}
        {f >= hit && <SmokePuffs at={[x + 2, 0, -0.5]} t={f / 30} drift={[0.4, 0]} />}
      </Shot3D>
      <Sticker text="🤦 TEAMMATES" x={540} y={1430} rot={-4} size={90} bg="#ffffff" fg="#111" startFrame={44} />
    </>
  );
};

/** F21 "Race eight, they fly to the wrong country." */
export const F21: React.FC = () => (
  <>
    <PitWallShot blur>
      <Boss p={RUS} armL={[-2.8, 0.5]} armR={[-2.8, 0.5]} nod={0.3} />
    </PitWallShot>
    <BoardingCard show={30} stamp={50} />
  </>
);

/** F22 "Race nine, no brakes." Straight into the tyres. */
export const F22: React.FC = () => {
  const { f } = useShot();
  const hit = 37;
  const x = f < hit ? -2 + f * 0.8 : -2 + hit * 0.8 + (1 - Math.exp(-(f - hit) / 3)) * 1.2;
  const kh = interpolate(f, [hit, hit + 14], [0, 1], cl);
  const zs = [-5.4, -4.7, -4.0, -3.3, -2.6, -1.9, -1.2, -0.5, 0.2, 0.9, 1.6, 2.3, 3.0, 3.7, 4.4, 5.1];
  return (
    <>
      <Shot3D from={{ pos: [13, 2.6, -8.5], target: [26.5, 0.6, 0], fov: 42 }} roll={-3}>
        <CityStraight from={-60} to={60} />
        {zs.map((z, i) =>
          [0, 0.72].map((dx) => {
            const near = Math.abs(z) < 1.5 && f >= hit;
            const fly = near ? kh : 0;
            const r = (i * 7 + dx * 10) % 3;
            return <TyreStack key={`${z}${dx}`} at={[30 + dx + fly * (3 + r), fly * (2.2 - fly * 1.6) * (1 + r * 0.3) + 0, z + fly * (z >= 0 ? 1.6 : -1.6) * (1 + r * 0.4)]} />;
          }),
        )}
        <LowPolyCar {...car16} position={[x, 0, 0]} rotationY={H} spin={x * 2.5} />
        {f >= hit && <Impact at={[x + 2.2, 0.3, 0]} k={kh} />}
      </Shot3D>
      {f < hit && <SpeedLines k={0.4} />}
      <Sticker text="🛑 BRAKES: ❌" x={540} y={1430} rot={-4} size={90} bg="#ffffff" fg="#111" startFrame={30} />
    </>
  );
};

/** F23 "Race ten… a banana peel." Both cars spin on a giant peel. */
export const F23: React.FC = () => {
  const { f } = useShot();
  const hit = 31;
  const xr = (fr: number) => fr * 0.66;
  const k = interpolate(f, [hit, hit + 26], [0, 1], { ...cl, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const x = xr(Math.min(f, hit)) + k * 8;
  const bk = interpolate(f, [hit, hit + 20], [0, 1], cl);
  return (
    <>
      <Shot3D from={{ pos: [10, 3.4, -9.5], target: [20, 0.6, 0], fov: 44 }} roll={-4}>
        <CityStraight from={-60} to={80} />
        <Banana at={[20 + bk * 3, 0.02 + bk * (3.5 - bk * 3.4), 0]} s={6} rotY={0.4 + bk * 6} spin={bk * 7} />
        <LowPolyCar {...car16} position={[x, 0, -1.3 - k * 3.5]} rotationY={H + k * 7.5} spin={x * 2.5} />
        <LowPolyCar {...car44} position={[x - 0.8, 0, 1.3 + k * 3.2]} rotationY={H - k * 8.2} spin={x * 2.5} />
      </Shot3D>
      <Sticker text="🍌 WHO THREW THAT?" x={540} y={1430} rot={4} size={80} bg="#FFE14A" fg="#111" startFrame={40} />
    </>
  );
};

/* ------------------------------------------------ 4. Max ------------------------------------------------ */

/** F24 "Max Verstappen." */
export const F24: React.FC = () => (
  <>
    <PitWallShot blur>
      <Boss p={PEOPLE.max} />
    </PitWallShot>
    <CandidateCard n={4} first="MAX" last="VERSTAPPEN" sub="4× WORLD CHAMPION" color={RBR} />
  </>
);

/** F25 "Four world titles. Now he wants more… as a boss." Four trophies, then the job. */
export const F25: React.FC = () => {
  const { f } = useShot();
  const lands = [3, 9, 17, 23];
  return (
    <>
      <PitWallShot>
        <Boss p={MAX} z={2.1} armL={[-0.3, 0.5]} armR={[-0.3, 0.5]} />
        <Box size={[2.1, 0.9, 0.6]} at={[0, 0.45, 2.95]} color="#1b1d22" />
        {lands.map((at, i) => {
          const k = pop(f, at);
          return k > 0 ? <Trophy key={at} at={[-0.78 + i * 0.52, 0.9, 2.95]} s={0.4 * k} /> : null;
        })}
        <NameTag at={[0, 0, 2.1]} text="MAX" sub="TEAM PRINCIPAL" color={FER} w={0.62} dy={0.3} k={interpolate(f, [75, 83], [0, 1], cl)} />
      </PitWallShot>
      <Sticker text="MORE 😈" x={760} y={1430} rot={6} size={100} bg="#ffffff" fg="#111" startFrame={55} />
    </>
  );
};

/** F26 "He builds a monster…" A double-size car; Max next to it, tiny. */
export const F26: React.FC = () => {
  const { f, s } = useShot();
  const rev = Math.sin(f * 2.3) * 0.012;
  return (
    <>
      <Garage cam={{ pos: [9.6, 1.1, 9.3], target: [0.8, 1.8, 12.2], fov: 50 }} to={{ pos: [9.0, 1.1, 9.5], target: [0.8, 1.8, 12.2], fov: 49 }}>
        <group position={[0.4, 0, PIT_Z + 1.4]} scale={2.4}>
          <LowPolyCar {...car16} number={1} position={[0, 0, 0]} rotationY={H} tilt={[rev, -rev]} />
        </group>
        <SmokePuffs at={[-5.2, 1.0, PIT_Z + 1.4]} t={s} drift={[-1, 0]} />
        <Runner {...MAX} position={[3.6, 0, 10.4]} rotationY={1.74} armL={[-0.3, 0.5]} armR={[-2.0, 0.6]} />
        <NameTag at={[3.6, 0, 10.4]} text="MAX" color={FER} w={0.5} dy={0.25} />
      </Garage>
      <Sticker text="👹" x={280} y={700} rot={-8} size={140} bg="#ffffff" fg="#111" startFrame={16} font="caption" />
    </>
  );
};

/** F27 "and lets his drivers fight each other." Wheel to wheel, sparks. */
export const F27: React.FC = () => {
  const { f } = useShot();
  const x = f * 0.9;
  const bang = Math.max(0, Math.sin(f * 0.45));
  return (
    <>
      <Shot3D from={{ pos: [x + 9.5, 1.5, -5.5], target: [x, 0.6, 0], fov: 42 }} roll={4}>
        <CityStraight from={-60} to={160} />
        <LowPolyCar {...car16} position={[x, 0, -1.05 + bang * 0.12]} rotationY={H + bang * 0.05} spin={x * 2.5} />
        <LowPolyCar {...car44} position={[x - 0.4, 0, 1.05 - bang * 0.12]} rotationY={H - bang * 0.05} spin={x * 2.5} />
        {bang > 0.8 && <Sparks at={[x - 0.6, 0, 0]} t={f / 30} />}
      </Shot3D>
      <Sticker text="🍿 MAX: LET THEM" x={540} y={1430} rot={-4} size={80} bg="#ffffff" fg="#111" startFrame={24} />
    </>
  );
};

/** F28 "Every race: double DNF." */
export const F28: React.FC = () => (
  <>
    <Shot3D from={{ pos: [-3, 6.0, -9.5], target: [3, 0, 0], fov: 46 }} roll={-4} blur>
      <CityStraight />
      <LowPolyCar {...car16} position={[0, 0, -4.5]} rotationY={H - 2.4} />
      <LowPolyCar {...car44} position={[4, 0, 3.6]} rotationY={H + 2.0} />
      <SmokePuffs at={[2, 0, 0]} t={0.6} />
    </Shot3D>
    <DNFCard first={3} every={5} stamp={31} />
  </>
);

const CREW8 = [civ(2, { top: FER, trousers: "#1b1d22" }), civ(4, { top: FER, trousers: "#1b1d22" })];

/** F29 "He's only here to race." The boss's chair, empty; the crew panics. */
export const F29: React.FC = () => {
  const { f } = useShot();
  const w = Math.sin(f * 0.7) * 0.35;
  return (
    <>
      <PitWallShot>
        <TPChair at={[0, 0, 2.0]} />
        <Sign at={[0, 0.82, 2.12]} text="BACK MONDAY" w={0.62} bg="#ffffff" rotY={0} />
        {CREW8.map((p, i) => (
          <Runner key={i} {...p} position={[i ? 0.95 : -0.95, 0, 2.5]} rotationY={(i ? -1 : 1) * (0.3 + w * 0.6)} armL={[-2.7 + w, 0.4]} armR={[-2.7 - w, 0.4]} />
        ))}
      </PitWallShot>
      <Sticker text="OUT RACING 🏁" x={540} y={720} rot={-4} size={90} bg="#ffffff" fg="#111" startFrame={8} />
    </>
  );
};

/** F30 "Race weekend? He's at Le Mans." Night, a GT car going past the 24-hour clock. */
export const F30: React.FC = () => {
  const { f } = useShot();
  const x = -4 + f * 0.3;
  return (
    <>
      <Shot3D from={{ pos: [x + 5.2, 1.8, -8.6], target: [x + 0.4, 1.1, -1], fov: 42 }} roll={-3}>
        <NightTrack />
        <pointLight position={[x + 2, 3.2, -5.5]} intensity={45} distance={12} color="#dfe6ff" />
        <GTCar position={[x, 0, -2]} spin={x * 2.5} />
        <NameTag at={[x, -0.2, -2]} text="MAX" sub="CAR #3" color={RBR} w={0.9} k={interpolate(f, [37, 45], [0, 1], cl)} />
      </Shot3D>
      <Sticker text="📵 PHONE OFF" x={540} y={1430} rot={-4} size={86} bg="#ffffff" fg="#111" startFrame={42} />
    </>
  );
};

/** F31 the made-up radio exchange. */
export const F31: React.FC = () => (
  <>
    <Shot3D from={{ pos: [11.2, 1.8, -8.6], target: [6.4, 1.1, -1], fov: 42 }} roll={-3} blur>
      <NightTrack />
      <pointLight position={[8, 3.2, -5.5]} intensity={45} distance={12} color="#dfe6ff" />
      <GTCar position={[6, 0, -2]} />
    </Shot3D>
    <RadioDuo a={[3, 40]} b={[53, 100]} />
  </>
);

/* ------------------------------------------------ the fix ------------------------------------------------ */

/** F32 "Ferrari just needs someone to fix the strategy." */
export const F32: React.FC = () => (
  <>
    <PitWallShot blur>
      <TPChair at={[0, 0, 2.0]} />
    </PitWallShot>
    <StrategyBoard first={3} every={5} write={38} />
  </>
);

/** F33 "And you can do that yourself…" — the phone comes out (same shot as reels 2–7). */
export const F33: React.FC = () => <PhoneCatchUp />;

/** F34 "on GhostLap." */
export const F34: React.FC = () => <S24c />;

export const PART1_EP8: Record<string, React.FC> = {
  F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19, F20,
  F21, F22, F23, F24, F25, F26, F27, F28, F29, F30, F31, F32, F33, F34,
};
