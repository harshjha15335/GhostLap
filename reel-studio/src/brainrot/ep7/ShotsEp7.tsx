import React from "react";
import { interpolate } from "remotion";
import { Shot3D, useShot } from "../scenes/Shot3D";
import { Confetti } from "../world/Circuit";
import { Sticker } from "../overlay/Overlays";
import { S24c } from "../scenes/ShotsPart1";
import { A37 as PhoneCatchUp } from "../ep2/ShotsEp2";
import { Runner } from "../ep3/Runner";
import { SpeedLines } from "../ep4/Cards4";
import { Box } from "../world/primitives";
import { H, NameTag, canvasTex, cl, type V3 } from "../ep5/Kit5";
import { Arena, Banana, Belt, DOWN, GEORGE, GEORGE_CORNER, GUARD, HALF, JAB, MAX, MAX_CORNER, R, REF, Stool, TABLE } from "./Ring7";
import { ListCard, MeterCard, PosterCard, QuoteCard7, RoundCard } from "./Cards7";

/**
 * Part 1 of the seventh reel (brainrot/ep7/plan.json, K01–K27): George Russell vs Max Verstappen in a
 * boxing ring. The fight is made up (satire); the quotes on the cards are real and carry their source.
 */

const TEAL = "#00D7B6";
const BLUE = "#4781D7";
const GX = 0.7; // George's mark (faces -x)
const MX = -0.7; // Max's mark (faces +x)
const WIDE = { pos: [2.6, 2.1, 5.6] as V3, target: [0, 1.3, 0] as V3, fov: 44 };
const bounce = (f: number, ph = 0) => Math.abs(Math.sin(f * 0.25 + ph)) * 0.05;

type Cam = { pos: V3; target: V3; fov?: number };
const Ring3D: React.FC<{ cam?: Cam; to?: Cam; roll?: number; blur?: boolean; noFront?: boolean; noBack?: boolean; cheer?: number; smash?: number; sag?: number; children?: React.ReactNode }> = ({
  cam,
  to,
  roll = 3,
  blur,
  noFront = true,
  noBack,
  cheer = 0,
  smash,
  sag,
  children,
}) => {
  const { s } = useShot();
  const from = cam ?? WIDE;
  return (
    <Shot3D from={from} to={to ?? (cam ? undefined : { pos: [2.3, 2.0, 5.0], target: [0, 1.3, 0], fov: 43 })} roll={roll} blur={blur}>
      <Arena noFront={noFront} noBack={noBack} cheer={cheer} t={s} smash={smash} sag={sag}>
        {children}
      </Arena>
    </Shot3D>
  );
};

/** The two fighters on their marks with the guard up, bobbing. */
const Fighters: React.FC<{ f: number; gArms?: [number, number]; mArms?: [number, number]; gx?: number; mx?: number }> = ({ f, gArms = GUARD, mArms = GUARD, gx = GX, mx = MX }) => (
  <>
    <Runner {...GEORGE} position={[gx, R + bounce(f), 0]} rotationY={-H} armL={gArms} armR={gArms} lean={0.12} />
    <Runner {...MAX} position={[mx, R + bounce(f, 1.3), 0]} rotationY={H} armL={mArms} armR={mArms} lean={0.12} />
  </>
);

/* ------------------------------------------------ intro ------------------------------------------------ */

/** K01 "What if George Russell and Max Verstappen stepped into a boxing ring?" */
export const K01: React.FC = () => {
  const { f } = useShot();
  return (
    <Ring3D cam={{ pos: [3.0, 3.2, 8.0], target: [0, 1.2, 0], fov: 46 }} to={{ pos: [2.5, 2.3, 6.2], target: [0, 1.35, 0], fov: 44 }} cheer={1} noFront={false}>
      <Fighters f={f} gx={0.95} mx={-0.95} />
      <Runner {...REF} position={[-0.3, R, -1.6]} rotationY={0.5} armL={DOWN} armR={DOWN} />
      <NameTag at={[0.95, R, 0]} text="GEORGE" sub="RUSSELL" color={TEAL} w={0.6} k={interpolate(f, [12, 22], [0, 1], cl)} />
      <NameTag at={[-0.95, R, 0]} text="MAX" sub="VERSTAPPEN" color={BLUE} w={0.6} k={interpolate(f, [34, 44], [0, 1], cl)} />
    </Ring3D>
  );
};

/** K02 "Years of beef… three rounds." */
export const K02: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Ring3D blur>
        <Fighters f={f} />
      </Ring3D>
      <PosterCard rounds={31} />
    </>
  );
};

/* ------------------------------------------------ round 1 ------------------------------------------------ */

/** K03 "Round one. The bell rings." */
export const K03: React.FC = () => (
  <>
    <Ring3D blur>
      <Fighters f={0} />
    </Ring3D>
    <RoundCard text="ROUND 1" />
  </>
);

/** K04 "Max throws one jab…" — it doesn't land; George flinches anyway. */
export const K04: React.FC = () => {
  const { f } = useShot();
  const j = interpolate(f, [21, 25, 31], [0, 1, 0], cl);
  const jab: [number, number] = [GUARD[0] + (JAB[0] - GUARD[0]) * j, GUARD[1] + (JAB[1] - GUARD[1]) * j];
  const flinch = interpolate(f, [24, 28], [0, 1], cl);
  return (
    <Ring3D cam={{ pos: [2.2, 1.8, 4.4], target: [0, 1.4, 0], fov: 42 }} to={{ pos: [1.9, 1.75, 3.9], target: [0, 1.4, 0], fov: 41 }}>
      <Runner {...MAX} position={[MX, R, 0]} rotationY={H} armL={GUARD} armR={jab} lean={0.12 + j * 0.15} />
      <Runner {...GEORGE} position={[GX + flinch * 0.15, R, 0]} rotationY={-H} armL={[-2.5, -0.35]} armR={[-2.5, -0.35]} lean={-0.25 * flinch} />
    </Ring3D>
  );
};

/** K05 "and George runs straight to the referee." */
export const K05: React.FC = () => {
  const { f } = useShot();
  const run = interpolate(f, [8, 34], [0, 1], cl);
  const x = GX + 0.3 - run * 0.4;
  const z = -run * 1.0;
  const point = f >= 36;
  return (
    <>
      <Ring3D cam={{ pos: [2.6, 1.9, 4.4], target: [0, 1.2, -0.6], fov: 44 }}>
        <Runner {...MAX} position={[MX - 0.2, R, 0.5]} rotationY={H} armL={DOWN} armR={DOWN} />
        <Runner {...REF} position={[-0.25, R, -1.5]} rotationY={0.9} armL={DOWN} armR={DOWN} />
        <Runner
          {...GEORGE}
          position={[x, R, z]}
          rotationY={point ? -2.0 : Math.PI + 0.3}
          phase={f * 0.6}
          stride={run > 0 && run < 1 ? 1 : 0}
          armL={point ? [-1.55, 0.2] : [-0.8, 0.1]}
          armR={point ? [-2.4, -0.2] : [-0.8, 0.1]}
        />
      </Ring3D>
      <Sticker text="REF!! 🙋" x={760} y={1430} rot={5} size={96} bg="#ffffff" fg="#111" startFrame={36} />
    </>
  );
};

/** K06 the real quote, word by word. */
export const K06: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Ring3D blur cam={{ pos: [2.6, 1.9, 4.4], target: [0, 1.2, -0.6], fov: 44 }}>
        <Runner {...REF} position={[-0.25, R, -1.5]} rotationY={0.9} armL={DOWN} armR={DOWN} />
        <Runner {...GEORGE} position={[GX - 0.1, R, -1.0]} rotationY={-2.0} armL={[-1.55, 0.2]} armR={[-2.4 + Math.sin(f * 0.4) * 0.2, -0.2]} />
      </Ring3D>
      <QuoteCard7
        quote="Whenever anything is not going his way, he lashes out with unnecessary anger and borderline violence."
        from={3}
        to={128}
        hl="borderline violence."
        hlAt={112}
        who="George Russell"
        src="ABU DHABI, DEC 2024"
        color={TEAL}
        size={64}
      />
    </>
  );
};

/** The list on paper: a white strip unrolling from George's glove to the canvas. */
const Scroll: React.FC<{ len: number; at: V3 }> = ({ len, at }) => {
  const tex = React.useMemo(
    () =>
      canvasTex(128, 1024, (g) => {
        g.fillStyle = "#fbf6e6";
        g.fillRect(0, 0, 128, 1024);
        g.fillStyle = "#5a5040";
        for (let y = 40; y < 1000; y += 34) g.fillRect(14, y, 60 + ((y * 7) % 40), 8);
      }),
    [],
  );
  return (
    <group position={at}>
      <mesh position={[0, -len / 2, 0]}>
        <planeGeometry args={[0.36, Math.max(0.01, len)]} />
        <meshStandardMaterial map={tex} roughness={0.9} side={2} />
      </mesh>
      <mesh position={[0, -len, 0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.4, 10]} />
        <meshStandardMaterial color="#fbf6e6" roughness={0.9} />
      </mesh>
    </group>
  );
};

/** K07 "Then he pulls out the list." Facing the camera, the scroll unrolls to the floor. */
export const K07: React.FC = () => {
  const { f } = useShot();
  const len = interpolate(f, [4, 30], [0.05, 1.25], { ...cl, easing: (t) => 1 - (1 - t) * (1 - t) });
  return (
    <>
      <Ring3D cam={{ pos: [0.5, 1.9, 5.2], target: [0.3, 1.3, 0], fov: 44 }} to={{ pos: [0.45, 1.85, 4.8], target: [0.3, 1.3, 0], fov: 43 }} noFront>
        <Runner {...GEORGE} position={[0.3, R, 0]} rotationY={0} armL={[-1.5, -0.1]} armR={[-1.5, -0.1]} />
        <Scroll at={[0.3, R + 1.28, 0.6]} len={len} />
        <Runner {...REF} position={[-1.0, R, -1.0]} rotationY={0.5} armL={DOWN} armR={DOWN} nod={0.2} />
      </Ring3D>
      <Sticker text="📜" x={820} y={760} rot={8} size={120} bg="#ffffff" fg="#111" startFrame={18} />
    </>
  );
};

/** K08 "Brazil, with Ocon. 2021, with Lewis. Mexico, with Lando. Budapest… slamming his whole team." */
export const K08: React.FC = () => (
  <>
    <Ring3D blur cam={{ pos: [0.5, 1.9, 5.2], target: [0.3, 1.3, 0], fov: 44 }} noFront>
      <Runner {...GEORGE} position={[0.3, R, 0]} rotationY={0} armL={[-1.5, -0.1]} armR={[-1.5, -0.1]} />
      <Scroll at={[0.3, R + 1.28, 0.6]} len={1.25} />
    </Ring3D>
    <ListCard at={[3, 49, 103, 148, 202]} />
  </>
);

/** K09 "Max's reply? “Nothing happened.”" Shrug. */
export const K09: React.FC = () => {
  const { f } = useShot();
  const sh = interpolate(f, [28, 36], [0, 1], cl);
  return (
    <>
      <Ring3D cam={{ pos: [-0.6, 1.8, 5.0], target: [-1.0, 1.25, 0], fov: 42 }} to={{ pos: [-0.7, 1.75, 4.6], target: [-1.0, 1.25, 0], fov: 41 }} noFront>
        <Runner {...MAX} position={[-1.0, R, 0]} rotationY={0.25} armL={[-0.7 * sh, 0.75 * sh + 0.08]} armR={[-0.7 * sh, 0.75 * sh + 0.08]} nod={-0.1 * sh} />
      </Ring3D>
      <Sticker text="“NOTHING HAPPENED.” 🤷" x={540} y={1400} rot={-4} size={74} bg="#ffffff" fg="#111" startFrame={35} />
      <Sticker text="MAX · LAS VEGAS 2026 · REAL QUOTE" x={540} y={1520} rot={-4} size={34} bg={BLUE} fg="#fff" startFrame={40} font="caption" />
    </>
  );
};

/** K09a "The referee reads the whole list…" — all the way to the floor. */
export const K09a: React.FC = () => {
  const { f } = useShot();
  return (
    <Ring3D cam={{ pos: [0.3, 2.0, 5.4], target: [0.0, 1.2, 0], fov: 46 }} to={{ pos: [0.25, 1.95, 5.0], target: [0.0, 1.2, 0], fov: 45 }}>
      <Runner {...REF} position={[0, R, -0.3]} rotationY={0} armL={[-1.0, -0.1]} armR={[-1.0, -0.1]} nod={0.3 + Math.sin(f * 0.5) * 0.08} />
      <Scroll at={[0, R + 1.08, 0.12]} len={1.05} />
      <Runner {...GEORGE} position={[0.8, R, -0.1]} rotationY={-0.9} armL={DOWN} armR={[-1.6, -0.3]} />
      <Runner {...MAX} position={[-0.85, R, -0.8]} rotationY={0.5} armL={[-0.6, 0.75]} armR={[-0.6, 0.75]} />
    </Ring3D>
  );
};

/** K09b "and gives the point to George." */
export const K09b: React.FC = () => (
  <>
    <Ring3D cam={{ pos: [0.2, 2.2, 5.0], target: [-0.2, 1.45, 0], fov: 44 }} cheer={1}>
      <Runner {...GEORGE} position={[-0.45, R, 0]} rotationY={0} armL={DOWN} armR={[-2.95, 0.05]} />
      <Runner {...REF} position={[0.35, R, -0.1]} rotationY={-0.3} armL={[-2.9, -0.35]} armR={DOWN} />
      <Runner {...MAX} position={[1.0, R, -1.6]} rotationY={-0.4} armL={[-0.6, 0.75]} armR={[-0.6, 0.75]} />
    </Ring3D>
    <Sticker text="RUS 1 – 0 VER" x={540} y={1430} rot={-4} size={96} bg={TEAL} fg="#111" startFrame={6} />
    <Sticker text="+1 FOR COMPLAINING 🗣️" x={540} y={1550} rot={3} size={46} bg="#ffffff" fg="#111" startFrame={14} font="caption" />
  </>
);

/* ------------------------------------------------ round 2 ------------------------------------------------ */

/** K10 "Round two." */
export const K10: React.FC = () => (
  <>
    <Ring3D blur>
      <Fighters f={0} />
    </Ring3D>
    <RoundCard text="ROUND 2" tilt={3} bg={BLUE} />
  </>
);

/** Max on the ropes, arms along the top rope; George bouncing with his guard up. */
const OnTheRopes: React.FC<{ f: number; blur?: boolean; talk?: boolean }> = ({ f, blur, talk }) => (
  <Ring3D cam={{ pos: [0.8, 1.9, 4.2], target: [-1.7, 1.3, 0], fov: 44 }} to={{ pos: [0.6, 1.85, 3.9], target: [-1.75, 1.3, 0], fov: 43 }} blur={blur} sag={1}>
    <Runner {...MAX} position={[-HALF + 0.32, R, 0]} rotationY={H} lean={-0.22} armL={[0.25, 1.45]} armR={[0.25, 1.45]} nod={talk ? Math.sin(f * 0.5) * 0.06 - 0.1 : -0.12} />
    <Runner {...GEORGE} position={[-1.0, R + bounce(f), 0.1]} rotationY={-H} armL={GUARD} armR={GUARD} lean={0.12} />
  </Ring3D>
);

/** K11 "Max doesn't even put his gloves up. He leans on the ropes…" */
export const K11: React.FC = () => {
  const { f } = useShot();
  const lean = interpolate(f, [52, 66], [0, 1], cl);
  return (
    <>
      {lean < 1 ? (
        <Ring3D cam={{ pos: [0.8, 1.9, 4.2], target: [-1.7, 1.3, 0], fov: 44 }}>
          <Runner {...MAX} position={[-1.9 - lean * 0.78, R, 0]} rotationY={H} armL={DOWN} armR={DOWN} lean={-0.22 * lean} />
          <Runner {...GEORGE} position={[-1.0, R + bounce(f), 0.1]} rotationY={-H} armL={GUARD} armR={GUARD} lean={0.12} />
        </Ring3D>
      ) : (
        <OnTheRopes f={f} />
      )}
      <Sticker text="GUARD: 0 🥱" x={300} y={1430} rot={-6} size={88} bg="#ffffff" fg="#111" startFrame={20} />
    </>
  );
};

const MAX_SRC = "AFTER THE LAS VEGAS GP, 2026";

/** K12 "“The thing is, he speaks a lot next to the track." */
export const K12: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <OnTheRopes f={f} blur talk />
      <QuoteCard7 quote="The thing is, he speaks a lot next to the track." from={3} to={60} who="Max Verstappen" src={MAX_SRC} color={BLUE} size={78} />
    </>
  );
};

/** K13 "He's so far below my level that it doesn't really make any sense for me anyway to try and challenge that.”" */
export const K13: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <OnTheRopes f={f + 78} blur talk />
      <QuoteCard7
        prev="The thing is, he speaks a lot next to the track."
        quote="He's so far below my level that it doesn't really make any sense for me anyway to try and challenge that."
        from={2}
        to={112}
        hl="so far below my level"
        hlAt={18}
        who="Max Verstappen"
        src={MAX_SRC}
        color={BLUE}
        size={62}
        pop={false}
      />
    </>
  );
};

/** K14 "George's self-belief drops to zero." */
export const K14: React.FC = () => (
  <>
    <Ring3D blur cam={{ pos: [-0.2, 2.3, 2.0], target: [GEORGE_CORNER[0], 1.0, GEORGE_CORNER[2]], fov: 44 }}>
      <Stool at={GEORGE_CORNER} />
    </Ring3D>
    <MeterCard drop={32} zero={44} />
  </>
);

/** K15 "He sits on his stool… and forfeits the round." The towel comes in. */
export const K15: React.FC = () => {
  const { f } = useShot();
  const tk = interpolate(f, [26, 40], [0, 1], cl);
  const towel: V3 = [GEORGE_CORNER[0] + 1.6 - tk * 1.9, R + 0.1 + Math.sin(tk * Math.PI) * 1.3 + (1 - tk) * 1.4, GEORGE_CORNER[2] + 0.6 + tk * 0.9];
  const [cx, , cz] = GEORGE_CORNER;
  return (
    <>
      <Ring3D cam={{ pos: [-0.2, 2.3, 2.0], target: [cx, 1.0, cz], fov: 44 }} to={{ pos: [0.1, 2.15, 1.5], target: [cx, 1.0, cz], fov: 43 }}>
        <Stool at={GEORGE_CORNER} />
        <Runner {...GEORGE} sit position={[cx, R + 0.42 - 0.56 * 0.75, cz]} rotationY={-Math.PI / 4} nod={0.55} lean={0.25} armL={[-0.2, 0.05]} armR={[-0.2, 0.05]} />
        {f >= 26 && <Box size={[0.5, 0.03, 0.35]} at={towel} color="#ffffff" rotY={tk * 4} />}
      </Ring3D>
      <Sticker text="FORFEIT 🏳️" x={540} y={1430} rot={-4} size={100} bg="#ffffff" fg="#111" startFrame={36} />
    </>
  );
};

/* ------------------------------------------------ final round ------------------------------------------------ */

/** K16 "Final round." */
export const K16: React.FC = () => (
  <>
    <Ring3D blur>
      <Fighters f={0} />
    </Ring3D>
    <RoundCard text="FINAL ROUND" bg="#ff5a5f" />
  </>
);

/** K17 "Head to head. Gloves up." Nose to nose. */
export const K17: React.FC = () => {
  const { f } = useShot();
  const up = interpolate(f, [24, 30], [0, 1], cl);
  const arms: [number, number] = [DOWN[0] + (GUARD[0] - DOWN[0]) * up, DOWN[1] + (GUARD[1] - DOWN[1]) * up];
  return (
    <Ring3D cam={{ pos: [0.3, 1.8, 4.6], target: [0, 1.45, 0], fov: 42 }} to={{ pos: [0.25, 1.75, 4.0], target: [0, 1.5, 0], fov: 41 }} cheer={1}>
      <Fighters f={f} gx={0.5} mx={-0.5} gArms={arms} mArms={arms} />
    </Ring3D>
  );
};

const BANANA_X = 0.15;
const HIP = 0.98 * 0.75;
const SLIDE_END: V3 = [TABLE[0], 0, -HALF - 0.5];
const SLIDE_YAW = -1.39; // feet first toward the far ropes
const WRECK: V3 = [TABLE[0], 0.22, TABLE[2] + 0.4]; // flat on his back at the foot of the broken table

/** K18 "George charges in…" — low angle, the peel in the foreground. */
export const K18: React.FC = () => {
  const { f } = useShot();
  const x = interpolate(f, [0, 34], [2.0, 0.9], cl);
  return (
    <>
      <Ring3D cam={{ pos: [1.0, R + 0.8, 4.6], target: [0.7, R + 0.8, 0], fov: 52 }} cheer={1}>
        <Runner {...GEORGE} position={[x, R, 0]} rotationY={-H} phase={f * 0.7} stride={1} armL={GUARD} armR={GUARD} lean={0.3} />
        <Runner {...MAX} position={[MX - 0.2, R, 0]} rotationY={H} armL={GUARD} armR={GUARD} lean={0.1} />
        <Banana at={[BANANA_X, R, 0.05]} s={1.3} />
      </Ring3D>
      <SpeedLines k={0.6} />
    </>
  );
};

/** K19 "steps on a banana peel, slides across the ring…" — feet up, flat on his back, Max steps aside. */
export const K19: React.FC = () => {
  const { f } = useShot();
  const step = interpolate(f, [0, 14], [0.9, BANANA_X], cl);
  const fall = interpolate(f, [14, 24], [0, 1], { ...cl, easing: (t) => t * t });
  const slide = interpolate(f, [22, 75], [0, 1], cl);
  const x = f < 14 ? step : BANANA_X + slide * (SLIDE_END[0] - BANANA_X);
  const z = slide * SLIDE_END[2];
  const yaw = interpolate(f, [20, 34], [0, SLIDE_YAW], cl);
  const y = R + HIP + (0.24 - HIP) * fall;
  const peelUp = interpolate(f, [14, 40], [0, 1], cl);
  const dodge = interpolate(f, [16, 26], [0, 1], cl);
  return (
    <>
      <Ring3D cam={{ pos: [1.4, 2.4, 5.2], target: [0, 1.0, -0.6], fov: 46 }} to={{ pos: [1.0, 2.6, 4.4], target: [-0.3, 0.8, -2.4], fov: 46 }} noBack cheer={1}>
        <group position={[x, y, z]} rotation={[0, yaw, 0]}>
          <group rotation={[0, 0, -fall * 1.45]}>
            <Runner {...GEORGE} position={[0, -HIP, 0]} rotationY={-H} phase={f < 14 ? f * 0.7 : 0} stride={f < 14 ? 1 : 0} crouch={fall * 0.2} armL={[-2.8 * fall + GUARD[0] * (1 - fall), 0.6 * fall]} armR={[-2.8 * fall + GUARD[0] * (1 - fall), 0.6 * fall]} />
          </group>
        </group>
        <Runner {...MAX} position={[MX - 0.2, R, dodge * 0.9]} rotationY={H + dodge * 0.9} armL={GUARD} armR={GUARD} />
        <Banana at={[BANANA_X - peelUp * 0.6, R + Math.sin(peelUp * Math.PI) * 1.4, 0.05]} spin={peelUp * 12} s={1.3} />
      </Ring3D>
      {f >= 15 && <Sticker text="🍌!!" x={760} y={1430} rot={8} size={110} bg="#f7d531" fg="#111" startFrame={15} />}
    </>
  );
};

/** K20 "and goes straight through the judges' table." */
export const K20: React.FC = () => {
  const { f } = useShot();
  const fly = interpolate(f, [0, 21], [0, 1], cl);
  const z = SLIDE_END[2] + fly * (WRECK[2] - SLIDE_END[2]);
  const y = interpolate(f, [0, 21, 30], [R + 0.24, 0.62, WRECK[1]], cl);
  const smash = interpolate(f, [21, 40], [0, 1], { ...cl, easing: (t) => 1 - (1 - t) * (1 - t) });
  return (
    <>
      <Ring3D cam={{ pos: [0.6, 2.5, 0.6], target: [-0.4, 0.6, -4.6], fov: 46 }} to={{ pos: [0.4, 2.3, -0.4], target: [-0.45, 0.55, -4.7], fov: 44 }} noBack smash={smash} cheer={1}>
        <group position={[TABLE[0], y, z]} rotation={[0, SLIDE_YAW, 0]}>
          <group rotation={[0, 0, -1.45 - smash * 0.25]}>
            <Runner {...GEORGE} position={[0, -HIP, 0]} rotationY={-H} crouch={0.2} armL={[-2.8, 0.6]} armR={[-2.8, 0.6]} />
          </group>
        </group>
      </Ring3D>
      {f >= 21 && <Sticker text="💥" x={800} y={1420} rot={-8} size={150} bg="#ffffff" fg="#111" startFrame={21} />}
    </>
  );
};

/** K21 Max in the corner, the real quote. */
export const K21: React.FC = () => {
  const { f } = useShot();
  const [cx, , cz] = MAX_CORNER;
  return (
    <>
      <Ring3D blur cam={{ pos: [-0.6, 1.9, 1.2], target: [cx, 1.4, cz], fov: 44 }}>
        <Runner {...MAX} position={[cx + 0.3, R, cz + 0.3]} rotationY={Math.PI / 4} lean={-0.15} armL={[0.25, 1.2]} armR={[0.25, 1.2]} nod={Math.sin(f * 0.3) * 0.05} />
      </Ring3D>
      <QuoteCard7
        quote="It was honestly fantastic when I looked in my mirror and I saw what was happening."
        from={40}
        to={128}
        hl="my mirror"
        hlAt={95}
        who="Max Verstappen"
        src={MAX_SRC}
        color={BLUE}
        size={68}
      />
    </>
  );
};

/** K22 "Karma is a… well, you know." The peel, close up. */
export const K22: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Ring3D cam={{ pos: [0.5, R + 0.6, 1.4], target: [-0.3, R + 0.15, 0], fov: 40 }} to={{ pos: [0.35, R + 0.5, 1.1], target: [-0.3, R + 0.15, 0], fov: 38 }} noFront roll={-5}>
        <Banana at={[-0.3, R, 0]} rotY={f * 0.02} s={1.6} />
        <Runner {...MAX} position={[-1.6, R, -1.2]} rotationY={0.8} armL={[0.25, 0.5]} armR={[0.25, 0.5]} />
      </Ring3D>
      <Sticker text="KARMA 🍌" x={540} y={1430} rot={-5} size={110} bg="#f7d531" fg="#111" startFrame={4} />
    </>
  );
};

/** K23 "Max wins." Referee raises his arm; belt; confetti. */
export const K23: React.FC = () => {
  const { k } = useShot();
  return (
    <>
      <Ring3D cam={{ pos: [0.2, 2.2, 5.0], target: [-0.2, 1.45, 0], fov: 44 }} cheer={1}>
        <Runner {...MAX} position={[-0.45, R, 0]} rotationY={0} armL={DOWN} armR={[-2.95, 0.05]} />
        <Belt at={[-0.45, R, 0]} />
        <Runner {...REF} position={[0.35, R, -0.1]} rotationY={-0.3} armL={[-2.9, -0.35]} armR={DOWN} />
        <Confetti at={[0, R + 3, 0]} k={Math.min(1, 0.3 + k * 1.2)} />
      </Ring3D>
      <Sticker text="WINNER 🏆" x={540} y={1430} rot={-4} size={100} bg={BLUE} fg="#fff" startFrame={4} />
      <Sticker text="RUS 1 – 2 VER" x={540} y={1550} rot={3} size={56} bg="#ffffff" fg="#111" startFrame={10} />
    </>
  );
};

/** Dizzy stars over someone lying down. */
const Stars: React.FC<{ at: V3; t: number }> = ({ at, t }) => (
  <group position={at}>
    {[0, 1, 2].map((i) => {
      const a = t * 4 + (i * Math.PI * 2) / 3;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.35, 0.1 + Math.sin(a * 2) * 0.05, Math.sin(a) * 0.35]} rotation={[0, a, 0]}>
          <octahedronGeometry args={[0.08, 0]} />
          <meshStandardMaterial color="#FFE14A" emissive="#FFE14A" emissiveIntensity={0.6} />
        </mesh>
      );
    })}
  </group>
);

/** George in the wreck of the judges' table. */
const Wreck: React.FC<{ s: number }> = ({ s }) => (
  <>
    <Runner {...GEORGE} sit position={[WRECK[0], 0.24 - 0.56 * 0.75, WRECK[2]]} rotationY={0.15} lean={-0.15} nod={0.2 + Math.sin(s * 3) * 0.12} armL={[-0.3, 0.5]} armR={[-0.3, 0.5]} />
    <Stars at={[WRECK[0], 1.45, WRECK[2]]} t={s} />
  </>
);

/** K24 "Without throwing a single punch." */
export const K24: React.FC = () => {
  const { s } = useShot();
  return (
    <>
      <Ring3D cam={{ pos: [-0.2, 1.8, -0.9], target: [-0.5, 0.75, -4.4], fov: 44 }} to={{ pos: [-0.25, 1.75, -1.3], target: [-0.5, 0.8, -4.4], fov: 42 }} noBack smash={1}>
        <Wreck s={s} />
      </Ring3D>
      <Sticker text="0 PUNCHES LANDED 🥊" x={540} y={1480} rot={4} size={78} bg="#ffffff" fg="#111" startFrame={33} />
    </>
  );
};

/** K25 "Clearly, neither of them can box…" Max shadow-boxes and spins himself round; George still in the table. */
export const K25: React.FC = () => {
  const { f, s } = useShot();
  const swing = Math.sin(f * 0.6);
  const spin = interpolate(f, [16, 34], [0, Math.PI * 2], cl);
  return (
    <>
      <Ring3D cam={{ pos: [1.2, 2.3, 2.6], target: [0, 0.8, -3.2], fov: 48 }} noBack smash={1} cheer={0.4}>
        <Wreck s={s} />
        <Runner {...MAX} position={[0.7, R, -2.0]} rotationY={0.3 + spin} armL={swing > 0 ? JAB : GUARD} armR={swing > 0 ? GUARD : JAB} lean={0.2} />
      </Ring3D>
      <Sticker text="RUS 0/10" x={300} y={1400} rot={-6} size={80} bg={TEAL} fg="#111" startFrame={36} />
      <Sticker text="VER 0/10" x={780} y={1500} rot={5} size={80} bg={BLUE} fg="#fff" startFrame={42} />
    </>
  );
};

/* ------------------------------------------------ transition ------------------------------------------------ */

/** K26 "so let's see who's actually better at racing. Head to head…" — the phone comes out (as in reels 2–6). */
export const K26: React.FC = () => <PhoneCatchUp />;

/** K27 "on GhostLap." */
export const K27: React.FC = () => <S24c />;

export const PART1_EP7: Record<string, React.FC> = {
  K01, K02, K03, K04, K05, K06, K07, K08, K09, K09a, K09b, K10, K11, K12, K13, K14, K15, K16, K17, K18, K19, K20,
  K21, K22, K23, K24, K25, K26, K27,
};
