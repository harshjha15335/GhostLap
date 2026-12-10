import React from "react";
import { interpolate } from "remotion";
import { Shot3D, useShot } from "../scenes/Shot3D";
import { CityStraight, Confetti, SmokePuffs } from "../world/Circuit";
import { StampCard } from "../overlay/Cards";
import { Sticker } from "../overlay/Overlays";
import { S24c } from "../scenes/ShotsPart1";
import { A37 as PhoneCatchUp } from "../ep2/ShotsEp2";
import { Runner, type RunnerProps } from "../ep3/Runner";
import { PhoneCallCard } from "../ep4/Cards4";
import { rand } from "../world/primitives";
import { Desk, H, Lectern, NameTag, PEOPLE, RoadCar, S, Scooter, Sign, ValetStand, civ, cl, type V3 } from "./Kit5";
import { CourtCard, ExamCard, JobBoardCard, LaptopCard, PizzaCard } from "./Cards5";

/**
 * Part 1 of the fifth reel (brainrot/ep5/plan.json, J01–J23): F1 drivers in off-season jobs.
 * Satire about well-known driver personas; no race, result or quote is claimed. Low-poly figures in
 * team colours with name tags, no likenesses.
 */

const FACE = Math.PI; // people face +z by default; π turns them to a camera on the -z side
const SEAT = (h: number) => h - 0.56 * S; // Runner y for sitting on a seat of height h

/* ------------------------------------------- job centre ------------------------------------------- */

const LINEUP: { p: RunnerProps; name: string; job: string; col: string }[] = [
  { p: PEOPLE.max, name: "MAX", job: "DELIVERY", col: "#4781D7" },
  { p: PEOPLE.alonso, name: "ALONSO", job: "INSTRUCTOR", col: "#229971" },
  { p: PEOPLE.leclerc, name: "LECLERC", job: "IT SUPPORT", col: "#ED1131" },
  { p: PEOPLE.russell, name: "RUSSELL", job: "LAWYER", col: "#00D7B6" },
  { p: PEOPLE.lance, name: "LANCE", job: "VALET", col: "#cedc00" },
];
const JobCentre: React.FC<{ children?: React.ReactNode; blur?: boolean; push?: boolean }> = ({ children, blur, push = true }) => (
  <Shot3D from={{ pos: [0.3, 1.7, 2.6], target: [0, 1.65, 10.4], fov: 44 }} to={push ? { pos: [0.15, 1.65, 3.2], target: [0, 1.65, 10.4], fov: 43 } : undefined} roll={3} blur={blur}>
    <CityStraight pitLane center={[0, 0, 10]} />
    <Sign at={[0, 2.95, 11.9]} text="JOB CENTRE" w={3.4} bg="#1f6fd6" fg="#ffffff" />
    {children}
  </Shot3D>
);
const lx = (i: number) => -1.2 + i * 0.6;

/** J01 "What if F1 drivers had to get real jobs in the off-season?" Queue at the job centre, race suits on. */
export const J01: React.FC = () => {
  const { f } = useShot();
  return (
    <JobCentre>
      {LINEUP.map((d, i) => (
        <React.Fragment key={d.name}>
          <Runner {...d.p} position={[lx(i), 0, 10.4 + (i % 2) * 0.25]} rotationY={FACE + (i - 2) * 0.12} nod={Math.sin(f * 0.1 + i) * 0.05} armL={[0.1, 0.1]} armR={[0.1, 0.1]} />
          <NameTag at={[lx(i), 0, 10.4]} text={d.name} color={d.col} w={0.46} k={interpolate(f, [20 + i * 6, 30 + i * 6], [0, 1], cl)} />
        </React.Fragment>
      ))}
    </JobCentre>
  );
};

/** J02 "Same skills. Normal jobs. What could go wrong?" */
export const J02: React.FC = () => (
  <>
    <JobCentre blur push={false} />
    <JobBoardCard first={12} every={11} />
  </>
);

/* ------------------------------------------- Max: delivery ------------------------------------------- */

const SPEED = 0.18;
const Rider: React.FC<{ x: number; z: number; f: number; lean?: number }> = ({ x, z, f, lean = 0 }) => (
  <>
    <Scooter position={[x, 0, z]} rotationY={H} spin={f * 0.8} lean={lean} />
    <Runner {...PEOPLE.max} position={[x - 0.15, SEAT(0.78), z]} rotationY={H} sit armL={[-1.25, 0.15]} armR={[-1.25, 0.15]} lean={0.25} />
  </>
);
const Street: React.FC<{ x: number; z?: number; children: React.ReactNode; blur?: boolean; wide?: boolean }> = ({ x, z = -2, children, blur, wide }) => (
  <Shot3D from={{ pos: [x - 3.2, 1.5, z - (wide ? 9 : 6)], target: [x + 0.8, 0.7, z], fov: 40 }} roll={-4} blur={blur}>
    <CityStraight />
    {children}
  </Shot3D>
);

/** J03 "Max Verstappen becomes a delivery rider." */
export const J03: React.FC = () => {
  const { f } = useShot();
  const x = f * SPEED;
  return (
    <Street x={x}>
      <Rider x={x} z={-2} f={f} />
      <NameTag at={[x, 0.4, -2]} text="MAX" sub="DELIVERY" color="#4781D7" w={0.5} k={interpolate(f, [10, 20], [0, 1], cl)} />
    </Street>
  );
};

/** J04 "A guy tries to overtake him at a roundabout…" A hatchback closes in on the outside. */
export const J04: React.FC = () => {
  const { f } = useShot();
  const x = 12 + f * SPEED;
  const cx = x - 6 + f * 0.1;
  return (
    <>
      <Street x={x} wide>
        <Rider x={x} z={-2} f={f} />
        <RoadCar position={[cx, 0, -4.4]} rotationY={H} color="#e0b04a" spin={f * 0.6} />
      </Street>
      <Sticker text="👀" x={800} y={1430} rot={8} size={120} bg="#ffffff" fg="#111" startFrame={30} font="caption" />
    </>
  );
};

/** J05 "Max just closes the door." The scooter swings across; the car stamps on the brakes. */
export const J05: React.FC = () => {
  const { f } = useShot();
  const x = 25 + f * SPEED;
  const swing = interpolate(f, [8, 20], [0, 1], { ...cl, easing: (t) => t * t * (3 - 2 * t) });
  const z = -2 - swing * 2.2;
  const cx = x - 1.6 - interpolate(f, [16, 40], [0, 2.4], cl);
  return (
    <>
      <Street x={x} wide>
        <Rider x={x} z={z} f={f} lean={-swing * 0.25 * (1 - interpolate(f, [20, 30], [0, 1], cl))} />
        <RoadCar position={[cx, 0, -4.4]} rotationY={H + interpolate(f, [16, 26], [0, 0.18], cl)} color="#e0b04a" tilt={[0, f > 16 && f < 30 ? -0.06 : 0]} />
      </Street>
      <Sticker text="🚪 DOOR CLOSED" x={540} y={1430} rot={-5} size={84} bg="#4781D7" fg="#fff" startFrame={28} />
    </>
  );
};

const BlurStreet: React.FC = () => (
  <Street x={0} blur>
    <Rider x={0} z={-2} f={0} />
  </Street>
);

/** J06 "Your pizza arrives in seven minutes." */
export const J06: React.FC = () => (
  <>
    <BlurStreet />
    <PizzaCard reach={42} />
  </>
);

/** J07 "Upside down." */
export const J07: React.FC = () => (
  <>
    <BlurStreet />
    <PizzaCard cont flip={4} />
  </>
);

/* ------------------------------------------- Alonso: instructor ------------------------------------------- */

/** J08 "Fernando Alonso becomes a driving instructor." Next to the learner car. */
export const J08: React.FC = () => {
  const { f } = useShot();
  return (
    <Shot3D from={{ pos: [7.4, 1.8, -10], target: [0.8, 1.1, -2.4], fov: 40 }} to={{ pos: [6.6, 1.7, -9], target: [0.8, 1.1, -2.4], fov: 38 }} roll={4}>
      <CityStraight />
      <RoadCar position={[0, 0, -2]} rotationY={H} color="#3a7bd5" lPlate />
      <Runner {...PEOPLE.alonso} position={[1.9, 0, -3.3]} rotationY={FACE - 0.6} armL={[-0.4, 0.1]} armR={[0.1, 0.1]} nod={0.1} />
      <NameTag at={[1.9, 0, -3.3]} text="ALONSO" sub="INSTRUCTOR" color="#229971" w={0.55} k={interpolate(f, [14, 24], [0, 1], cl)} />
    </Shot3D>
  );
};

/** J09 "His student fails the test…" The learner car lurches onto the kerb; Alonso grabs his head. */
export const J09: React.FC = () => {
  const { f } = useShot();
  const go = interpolate(f, [0, 22], [0, 1], cl);
  const x = go * 3.2;
  const z = -2 - go * go * 3.6;
  const bump = f > 18 ? Math.abs(Math.sin(f * 1.3)) * 0.06 : 0;
  return (
    <>
      <Shot3D from={{ pos: [8.5, 2.4, -12.5], target: [1.6, 0.9, -3.6], fov: 42 }} roll={4}>
        <CityStraight />
        <RoadCar position={[x, bump, z]} rotationY={H - go * 0.9} color="#3a7bd5" lPlate tilt={[f > 18 ? 0.12 : 0, f > 18 ? -0.08 : 0]} spin={x * 3} />
        <Runner {...PEOPLE.alonso} position={[1.9, 0, -3.3]} rotationY={FACE - 0.9} armL={[-2.7, 0.35]} armR={[-2.7, 0.35]} nod={-0.1} />
      </Shot3D>
      <Sticker text="❌" x={790} y={720} rot={8} size={130} bg="#ffffff" fg="#111" startFrame={26} font="caption" />
    </>
  );
};

/** J10 "and Fernando says it was the car." */
export const J10: React.FC = () => (
  <>
    <Shot3D from={{ pos: [5.2, 1.4, -6.5], target: [0.6, 0.9, -2], fov: 40 }} roll={4} blur>
      <CityStraight />
      <RoadCar position={[0, 0, -2]} rotationY={H} color="#3a7bd5" lPlate />
    </Shot3D>
    <ExamCard reason={30} />
  </>
);

/* ------------------------------------------- Leclerc: IT ------------------------------------------- */

const Office: React.FC<{ blur?: boolean; children?: React.ReactNode }> = ({ blur, children }) => (
  <Shot3D from={{ pos: [0.6, 1.9, 5.8], target: [0, 1.45, 10.6], fov: 42 }} to={{ pos: [0.4, 1.85, 6.5], target: [0, 1.45, 10.6], fov: 40 }} roll={-3} blur={blur}>
    <CityStraight pitLane center={[0, 0, 10]} />
    <Sign at={[0, 2.95, 11.9]} text="IT HELPDESK" w={2.4} bg="#ED1131" fg="#ffffff" />
    <Desk at={[0, 0, 10.4]} rotY={Math.PI} screen="#ED1131" />
    {children}
  </Shot3D>
);

/** J11 "Charles Leclerc works in IT support." */
export const J11: React.FC = () => {
  const { f } = useShot();
  return (
    <Office>
      <Runner {...PEOPLE.leclerc} position={[0, SEAT(0.52), 11.0]} rotationY={FACE} sit armL={[-1.2, 0.2]} armR={[-1.2, 0.2]} nod={0.15} />
      <NameTag at={[0, SEAT(0.52), 11.0]} text="LECLERC" sub="IT SUPPORT" color="#ED1131" w={0.55} k={interpolate(f, [12, 22], [0, 1], cl)} />
    </Office>
  );
};

/** J12 "He gets your laptop running perfectly…" */
export const J12: React.FC = () => (
  <>
    <Office blur />
    <LaptopCard reach={40} />
  </>
);

/** J13 "then it crashes before the end. Every. Time." */
export const J13: React.FC = () => (
  <>
    <Office blur />
    <LaptopCard cont crash={8} />
    <Sticker text="EVERY. TIME. 💀" x={540} y={1430} rot={-4} size={84} bg="#ED1131" fg="#fff" startFrame={50} />
  </>
);

/* ------------------------------------------- Russell: lawyer ------------------------------------------- */

const Court: React.FC<{ point: number; blur?: boolean; children?: React.ReactNode }> = ({ point, blur, children }) => (
  <Shot3D from={{ pos: [-0.8, 1.8, 5.2], target: [0, 1.7, 10.6], fov: 42 }} to={{ pos: [-0.5, 1.75, 5.9], target: [0, 1.7, 10.6], fov: 40 }} roll={3} blur={blur}>
    <CityStraight pitLane center={[0, 0, 10]} />
    <Sign at={[0, 2.85, 11.9]} text="COURT ⚖" w={3} bg="#5e3b20" fg="#f6f1e4" />
    <Lectern at={[0, 0, 10.2]} />
    <Runner {...PEOPLE.russell} position={[0, 0, 10.75]} rotationY={FACE} armR={[-1.5 * point, -0.1]} armL={[0.1, 0.1]} nod={-0.05} />
    {children}
  </Shot3D>
);

/** J14 "George Russell becomes a lawyer." */
export const J14: React.FC = () => {
  const { f } = useShot();
  return (
    <Court point={interpolate(f, [24, 34], [0, 1], cl)}>
      <NameTag at={[0, 0, 10.75]} text="RUSSELL" sub="LAWYER" color="#00D7B6" w={0.55} k={interpolate(f, [12, 22], [0, 1], cl)} />
    </Court>
  );
};

/** J15 "Every case, same argument:" */
export const J15: React.FC = () => (
  <>
    <Court point={0} blur />
    <CourtCard every={8} />
  </>
);

/** J16 "he should give the position back." */
export const J16: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Court point={1 + Math.sin(f * 0.5) * 0.08} />
      <Sticker text="GIVE IT BACK ☝️" x={540} y={1430} rot={-5} size={92} bg="#00D7B6" fg="#111" startFrame={27} />
    </>
  );
};

/* ------------------------------------------- Lance: valet ------------------------------------------- */

const LOT: { at: V3; col: string }[] = [
  { at: [-4.5, 0, 3.5], col: "#e0b04a" },
  { at: [-0.5, 0, 3.5], col: "#3a7bd5" },
  { at: [3.5, 0, 3.5], col: "#d94a4a" },
  { at: [7.5, 0, 3.5], col: "#8c5bd6" },
];
const Valet: React.FC<{ keys: number; blur?: boolean; children?: React.ReactNode }> = ({ keys, blur, children }) => (
  <Shot3D from={{ pos: [0.8, 1.9, -9.4], target: [0, 1.75, -1.4], fov: 42 }} to={{ pos: [0.5, 1.85, -8.6], target: [0, 1.75, -1.4], fov: 41 }} roll={-3} blur={blur}>
    <CityStraight />
    <Sign at={[0, 3.05, -0.9]} text="VALET 🔑" w={2.4} bg="#1f2a44" fg="#ffffff" />
    <ValetStand at={[0, 0, -2]} keys={keys} />
    <Runner {...PEOPLE.lance} position={[0, 0, -1.55]} rotationY={FACE} armL={[0.1, 0.1]} armR={[-0.9, 0.1]} />
    {LOT.map((c, i) => (
      <RoadCar key={i} position={c.at} rotationY={H} color={c.col} />
    ))}
    {children}
  </Shot3D>
);

/** J17 "And Lance Stroll? Car park valet." */
export const J17: React.FC = () => {
  const { f } = useShot();
  return (
    <Valet keys={0}>
      <NameTag at={[0, 0, -1.55]} text="LANCE" sub="VALET" color="#cedc00" w={0.5} dy={0.45} k={interpolate(f, [12, 22], [0, 1], cl)} />
    </Valet>
  );
};

/** J18 "Forty customers hand him their keys…" Keys fill the board as customers walk past. */
export const J18: React.FC = () => {
  const { f } = useShot();
  const keys = Math.round(interpolate(f, [4, 44], [0, 40], cl));
  return (
    <>
      <Valet keys={keys}>
        <Runner {...civ(2)} position={[-1.1, 0, -2.5]} rotationY={FACE + 1.1} armR={[-1.3 - Math.sin(f * 0.5) * 0.2, 0.1]} armL={[0.1, 0.1]} />
        <Runner {...civ(5)} position={[1.15, 0, -2.6]} rotationY={FACE - 1.1} armL={[-1.3 - Math.cos(f * 0.5) * 0.2, 0.1]} armR={[0.1, 0.1]} />
      </Valet>
      <Sticker text="🔑 × 40" x={760} y={1430} rot={6} size={96} bg="#ffffff" fg="#111" startFrame={36} />
    </>
  );
};

/** J19 "forty cars. All crashed." The car park from above. */
const WRECK_COLS = ["#e0b04a", "#3a7bd5", "#d94a4a", "#8c5bd6", "#3fae6a", "#e86a4a", "#c9ccd1", "#2f8f8f"];
export const J19: React.FC = () => {
  const { s, f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [3, 12, -10], target: [0, 0, 1.5], fov: 46 }} to={{ pos: [2.4, 10.5, -8.6], target: [0, 0, 1.5], fov: 44 }} roll={-6}>
        <CityStraight />
        {Array.from({ length: 20 }).map((_, i) => {
          const gx = (i % 5) * 4 - 8 + (rand(i + 1) - 0.5) * 1.4;
          const gz = Math.floor(i / 5) * 3.4 - 4.2 + (rand(i + 5) - 0.5) * 1.2;
          const stacked = i % 7 === 3;
          return (
            <RoadCar key={i} position={[gx, stacked ? 1.0 : 0, gz]} rotationY={H + (rand(i + 9) - 0.5) * 2.4} color={WRECK_COLS[i % 8]} tilt={[(rand(i + 13) - 0.5) * 0.5, (rand(i + 17) - 0.5) * (stacked ? 1.2 : 0.4)]} />
          );
        })}
        <SmokePuffs at={[-4, 0.8, -0.8]} t={s} drift={[0.2, 0.3]} />
        <SmokePuffs at={[4, 0.8, 2.6]} t={s + 0.4} drift={[0.2, 0.3]} />
        <SmokePuffs at={[0, 0.8, 5.6]} t={s + 0.8} drift={[0.2, 0.3]} />
      </Shot3D>
      <Sticker text="40/40 💥" x={540} y={1430} rot={-5} size={110} bg="#d6262f" fg="#fff" startFrame={30} />
      {f >= 30 && <Sticker text="🚗💥🚗" x={300} y={720} rot={-8} size={90} bg="#ffffff" fg="#111" startFrame={40} font="caption" />}
    </>
  );
};

/** J20 "So Dad bought the car park." The call, then SOLD. */
export const J20: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [3, 12, -10], target: [0, 0, 1.5], fov: 46 }} roll={-6} blur>
        <CityStraight />
        {Array.from({ length: 10 }).map((_, i) => (
          <RoadCar key={i} position={[(i % 5) * 4 - 8, 0, Math.floor(i / 5) * 3.4 - 2]} rotationY={H + (rand(i + 9) - 0.5) * 2} color={WRECK_COLS[i % 8]} />
        ))}
      </Shot3D>
      {f < 22 ? <PhoneCallCard /> : <StampCard lines={["SOLD"]} start={0} />}
      {f >= 22 && <Sticker text="NEW OWNER: DAD 👨‍💼" x={540} y={1430} rot={4} size={72} bg="#229971" fg="#fff" startFrame={28} />}
    </>
  );
};

/* ------------------------------------------- transition ------------------------------------------- */

/** J21 "Everyone found a job." The line-up again, hired. */
export const J21: React.FC = () => {
  const { f, k } = useShot();
  return (
    <JobCentre>
      {LINEUP.map((d, i) => {
        const up = Math.sin(f * 0.4 + i) * 0.25;
        return (
          <React.Fragment key={d.name}>
            <Runner {...d.p} position={[lx(i), 0, 10.4 + (i % 2) * 0.25]} rotationY={FACE + (i - 2) * 0.12} armL={[-2.6 + up, 0.3]} armR={[-2.6 - up, 0.3]} />
            <NameTag at={[lx(i), 0, 10.4]} text={d.name} sub={d.job} color={d.col} w={0.46} />
          </React.Fragment>
        );
      })}
      <Confetti at={[0, 3.2, 10.4]} k={Math.min(1, k * 1.4)} />
    </JobCentre>
  );
};

/** J22 "And you? You analyse" — the phone comes out (same shot as reels 2–4). */
export const J22: React.FC = () => <PhoneCatchUp />;

/** J23 "F1 races like everyone else does… on GhostLap." */
export const J23: React.FC = () => <S24c />;

export const PART1_EP5: Record<string, React.FC> = {
  J01, J02, J03, J04, J05, J06, J07, J08, J09, J10, J11, J12, J13, J14, J15, J16, J17, J18, J19, J20, J21, J22, J23,
};
