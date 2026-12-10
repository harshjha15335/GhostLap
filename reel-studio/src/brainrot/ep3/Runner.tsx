import React, { useMemo } from "react";
import { flatMat, rand } from "../world/primitives";

/**
 * "YOU" for the third reel: the same fan (green hoodie, messy dark-brown hair, dot eyes), standing up,
 * with legs that can be normal, bare bone (x-ray beat) or a titanium frame, plus the bolt-on V6 engine
 * and hybrid battery. Also used, with plain legs and a race-suit colour, for the drivers on the podium.
 * Faces forward along +z. Legs and arms are hinged so the shots can run, crouch, sit and celebrate.
 */

export type LegMode = "skin" | "bone" | "ti";
/** Arm pose: [pitch, roll]; pitch < 0 swings the arm forward/up, roll > 0 swings it outwards. */
export type Arm = [number, number];

export interface RunnerProps {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  legs?: LegMode;
  /** run cycle phase (radians) and stride 0..1 */
  phase?: number;
  stride?: number;
  /** 0..1 knees bent, hips dropped (launch crouch) */
  crouch?: number;
  /** seated (thighs forward), e.g. on a tyre stack */
  sit?: boolean;
  armL?: Arm;
  armR?: Arm;
  /** forward lean of the torso (radians) */
  lean?: number;
  /** head nod (radians, + = chin down) */
  nod?: number;
  /** engine: shown 0..1 (1 = bolted on); `engineDrop` lifts it above the hips for the bolt-on */
  engine?: number;
  engineDrop?: number;
  /** turbo wheel spin angle (radians) */
  turbo?: number;
  /** exhaust flame 0..1 */
  flame?: number;
  battery?: number;
  /** bolts shown 0..1 (spin in on the bolt-on) */
  bolts?: number;
  /** 0..1 short-circuit: joints spark and twitch */
  glitch?: number;
  /** frame clock for twitch/spark animation */
  t?: number;
  /** clothes: hoodie / suit top and plain-leg trousers */
  top?: string;
  trousers?: string;
  hair?: string;
  skin?: string;
  /** cap (podium drivers) */
  cap?: string;
  /** something in the right hand */
  holding?: "can" | "bottle" | null;
  /** 0..1 the MGU-K (electric motor) slides onto the right side of the engine */
  mguk?: number;
  /** eyes wide (wired) */
  wired?: boolean;
  /** boxing gloves in this colour (reel 7) */
  gloves?: string;
}

const GREEN = "#229971";
const L = 0.46; // thigh = shin length
const HIP_Y = 0.98;

export const TI = "#b9c8e2";
export const TI_DARK = "#5d6b86";

export const Runner: React.FC<RunnerProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 0.9,
  legs = "skin",
  phase = 0,
  stride = 0,
  crouch = 0,
  sit = false,
  armL = [0.05, 0.08],
  armR = [0.05, 0.08],
  lean = 0,
  nod = 0,
  engine = 0,
  engineDrop = 0,
  turbo = 0,
  flame = 0,
  battery = 0,
  bolts = 1,
  glitch = 0,
  t = 0,
  top = GREEN,
  trousers = "#3c3f46",
  hair = "#3b2618",
  skin = "#e8b48f",
  cap,
  holding = null,
  mguk = 0,
  wired = false,
  gloves,
}) => {
  const topM = useMemo(() => flatMat(top, 0.85), [top]);
  const skinM = useMemo(() => flatMat(skin, 0.7), [skin]);
  const hairM = useMemo(() => flatMat(hair, 0.9), [hair]);
  const trouserM = useMemo(() => flatMat(trousers, 0.9), [trousers]);
  const shoeM = useMemo(() => flatMat("#f4f4f4", 0.8), []);
  const dark = useMemo(() => flatMat("#111", 0.5), []);
  const bone = useMemo(() => flatMat("#efe6cf", 0.75), []);
  const ti = useMemo(() => flatMat(TI, 0.3, { metalness: 0.45 }), []);
  const tiDark = useMemo(() => flatMat(TI_DARK, 0.35, { metalness: 0.5 }), []);
  const red = useMemo(() => flatMat("#d6262f", 0.45), []);
  const carbon = useMemo(() => flatMat("#22252b", 0.4), []);
  const capM = useMemo(() => flatMat(cap ?? "#000", 0.7), [cap]);

  // leg angles (rotation about x: negative = thigh forward; knee positive = shin back)
  const tw = (i: number) => (glitch > 0 ? (rand(Math.floor(t * 30) * 7 + i) - 0.5) * glitch * 0.9 : 0);
  const legAngles = (side: number) => {
    if (sit) return { hip: -Math.PI / 2 + 0.05 + tw(side), knee: Math.PI / 2 - 0.05 + tw(side + 3) };
    const ph = phase + (side > 0 ? Math.PI : 0);
    const hip = -Math.sin(ph) * 0.75 * stride - crouch * 0.95 + tw(side);
    const knee = (0.25 + 0.85 * Math.max(0, Math.sin(ph + 1.3))) * stride + crouch * 1.7 + Math.abs(tw(side + 5));
    return { hip, knee };
  };
  // pelvis height follows the crouch / sit; bob in the run
  const bob = stride ? Math.abs(Math.cos(phase)) * 0.06 * stride : 0;
  const hipY = sit ? 0.56 : HIP_Y - crouch * 0.32 - bob * 0.5 + (stride ? 0.03 : 0);

  const leg = (side: number) => {
    const { hip, knee } = legAngles(side);
    const x = side * 0.13;
    let thigh: React.ReactNode, shin: React.ReactNode, foot: React.ReactNode, kneeJ: React.ReactNode = null;
    if (legs === "skin") {
      thigh = (
        <mesh material={trouserM} position={[0, -L / 2, 0]} castShadow>
          <boxGeometry args={[0.2, L + 0.04, 0.2]} />
        </mesh>
      );
      shin = (
        <mesh material={trouserM} position={[0, -L / 2, 0]} castShadow>
          <boxGeometry args={[0.18, L, 0.18]} />
        </mesh>
      );
      foot = (
        <mesh material={shoeM} position={[0, -L - 0.02, 0.06]} castShadow>
          <boxGeometry args={[0.18, 0.09, 0.32]} />
        </mesh>
      );
    } else if (legs === "bone") {
      thigh = (
        <mesh material={bone} position={[0, -L / 2, 0]} castShadow>
          <cylinderGeometry args={[0.038, 0.045, L, 8]} />
        </mesh>
      );
      kneeJ = (
        <mesh material={bone} castShadow>
          <icosahedronGeometry args={[0.07, 0]} />
        </mesh>
      );
      shin = (
        <>
          <mesh material={bone} position={[0, -L / 2, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.032, L, 8]} />
          </mesh>
          <mesh material={bone} position={[0.05, -L / 2, -0.01]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, L * 0.9, 6]} />
          </mesh>
        </>
      );
      foot = (
        <mesh material={bone} position={[0, -L - 0.01, 0.07]} castShadow>
          <boxGeometry args={[0.12, 0.05, 0.26]} />
        </mesh>
      );
    } else {
      thigh = (
        <>
          <mesh material={ti} position={[0, -L / 2, 0.015]} castShadow>
            <boxGeometry args={[0.1, L, 0.07]} />
          </mesh>
          <mesh material={tiDark} position={[0, -L / 2, -0.07]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, L * 0.85, 8]} />
          </mesh>
          <mesh material={red} position={[0, -L * 0.62, -0.07]}>
            <cylinderGeometry args={[0.032, 0.032, L * 0.22, 8]} />
          </mesh>
        </>
      );
      kneeJ = (
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh material={ti} castShadow>
            <cylinderGeometry args={[0.085, 0.085, 0.15, 14]} />
          </mesh>
          <mesh material={tiDark}>
            <cylinderGeometry args={[0.035, 0.035, 0.17, 8]} />
          </mesh>
        </group>
      );
      shin = (
        <>
          <mesh material={ti} position={[0, -L / 2, 0.01]} castShadow>
            <boxGeometry args={[0.08, L, 0.06]} />
          </mesh>
          <mesh material={tiDark} position={[0, -L / 2, -0.06]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, L * 0.8, 8]} />
          </mesh>
        </>
      );
      foot = (
        <group position={[0, -L, 0]}>
          <mesh material={tiDark} castShadow>
            <sphereGeometry args={[0.05, 10, 8]} />
          </mesh>
          <mesh material={carbon} position={[0, -0.03, 0.09]} rotation={[0.18, 0, 0]} castShadow>
            <boxGeometry args={[0.13, 0.035, 0.3]} />
          </mesh>
        </group>
      );
    }
    const sparks = glitch > 0 && (legs === "ti" ? 1 : 0);
    return (
      <group key={side} position={[x, hipY, 0]} rotation={[hip, 0, 0]}>
        {legs === "ti" && (
          <group rotation={[0, 0, Math.PI / 2]}>
            <mesh material={ti} castShadow>
              <cylinderGeometry args={[0.075, 0.075, 0.12, 12]} />
            </mesh>
          </group>
        )}
        {thigh}
        <group position={[0, -L, 0]} rotation={[knee, 0, 0]}>
          {kneeJ}
          {shin}
          {foot}
          {sparks ? <JointSparks t={t} k={glitch} seed={side * 13} /> : null}
        </group>
      </group>
    );
  };

  const arm = (side: number, [pitch, roll]: Arm) => (
    <group key={`a${side}`} position={[side * 0.39, 0.62, 0]} rotation={[pitch, 0, side * roll]}>
      <mesh material={topM} position={[0, -0.3, 0]} castShadow>
        <boxGeometry args={[0.16, 0.62, 0.18]} />
      </mesh>
      <mesh material={skinM} position={[0, -0.65, 0]}>
        <boxGeometry args={[0.12, 0.1, 0.12]} />
      </mesh>
      {gloves && (
        <mesh position={[0, -0.72, 0.03]} castShadow>
          <boxGeometry args={[0.24, 0.24, 0.27]} />
          <meshStandardMaterial color={gloves} roughness={0.45} />
        </mesh>
      )}
      {side > 0 && holding === "can" && (
        <group position={[0, -0.72, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <Can />
        </group>
      )}
      {side > 0 && holding === "bottle" && (
        <group position={[0, -0.7, 0.02]} rotation={[Math.PI, 0, 0]}>
          <Bottle />
        </group>
      )}
    </group>
  );

  const jx = glitch > 0 ? (rand(Math.floor(t * 30) + 91) - 0.5) * 0.05 * glitch : 0;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* pelvis / shorts block */}
      <mesh material={legs === "skin" ? trouserM : legs === "bone" ? bone : tiDark} position={[0, hipY + 0.04, 0]} castShadow>
        <boxGeometry args={[legs === "bone" ? 0.38 : 0.44, 0.16, legs === "bone" ? 0.16 : 0.26]} />
      </mesh>
      {leg(-1)}
      {leg(1)}
      {engine > 0 && (
        <group position={[0, hipY + engineDrop, -0.3]} scale={engine}>
          <V6 turbo={turbo} flame={flame} bolts={bolts} glitch={glitch} t={t} />
          {mguk > 0 && (
            <group position={[0.31 + (1 - mguk) * 0.7, -0.02, 0.04]}>
              <MGUK />
            </group>
          )}
        </group>
      )}
      {battery > 0 && (
        <group position={[0, hipY + 0.42, -0.26]} scale={battery}>
          <HybridBattery />
        </group>
      )}
      {/* torso pivots at the hips */}
      <group position={[jx, hipY + 0.06, 0]} rotation={[lean, 0, 0]}>
        <mesh material={topM} position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.62, 0.74, 0.36]} />
        </mesh>
        <mesh material={topM} position={[0, 0.76, -0.08]} castShadow>
          <boxGeometry args={[0.5, 0.14, 0.3]} />
        </mesh>
        {arm(-1, armL)}
        {arm(1, armR)}
        <group position={[0, 0.82, 0]} rotation={[nod, 0, 0]}>
          <mesh material={skinM} position={[0, 0.22, 0]} castShadow>
            <icosahedronGeometry args={[0.24, 1]} />
          </mesh>
          {cap ? (
            <>
              <mesh material={capM} position={[0, 0.36, 0]} scale={[1, 0.5, 1]}>
                <sphereGeometry args={[0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
              <mesh material={capM} position={[0, 0.37, 0.24]}>
                <boxGeometry args={[0.3, 0.03, 0.18]} />
              </mesh>
            </>
          ) : (
            [
              [0, 0.38, -0.02, 0.2],
              [-0.14, 0.34, 0.06, 0.13],
              [0.15, 0.35, 0.04, 0.14],
              [0.02, 0.33, 0.15, 0.12],
              [-0.1, 0.3, -0.14, 0.14],
              [0.12, 0.29, -0.13, 0.13],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} material={hairM} position={[x, y, z]} rotation={[i, i * 2, 0]} castShadow>
                <icosahedronGeometry args={[r, 0]} />
              </mesh>
            ))
          )}
          {[-0.08, 0.08].map((x) => (
            <mesh key={x} material={dark} position={[x, 0.24, 0.225]} scale={wired ? [1.4, 1.6, 1] : [1, 1, 1]}>
              <boxGeometry args={[0.045, 0.05, 0.02]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

/** The bolt-on power unit: crankcase, two cylinder banks in a V (3 + 3), red cam covers, coils, turbo, exhausts. */
export const V6: React.FC<{ turbo?: number; flame?: number; bolts?: number; glitch?: number; t?: number }> = ({ turbo = 0, flame = 0, bolts = 1, glitch = 0, t = 0 }) => {
  const block = useMemo(() => flatMat("#3a3f47", 0.5, { metalness: 0.3 }), []);
  const head = useMemo(() => flatMat("#cfd5de", 0.35, { metalness: 0.35 }), []);
  const red = useMemo(() => flatMat("#d6262f", 0.4), []);
  const black = useMemo(() => flatMat("#15171b", 0.5), []);
  const pipe = useMemo(() => flatMat("#b88a4a", 0.35, { metalness: 0.4 }), []);
  const bolt = useMemo(() => flatMat("#ffd23a", 0.3, { metalness: 0.4 }), []);
  return (
    <group>
      <mesh material={block} castShadow>
        <boxGeometry args={[0.46, 0.22, 0.4]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.1, 0.1, 0]} rotation={[0, 0, -s * 0.62]}>
          <mesh material={head} position={[0, 0.13, 0]} castShadow>
            <boxGeometry args={[0.17, 0.26, 0.4]} />
          </mesh>
          <mesh material={red} position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[0.18, 0.05, 0.42]} />
          </mesh>
          {[-0.12, 0, 0.12].map((z) => (
            <mesh key={z} material={black} position={[0, 0.32, z]}>
              <boxGeometry args={[0.05, 0.05, 0.05]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* turbo snail + spinning compressor at the back */}
      <group position={[0, 0.16, -0.27]}>
        <mesh material={head} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.09, 0.045, 8, 16]} />
        </mesh>
        <group rotation={[0, 0, turbo]}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} material={black} rotation={[0, 0, (i * Math.PI) / 3]} position={[0, 0, 0.01]}>
              <boxGeometry args={[0.14, 0.018, 0.03]} />
            </mesh>
          ))}
        </group>
      </group>
      {/* exhausts: one per bank, pointing back */}
      {[-1, 1].map((s) => (
        <group key={`e${s}`} position={[s * 0.2, 0.0, -0.2]}>
          <mesh material={pipe} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.1]}>
            <cylinderGeometry args={[0.035, 0.035, 0.24, 8]} />
          </mesh>
          {flame > 0 && (
            <mesh position={[0, 0, -0.3 - flame * 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.05 + flame * 0.04, 0.2 + flame * 0.45, 8]} />
              <meshStandardMaterial color="#9fd8ff" emissive="#4aa8ff" emissiveIntensity={2.5} toneMapped={false} transparent opacity={0.9} />
            </mesh>
          )}
        </group>
      ))}
      {/* the bolts that hold it to your hips */}
      {bolts > 0 &&
        [-0.17, 0.17].map((x) =>
          [-0.12, 0.12].map((z) => (
            <mesh key={`${x}${z}`} material={bolt} position={[x, -0.12 - (1 - bolts) * 0.25, z]} rotation={[0, bolts * 12, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.08, 6]} />
            </mesh>
          )),
        )}
      {glitch > 0 && <JointSparks t={t} k={glitch} seed={77} at={[0, 0.3, 0]} n={14} />}
    </group>
  );
};

/** Hybrid battery pack strapped on above the engine, with orange HV cable and a lightning bolt. */
export const HybridBattery: React.FC = () => {
  const box = useMemo(() => flatMat("#1e2a55", 0.5), []);
  const strap = useMemo(() => flatMat("#111", 0.8), []);
  const orange = useMemo(() => flatMat("#ff7a00", 0.5), []);
  return (
    <group>
      <mesh material={box} castShadow>
        <boxGeometry args={[0.4, 0.26, 0.12]} />
      </mesh>
      <mesh position={[0, 0, -0.065]}>
        <planeGeometry args={[0.05, 0.12]} />
        <meshStandardMaterial color="#ffd23a" emissive="#ffc400" emissiveIntensity={1.2} side={2} />
      </mesh>
      {[-0.12, 0.12].map((x) => (
        <mesh key={x} material={strap} position={[x, 0, 0.02]}>
          <boxGeometry args={[0.05, 0.3, 0.17]} />
        </mesh>
      ))}
      <mesh material={orange} position={[0.22, -0.2, -0.04]} rotation={[0, 0, 0.5]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
      </mesh>
    </group>
  );
};

/** MGU-K: the electric motor on the side of the block (silver can, orange HV band and cable). */
export const MGUK: React.FC = () => {
  const body = useMemo(() => flatMat("#aeb6c2", 0.35, { metalness: 0.4 }), []);
  const orange = useMemo(() => flatMat("#ff7a00", 0.5), []);
  return (
    <group>
      <mesh material={body} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 0.16, 12]} />
      </mesh>
      <mesh material={orange} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.095, 0.095, 0.04, 12]} />
      </mesh>
      <mesh material={orange} position={[0.02, 0.16, -0.1]} rotation={[0.6, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.3, 6]} />
      </mesh>
    </group>
  );
};

/** Energy-drink can: plain green with a black band (no brand marks). */
export const Can: React.FC<{ color?: string }> = ({ color = "#2fbf3a" }) => {
  const m = useMemo(() => flatMat(color, 0.35, { metalness: 0.3 }), [color]);
  const b = useMemo(() => flatMat("#111", 0.4), []);
  const top = useMemo(() => flatMat("#cfd5de", 0.3, { metalness: 0.5 }), []);
  return (
    <group>
      <mesh material={m}>
        <cylinderGeometry args={[0.05, 0.05, 0.17, 12]} />
      </mesh>
      <mesh material={b}>
        <cylinderGeometry args={[0.051, 0.051, 0.05, 12]} />
      </mesh>
      <mesh material={top} position={[0, 0.088, 0]}>
        <cylinderGeometry args={[0.044, 0.05, 0.01, 12]} />
      </mesh>
    </group>
  );
};

/** Champagne bottle: dark green, gold foil neck. Upright, base at y = 0. */
export const Bottle: React.FC = () => {
  const glass = useMemo(() => flatMat("#123d22", 0.2, { metalness: 0.2 }), []);
  const foil = useMemo(() => flatMat("#e8c35a", 0.3, { metalness: 0.5 }), []);
  const label = useMemo(() => flatMat("#f4efe2", 0.6), []);
  return (
    <group>
      <mesh material={glass} position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.3, 12]} />
      </mesh>
      <mesh material={label} position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.077, 0.077, 0.1, 12]} />
      </mesh>
      <mesh material={glass} position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.028, 0.075, 0.09, 12]} />
      </mesh>
      <mesh material={foil} position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.12, 10]} />
      </mesh>
    </group>
  );
};

/** Electric sparks flicking out of a joint: deterministic per frame. */
export const JointSparks: React.FC<{ t: number; k: number; seed?: number; at?: [number, number, number]; n?: number }> = ({ t, k, seed = 0, at = [0, 0, 0], n = 8 }) => {
  const fr = Math.floor(t * 30);
  return (
    <group position={at}>
      {Array.from({ length: n }).map((_, i) => {
        const life = ((fr + i * 3) % 6) / 6;
        const a = rand(seed + i * 5 + Math.floor((fr + i * 3) / 6) * 17) * Math.PI * 2;
        const b = rand(seed + i * 9 + Math.floor((fr + i * 3) / 6) * 11) * 1.2 - 0.2;
        const r = 0.05 + life * 0.35;
        if (rand(seed + i + fr) > k) return null;
        return (
          <mesh key={i} position={[Math.cos(a) * r, b * r - life * life * 0.2, Math.sin(a) * r]} rotation={[a, b, 0]}>
            <boxGeometry args={[0.012, 0.012, 0.08]} />
            <meshStandardMaterial color="#fff6b0" emissive="#ffd23a" emissiveIntensity={4} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
