import React from "react";
import { interpolate } from "remotion";
import { Shot3D, useShot } from "../scenes/Shot3D";
import { LowPolyCar } from "../car/LowPolyCar";
import { CityStraight, Confetti } from "../world/Circuit";
import { TimingTowerCard } from "../overlay/Cards";
import { Sticker } from "../overlay/Overlays";
import { S24c } from "../scenes/ShotsPart1";
import { A37 as PhoneCatchUp } from "../ep2/ShotsEp2";
import { Runner, type RunnerProps } from "../ep3/Runner";
import { PODIUM, Podium } from "../ep3/Sets3";
import { SpeedLines } from "../ep4/Cards4";
import { Box } from "../world/primitives";
import { PINK } from "../theme";
import { DuctTape, H, LooseTyre, Monitor, NameTag, PEOPLE, S, Sign, VendingMachine, civ, cl, type V3 } from "../ep5/Kit5";
import { BoardCard, BossCard, StepCard, StopwatchCard } from "./Cards6";

/**
 * Part 1 of the sixth reel (brainrot/ep6/plan.json, T01–T30): you run a made-up F1 team for one weekend.
 * Satire; the rival cars are anonymous team colours, no driver names or results.
 */

const FACE = Math.PI; // people face +z by default; π turns them to a camera on the -z side
const PIT_Z = 12;
const YOU = PEOPLE.you;
const D1: RunnerProps = { legs: "skin", scale: S, top: PINK, trousers: PINK, cap: "#ffffff", hair: "#2a1a10", skin: "#e8b48f" };
const D2: RunnerProps = { legs: "skin", scale: S, top: "#f2c230", trousers: "#f2c230", cap: "#d6262f", hair: "#6b4423", skin: "#c98b62" };
const OURS = (n: number) => ({ color: PINK, number: n, helmet: "#ffffff", helmetStripe: PINK });
const RIVALS = ["#ED1131", "#4781D7", "#F47600", "#00D7B6", "#229971"];
const rival = (i: number) => ({ color: RIVALS[i % 5], number: 10 + i, helmet: "#ffffff", helmetStripe: RIVALS[i % 5] });
const CREW = [0, 1, 2, 3, 4].map((i) => civ(i + 1));

/** The garage set (pit lane, your sign), camera on the -z side looking at the garages. */
const Garage: React.FC<{ blur?: boolean; children?: React.ReactNode; cam?: { pos: V3; target: V3; fov?: number }; to?: { pos: V3; target: V3; fov?: number } }> = ({ blur, children, cam, to }) => (
  <Shot3D from={cam ?? { pos: [0.3, 1.7, 3.6], target: [0, 1.55, 11], fov: 44 }} to={to ?? (cam ? undefined : { pos: [0.15, 1.65, 4.3], target: [0, 1.55, 11], fov: 42 })} roll={3} blur={blur}>
    <CityStraight pitLane center={[0, 0, 10]} />
    {children}
  </Shot3D>
);

/* ------------------------------------------------ intro ------------------------------------------------ */

/** T01 "What if you became an F1 team principal for one race weekend?" */
export const T01: React.FC = () => {
  const { f } = useShot();
  return (
    <Garage>
      <Monitor at={[-1.2, 0, 11.2]} />
      <Monitor at={[1.2, 0, 11.2]} color="#7CF29A" />
      <Runner {...YOU} position={[0, 0, 10.4]} rotationY={FACE} armL={[0.1, 0.25]} armR={[0.1, 0.25]} />
      <NameTag at={[0, 0, 10.4]} text="YOU" sub="TEAM PRINCIPAL" color={PINK} w={0.55} k={interpolate(f, [40, 50], [0, 1], cl)} />
    </Garage>
  );
};

/** T02 "No experience. No budget. Full control." */
export const T02: React.FC = () => (
  <>
    <Garage blur>
      <Runner {...YOU} position={[0, 0, 10.4]} rotationY={FACE} />
    </Garage>
    <BossCard at={[8, 45, 64]} />
  </>
);

/* ------------------------------------------------ drivers ------------------------------------------------ */

/** T03 "Step one: drivers." */
export const T03: React.FC = () => (
  <>
    <Garage blur />
    <StepCard n={1} text="DRIVERS" emoji="🧑‍🚀" />
  </>
);

/** T04 "You can't afford anyone…" Empty garage, empty pockets. */
export const T04: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Garage>
        <Runner {...YOU} position={[0, 0, 10.4]} rotationY={FACE} armL={[-0.4, 0.9]} armR={[-0.4, 0.9]} nod={0.1 + Math.sin(f * 0.2) * 0.05} />
      </Garage>
      <Sticker text="💸 $0.00" x={540} y={1430} rot={-5} size={100} bg="#ffffff" fg="#111" startFrame={14} />
    </>
  );
};

const TINY: RunnerProps[] = [D1, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ ...civ(i), top: RIVALS[i % 5], trousers: RIVALS[i % 5] }))];
const Vending: React.FC<{ drop: number; near?: boolean; children?: React.ReactNode }> = ({ drop, near, children }) => (
  <Garage
    cam={near ? { pos: [-0.3, 1.3, 5.4], target: [-0.1, 0.95, 10.6], fov: 40 } : { pos: [0.5, 1.8, 4.0], target: [0.5, 1.45, 10.8], fov: 42 }}
    to={near ? { pos: [-0.25, 1.25, 5.9], target: [-0.1, 0.9, 10.6], fov: 38 } : { pos: [0.45, 1.75, 4.6], target: [0.5, 1.45, 10.8], fov: 41 }}
  >
    <VendingMachine at={[0, 0, 10.8]} drop={drop} tiny={TINY} />
    {children}
  </Garage>
);

/** T05 "so you sign them from a vending machine." */
export const T05: React.FC = () => (
  <Vending drop={0}>
    <Runner {...YOU} position={[1.35, 0, 10.2]} rotationY={FACE + 0.7} armL={[-1.2, 0.1]} armR={[0.1, 0.1]} />
  </Vending>
);

/** T06 "Driver one costs two dollars." Coin in, the pink one drops. */
export const T06: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Vending near drop={interpolate(f, [14, 26], [0, 1], { ...cl, easing: (t) => t * t })} />
      <Sticker text="$2 🪙" x={300} y={1430} rot={-6} size={110} bg="#FFE14A" fg="#111" startFrame={33} />
    </>
  );
};

/** T07 "Driver two came free with a packet of crisps." Out of the packet, full size. */
export const T07: React.FC = () => {
  const { f } = useShot();
  const rise = interpolate(f, [16, 34], [-1.7, 0], { ...cl, easing: (t) => 1 - (1 - t) * (1 - t) });
  return (
    <>
      <Garage cam={{ pos: [0.2, 1.9, 3.6], target: [0, 1.75, 10.6], fov: 42 }}>
        <Runner {...D1} position={[-1.1, 0, 10.4]} rotationY={FACE + 0.3} armL={[0.1, 0.1]} armR={[-2.4, 0.3]} />
        <NameTag at={[-1.1, 0, 10.4]} text="DRIVER 1" sub="$2" color={PINK} w={0.5} />
        <group position={[0.8, 0, 10.6]}>
          <Box size={[1.2, 1.5, 0.45]} at={[0, 0.75, 0]} color="#f2c230" />
          <Box size={[1.26, 0.16, 0.5]} at={[0, 1.5, 0]} color="#d6262f" />
          <Sign at={[0, 0.8, -0.24]} text="CRISPS 🥔" w={1.0} bg="#f2c230" fg="#d6262f" />
        </group>
        <Runner {...D2} position={[0.8, rise + 0.9, 10.75]} rotationY={FACE} armL={[-2.6, 0.3]} armR={[-2.6, 0.3]} />
        {f >= 40 && <NameTag at={[0.8, 0.9, 10.75]} text="DRIVER 2" sub="FREE" color="#f2c230" w={0.5} k={interpolate(f, [40, 50], [0, 1], cl)} />}
      </Garage>
      <Sticker text="FREE 🥔" x={760} y={1430} rot={6} size={100} bg="#f2c230" fg="#111" startFrame={25} />
    </>
  );
};

/* ------------------------------------------------ upgrades ------------------------------------------------ */

/** T08 "Step two: upgrades." */
export const T08: React.FC = () => (
  <>
    <Garage blur />
    <StepCard n={2} text="UPGRADES" emoji="🔧" />
  </>
);

/** T09 "The other teams bring new floors and wings." Shiny rival cars down the pit lane. */
export const T09: React.FC = () => {
  const { f } = useShot();
  const tags = ["NEW FLOOR ✨", "NEW WING ✨", "NEW EVERYTHING ✨"];
  return (
    <Shot3D from={{ pos: [-10, 3.2, 6.0], target: [2.5, 0.8, PIT_Z], fov: 42 }} to={{ pos: [-9, 3.0, 6.6], target: [2.5, 0.8, PIT_Z], fov: 40 }} roll={-4}>
      <CityStraight pitLane center={[0, 0, 10]} />
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <LowPolyCar {...rival(i)} position={[-3.5 + i * 5.5, 0, PIT_Z]} rotationY={H} />
          <NameTag at={[-3.5 + i * 5.5, -0.6, PIT_Z]} text={tags[i]} color={RIVALS[i]} w={1.1} k={interpolate(f, [10 + i * 12, 20 + i * 12], [0, 1], cl)} />
        </React.Fragment>
      ))}
    </Shot3D>
  );
};

/** Your car in the garage box with tape going on. */
const TapeCar: React.FC<{ k: number; n?: number; near?: boolean }> = ({ k, n = 9, near }) => (
  <Shot3D
    from={near ? { pos: [-2.4, 1.9, 7.6], target: [0, 0.6, PIT_Z], fov: 40 } : { pos: [-4.2, 2.3, 5.8], target: [0, 0.6, PIT_Z], fov: 42 }}
    to={near ? { pos: [-2.0, 1.8, 8.2], target: [0, 0.6, PIT_Z], fov: 38 } : { pos: [-3.6, 2.2, 6.6], target: [0, 0.6, PIT_Z], fov: 40 }}
    roll={4}
  >
    <CityStraight pitLane center={[0, 0, 10]} />
    <LowPolyCar {...OURS(99)} position={[0, 0, PIT_Z]} rotationY={H} />
    <DuctTape at={[0, 0, PIT_Z]} n={n} k={k} />
    <Runner {...YOU} position={[1.2, 0, PIT_Z - 1.5]} rotationY={-0.6} armL={[-1.4, 0.1]} armR={[-1.4, -0.1]} />
  </Shot3D>
);

/** T10 "You bring duct tape." */
export const T10: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <TapeCar k={interpolate(f, [8, 34], [0, 0.5], cl)} />
      <Sticker text="🩹 UPGRADE PACKAGE" x={540} y={1430} rot={-4} size={72} bg="#c3c7cc" fg="#111" startFrame={14} />
    </>
  );
};

/** T11 "A lot of duct tape." */
export const T11: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <TapeCar near n={16} k={interpolate(f, [0, 30], [0.3, 1], cl)} />
      <Sticker text="× 40 ROLLS" x={760} y={760} rot={8} size={96} bg="#ffffff" fg="#111" startFrame={22} />
    </>
  );
};

/* ------------------------------------------------ pit crew ------------------------------------------------ */

/** T12 "Step three: the pit crew." */
export const T12: React.FC = () => (
  <>
    <Garage blur />
    <StepCard n={3} text="PIT CREW" emoji="🛞" />
  </>
);

/** T13 "Your mates from school." Hoodies, backpacks, vibes. */
export const T13: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Garage>
        {CREW.map((p, i) => (
          <Runner key={i} {...p} position={[-1.2 + i * 0.6, 0, 10.4 + (i % 2) * 0.3]} rotationY={FACE + (i - 2) * 0.15} armL={i === 2 ? [-2.6 + Math.sin(f * 0.5) * 0.3, 0.3] : [0.1, 0.1]} armR={[0.1, 0.1]} nod={(i % 3) * 0.08} />
        ))}
      </Garage>
      <Sticker text="🎒 SCHOOL MATES" x={540} y={1430} rot={-5} size={84} bg="#ffffff" fg="#111" startFrame={12} />
    </>
  );
};

/** Pit box: your car with the crew round it; `out` 0..1 drives it away and leaves a wheel. */
const PitBox: React.FC<{ out: number; f: number }> = ({ out, f }) => {
  const x = out * out * 9;
  return (
    <Shot3D from={{ pos: [-5.5, 2.6, 6.4], target: [0.5, 0.5, PIT_Z], fov: 42 }} roll={-4}>
      <CityStraight pitLane center={[0, 0, 10]} />
      <LowPolyCar {...OURS(99)} position={[x, 0, PIT_Z]} rotationY={H} spin={x * 2.5} />
      <DuctTape at={[x, 0, PIT_Z]} n={14} />
      {out > 0 && <LooseTyre at={[-1.0, 0, PIT_Z - 1.3]} stand />}
      {CREW.slice(0, 4).map((p, i) => (
        <Runner key={i} {...p} position={[i < 2 ? 1.6 : -1.4, 0, PIT_Z + (i % 2 ? 1.35 : -1.35)]} rotationY={i % 2 ? FACE : 0} crouch={out > 0 ? 0 : 0.7} armL={[-1.2 + Math.sin(f * 0.8 + i) * 0.4, 0.1]} armR={[-1.2, 0.1]} />
      ))}
    </Shot3D>
  );
};

/** T14 "Fastest stop of the weekend:" */
export const T14: React.FC = () => {
  const { f } = useShot();
  return <PitBox out={0} f={f} />;
};

/** T15 "forty-seven seconds." */
export const T15: React.FC = () => (
  <>
    <Shot3D from={{ pos: [-5.5, 2.6, 6.4], target: [0.5, 0.5, PIT_Z], fov: 42 }} roll={-4} blur>
      <CityStraight pitLane center={[0, 0, 10]} />
      <LowPolyCar {...OURS(99)} position={[0, 0, PIT_Z]} rotationY={H} />
    </Shot3D>
    <StopwatchCard reach={18} />
  </>
);

/** T16 "One wheel is still in the garage." */
export const T16: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <PitBox out={interpolate(f, [2, 30], [0, 1], cl)} f={f} />
      <Sticker text="🛞 FORGOT ONE" x={540} y={1430} rot={-5} size={84} bg="#ffffff" fg="#111" startFrame={28} />
    </>
  );
};

/* ------------------------------------------------ qualifying ------------------------------------------------ */

/** T17 "Qualifying. Both cars make it out of the garage." */
export const T17: React.FC = () => {
  const { f } = useShot();
  const x1 = interpolate(f, [26, 80], [0, 9], cl);
  const x2 = interpolate(f, [44, 80], [-7, 1.5], cl);
  return (
    <>
      <Shot3D from={{ pos: [-6.5, 2.6, 5.4], target: [1, 0.5, PIT_Z], fov: 44 }} roll={-4}>
        <CityStraight pitLane center={[0, 0, 10]} />
        <LowPolyCar {...OURS(99)} position={[x1, 0, PIT_Z]} rotationY={H} spin={x1 * 2.5} />
        <DuctTape at={[x1, 0, PIT_Z]} n={14} />
        <LowPolyCar {...OURS(98)} position={[x2, 0, PIT_Z]} rotationY={H} spin={x2 * 2.5} />
        <DuctTape at={[x2, 0, PIT_Z]} n={12} />
      </Shot3D>
      <Sticker text="✅" x={300} y={760} rot={-8} size={110} bg="#ffffff" fg="#111" startFrame={40} font="caption" />
      <Sticker text="✅" x={780} y={760} rot={8} size={110} bg="#ffffff" fg="#111" startFrame={66} font="caption" />
    </>
  );
};

/** T18 "Team record." */
export const T18: React.FC = () => {
  const { f, k } = useShot();
  const up = Math.sin(f * 0.5) * 0.25;
  return (
    <>
      <Garage>
        <Runner {...YOU} position={[0, 0, 10.4]} rotationY={FACE} armL={[-2.7 + up, 0.3]} armR={[-2.7 - up, 0.3]} />
        {CREW.slice(0, 4).map((p, i) => (
          <Runner key={i} {...p} position={[[-1.3, -0.7, 0.7, 1.3][i], 0, 10.8]} rotationY={FACE} armL={[-2.5 - up, 0.3]} armR={[-2.5 + up, 0.3]} />
        ))}
        <Confetti at={[0, 3.2, 10.4]} k={Math.min(1, k * 1.6)} />
      </Garage>
      <Sticker text="NEW TEAM RECORD 🎉" x={540} y={1430} rot={-4} size={78} bg={PINK} fg="#fff" startFrame={8} />
    </>
  );
};

/* ------------------------------------------------ race ------------------------------------------------ */

/** On track: your taped car with rivals. `pit` 0..1 peels the rivals off towards the pit lane. */
const Race: React.FC<{ f: number; pit?: number; rivalsAhead?: boolean; blur?: boolean }> = ({ f, pit = 0, rivalsAhead = true, blur }) => {
  const x = f * 0.5;
  return (
    <Shot3D from={{ pos: [x - 7, 2.4, -9], target: [x + 2.5, 0.6, 0.5], fov: 42 }} roll={-5} blur={blur}>
      <CityStraight pitLane center={[0, 0, 10]} />
      <LowPolyCar {...OURS(99)} position={[x, 0, -1]} rotationY={H} spin={f * 0.8} />
      <DuctTape at={[x, 0, -1]} n={14} />
      {rivalsAhead &&
        [0, 1, 2].map((i) => {
          const rx = x + 5 + i * 5;
          const rz = 1.2 - (i % 2) * 2.6 + pit * (6 + i * 2);
          return <LowPolyCar key={i} {...rival(i)} position={[rx, 0, rz]} rotationY={H - pit * 0.35} spin={f * 0.8} />;
        })}
    </Shot3D>
  );
};

/** T19 "Race day. Everyone is two-stopping." */
export const T19: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Race f={f} />
      <Sticker text="EVERYONE: 2 STOPS" x={540} y={1430} rot={-4} size={78} bg="#ffffff" fg="#111" startFrame={28} />
    </>
  );
};

/** T20 "Your engineers beg you to pit." */
export const T20: React.FC = () => {
  const { f } = useShot();
  const beg = Math.sin(f * 0.6) * 0.3;
  return (
    <>
      <Garage>
        <Runner {...YOU} position={[0, 0, 10.4]} rotationY={FACE} armL={[0.1, 0.1]} armR={[0.1, 0.1]} />
        <Runner {...civ(6, { top: PINK })} position={[-1.0, 0, 10.2]} rotationY={FACE + 0.8} lean={0.3} armL={[-1.6 + beg, -0.2]} armR={[-1.6 - beg, 0.2]} />
        <Runner {...civ(7, { top: PINK })} position={[1.0, 0, 10.2]} rotationY={FACE - 0.8} lean={0.3} armL={[-1.6 - beg, -0.2]} armR={[-1.6 + beg, 0.2]} />
      </Garage>
      <Sticker text="BOX?? 🙏" x={300} y={760} rot={-8} size={96} bg="#ffffff" fg="#111" startFrame={10} />
      <Sticker text="PLEASE 🙏" x={780} y={820} rot={8} size={80} bg="#ffffff" fg="#111" startFrame={24} />
    </>
  );
};

/** T21 "But you look at the data…" Over your shoulder at the monitors. */
export const T21: React.FC = () => (
  <>
    <Garage cam={{ pos: [1.0, 2.3, 6.2], target: [0, 1.4, 11.2], fov: 40 }} to={{ pos: [0.8, 2.2, 6.8], target: [0, 1.45, 11.2], fov: 38 }}>
      <Monitor at={[-0.75, 0, 11.2]} />
      <Monitor at={[0.75, 0, 11.2]} color="#7CF29A" />
      <Runner {...YOU} position={[0.1, 0, 10.0]} rotationY={0} nod={-0.1} armL={[0.1, 0.1]} armR={[-1.0, -0.2]} />
    </Garage>
    <Sticker text="📊 🧠" x={760} y={1430} rot={6} size={100} bg="#ffffff" fg="#111" startFrame={14} font="caption" />
  </>
);

/** T22 "and call a one-stop." */
export const T22: React.FC = () => (
  <>
    <Garage blur />
    <BoardCard strike={4} write={13} />
  </>
);

/** T23 "Lap after lap, the tyres hold." */
export const T23: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Race f={f + 20} rivalsAhead={false} />
      <SpeedLines k={0.6} />
      <Sticker text="🛞 STILL ALIVE" x={540} y={1430} rot={-4} size={88} bg="#7CF29A" fg="#111" startFrame={36} />
    </>
  );
};

/** T24 "The others pit…" */
export const T24: React.FC = () => {
  const { f } = useShot();
  return <Race f={f + 60} pit={interpolate(f, [2, 30], [0, 1], cl)} />;
};

/** T25 "and your duct-tape car is leading." */
export const T25: React.FC = () => (
  <>
    <Race f={90} rivalsAhead={false} blur />
    <TimingTowerCard
      title="RACE · LEADER"
      rows={[
        { pos: "1", code: "YOU", color: PINK, gap: "LEADER", highlight: true },
        { pos: "2", code: "CRS", color: "#f2c230", gap: "+4.210" },
        { pos: "3", code: "???", color: RIVALS[0], gap: "PIT" },
        { pos: "4", code: "???", color: RIVALS[1], gap: "PIT" },
        { pos: "5", code: "???", color: RIVALS[2], gap: "PIT" },
      ]}
      flipAt={18}
    />
  </>
);

/* ------------------------------------------------ podium ------------------------------------------------ */

const PodiumShot: React.FC<{ two: boolean }> = ({ two }) => {
  const { f, k } = useShot();
  const wave = Math.sin(f * 0.3) * 0.25;
  return (
    <Shot3D from={{ pos: [0.2, 2.6, 9.4], target: [0, 1.9, 0], fov: 48 }} to={{ pos: [0.15, 2.5, 8.8], target: [0, 1.9, 0], fov: 47 }} roll={-4}>
      <Podium />
      <Runner {...D1} position={PODIUM.p1} armL={[-2.7 + wave, 0.3]} armR={[-2.7 - wave, 0.3]} />
      <Runner {...D2} position={PODIUM.p2} rotationY={0.25} armL={two ? [-2.6 - wave, 0.3] : [0.1, 0.1]} armR={[0.1, 0.1]} />
      <Runner {...civ(3, { top: RIVALS[1], trousers: RIVALS[1] })} position={PODIUM.p3} rotationY={-0.25} nod={0.25} />
      <Confetti at={[0, 4, 0]} k={Math.min(1, k * 1.5)} />
    </Shot3D>
  );
};

/** T26 "Your vending-machine driver wins." */
export const T26: React.FC = () => (
  <>
    <PodiumShot two={false} />
    <Sticker text="$2 DRIVER 🏆" x={540} y={1430} rot={-4} size={88} bg={PINK} fg="#fff" startFrame={30} />
  </>
);

/** T27 "The crisps driver is P2." */
export const T27: React.FC = () => (
  <>
    <PodiumShot two />
    <Sticker text="FREE DRIVER 🥔 P2" x={540} y={1430} rot={4} size={80} bg="#f2c230" fg="#111" startFrame={28} />
  </>
);

/** T28 "The other team bosses want to know how." */
export const T28: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Garage>
        {[0, 1, 2].map((i) => (
          <Runner key={i} {...civ(i + 4, { top: RIVALS[i], trousers: "#22252b", cap: RIVALS[i] })} position={[-1.0 + i, 0, 10.4]} rotationY={FACE + (i - 1) * 0.3} nod={0.15 + Math.sin(f * 0.3 + i) * 0.08} armL={[-2.2, 0.6]} armR={[0.1, 0.1]} />
        ))}
      </Garage>
      <Sticker text="?!" x={260} y={760} rot={-10} size={130} bg="#ffffff" fg="#111" startFrame={20} />
      <Sticker text="🤔 HOW" x={800} y={820} rot={8} size={96} bg="#ffffff" fg="#111" startFrame={36} />
    </>
  );
};

/* ------------------------------------------------ transition ------------------------------------------------ */

/** T29 "Simple. You tested the strategy first…" — the phone comes out (same shot as reels 2–5). */
export const T29: React.FC = () => <PhoneCatchUp />;

/** T30 "on GhostLap." */
export const T30: React.FC = () => <S24c />;

export const PART1_EP6: Record<string, React.FC> = {
  T01, T02, T03, T04, T05, T06, T07, T08, T09, T10, T11, T12, T13, T14, T15, T16, T17, T18, T19, T20,
  T21, T22, T23, T24, T25, T26, T27, T28, T29, T30,
};
