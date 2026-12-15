import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Ground, SkyGradient, flatMat, rand } from "../world/primitives";
import { Runner, type RunnerProps } from "../ep3/Runner";
import { PEOPLE, S, Sign, canvasTex, civ, type V3 } from "../ep5/Kit5";

/**
 * Set for the seventh reel (THE FIGHT): an arena with a boxing ring, ropes, a crowd, the referee and the
 * judges' table, from the same low-poly primitives as reels 1–6. Generic shapes, no brand or league marks.
 * Ring centre at the origin, canvas at y = R; the camera usually sits on the +z side looking -z.
 */

export const R = 0.64; // canvas height
export const HALF = 3; // ropes at ±HALF
export const TABLE: V3 = [-0.5, 0, -4.75]; // judges' table, behind the far ropes, judges facing the ring (+z)
export const GEORGE_CORNER: V3 = [2.55, R, -2.55];
export const MAX_CORNER: V3 = [-2.55, R, -2.55];

export const GEORGE: RunnerProps = { ...PEOPLE.russell, trousers: "#c9ccd3", gloves: "#00D7B6", cap: undefined };
export const MAX: RunnerProps = { ...PEOPLE.max, gloves: "#d6262f", cap: undefined };
export const REF: RunnerProps = civ(5, { top: "#f4f4f4", trousers: "#16181c", hair: "#5b5b5b", skin: "#e8b48f" });
const JUDGES: RunnerProps[] = [civ(2, { top: "#2b2f3a" }), civ(6, { top: "#3a2f2b" }), civ(3, { top: "#2f3a33" })];

/** Fighter arms (pitch, roll): guard up, jab out, hands down. */
export const GUARD: [number, number] = [-2.05, -0.22];
export const JAB: [number, number] = [-1.62, -0.05];
export const DOWN: [number, number] = [0.05, 0.1];

const Lights: React.FC = () => {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, R, 0);
    return o;
  }, []);
  return (
    <>
      <hemisphereLight args={["#9fb4ff", "#2a1f1a", 0.55]} />
      <ambientLight intensity={0.28} color="#ffe6cc" />
      <primitive object={target} />
      <spotLight
        position={[0.5, 12, 3.5]}
        target={target}
        angle={0.42}
        penumbra={0.55}
        intensity={320}
        decay={2}
        color="#fff3e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-6, 7, 9]} intensity={1.1} color="#ffd9b0" />
      <pointLight position={[-7, 4, -6]} intensity={40} color="#4781D7" distance={18} />
      <pointLight position={[7, 4, -6]} intensity={40} color="#00D7B6" distance={18} />
    </>
  );
};

/** Corner post with a coloured pad. */
const Post: React.FC<{ x: number; z: number; pad: string }> = ({ x, z, pad }) => {
  const m = useMemo(() => flatMat("#c9ccd3", 0.35, { metalness: 0.4 }), []);
  return (
    <group position={[x, R, z]}>
      <mesh material={m} position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 1.44, 10]} />
      </mesh>
      <Box size={[0.24, 0.95, 0.24]} at={[0, 0.78, 0]} color={pad} />
    </group>
  );
};

const ROPE_Y = [0.45, 0.8, 1.15];
const ROPE_C = ["#f2f2f2", "#d6262f", "#f2f2f2"];

/** The ring: apron, canvas, posts and ropes. `noFront` leaves out the near ropes for low camera shots. */
export const Ring: React.FC<{ noFront?: boolean; noBack?: boolean; sag?: number }> = ({ noFront, noBack, sag = 0 }) => {
  const canvasTexture = useMemo(
    () =>
      canvasTex(512, 512, (g) => {
        g.fillStyle = "#e9e4d8";
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 900; i++) {
          g.fillStyle = `rgba(120,100,80,${rand(i) * 0.06})`;
          g.fillRect(rand(i + 1) * 512, rand(i + 2) * 512, 3, 3);
        }
        g.strokeStyle = "#FF3EA5";
        g.lineWidth = 10;
        g.strokeRect(16, 16, 480, 480);
      }),
    [],
  );
  const sides: { at: V3; len: number; rotY: number; key: string }[] = [
    ...(noBack ? [] : [{ at: [0, 0, -HALF] as V3, len: 2 * HALF, rotY: 0, key: "back" }]),
    { at: [-HALF, 0, 0], len: 2 * HALF, rotY: Math.PI / 2, key: "left" },
    { at: [HALF, 0, 0], len: 2 * HALF, rotY: Math.PI / 2, key: "right" },
    ...(noFront ? [] : [{ at: [0, 0, HALF] as V3, len: 2 * HALF, rotY: 0, key: "front" }]),
  ];
  return (
    <group>
      <Box size={[7.4, R - 0.02, 7.4]} at={[0, (R - 0.02) / 2, 0]} color="#1b1e26" />
      <mesh position={[0, R - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.2, 7.2]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.9} />
      </mesh>
      <Post x={HALF} z={-HALF} pad="#00D7B6" />
      <Post x={-HALF} z={-HALF} pad="#d6262f" />
      <Post x={HALF} z={HALF} pad="#f2f2f2" />
      <Post x={-HALF} z={HALF} pad="#f2f2f2" />
      {sides.map((s) =>
        ROPE_Y.map((y, i) => (
          <group key={`${s.key}${i}`} position={[s.at[0], R + y - (s.key === "left" ? sag * (3 - i) * 0.04 : 0), s.at[2]]} rotation={[0, s.rotY, 0]}>
            <Box size={[s.len, 0.045, 0.045]} at={[0, 0, 0]} color={ROPE_C[i]} />
          </group>
        )),
      )}
    </group>
  );
};

/** Tiered crowd around the back and sides: simple blobs, a few with raised arms. */
export const Crowd: React.FC<{ cheer?: number; t?: number }> = ({ cheer = 0, t = 0 }) => {
  const seats = useMemo(() => {
    const out: { p: V3; c: string; skin: string; arm: boolean; ph: number }[] = [];
    const cols = ["#e0b04a", "#4a90d9", "#8c5bd6", "#3fae6a", "#e86a4a", "#5b6677", "#d94a8c", "#2f8f8f", "#00D7B6", "#4781D7"];
    const skins = ["#e8b48f", "#c98b62", "#8d5a3b", "#f0c9a6", "#b07850"];
    let i = 0;
    for (let row = 0; row < 4; row++) {
      const y = row * 0.55;
      for (let x = -9; x <= 9; x += 0.85) {
        const z = -6.2 - row * 1.0;
        out.push({ p: [x + (row % 2) * 0.4 + (rand(i) - 0.5) * 0.15, y, z], c: cols[i % 10], skin: skins[i % 5], arm: rand(i + 7) > 0.6, ph: rand(i + 3) * 6 });
        i++;
      }
      for (const side of [-1, 1]) {
        for (let z = -5.5; z <= 4; z += 0.9) {
          out.push({ p: [side * (6.6 + row * 1.0), y, z + (row % 2) * 0.4], c: cols[i % 10], skin: skins[i % 5], arm: rand(i + 7) > 0.6, ph: rand(i + 3) * 6 });
          i++;
        }
      }
    }
    return out;
  }, []);
  return (
    <group>
      {[0, 1, 2, 3].map((row) => (
        <React.Fragment key={row}>
          <Box size={[20, 0.55, 1]} at={[0, row * 0.55 - 0.27, -6.2 - row]} color="#14161c" />
          <Box size={[1, 0.55, 11]} at={[-(6.6 + row), row * 0.55 - 0.27, -0.6]} color="#14161c" />
          <Box size={[1, 0.55, 11]} at={[6.6 + row, row * 0.55 - 0.27, -0.6]} color="#14161c" />
        </React.Fragment>
      ))}
      {seats.map((s, i) => {
        const bounce = cheer * Math.max(0, Math.sin(t * 9 + s.ph)) * 0.12;
        return (
          <group key={i} position={[s.p[0], s.p[1] + bounce, s.p[2]]}>
            <Box size={[0.42, 0.62, 0.3]} at={[0, 0.31, 0]} color={s.c} cast={false} />
            <mesh position={[0, 0.78, 0]}>
              <icosahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color={s.skin} roughness={0.8} />
            </mesh>
            {s.arm && cheer > 0 && <Box size={[0.1, 0.45, 0.1]} at={[0.24, 0.85, 0]} color={s.skin} cast={false} />}
          </group>
        );
      })}
    </group>
  );
};

/** A small banana peel: curved yellow body and three flaps. */
export const Banana: React.FC<{ at: V3; rotY?: number; spin?: number; s?: number }> = ({ at, rotY = 0.4, spin = 0, s = 1 }) => {
  const m = useMemo(() => flatMat("#f7d531", 0.55), []);
  const tip = useMemo(() => flatMat("#5a3d1a", 0.8), []);
  return (
    <group position={at} rotation={[spin, rotY, spin * 0.6]} scale={s}>
      <mesh material={m} position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.16, 0.035, 8, 14, Math.PI * 0.8]} />
      </mesh>
      {[-0.7, 0, 0.7].map((a, i) => (
        <mesh key={i} material={m} position={[Math.cos(-Math.PI * 0.4 + a * 0.15) * 0.16 + Math.sin(a) * 0.08, 0.02, -0.1 + Math.cos(a) * 0.06]} rotation={[-Math.PI / 2, 0, a]} castShadow>
          <boxGeometry args={[0.06, 0.16, 0.012]} />
        </mesh>
      ))}
      <mesh material={tip} position={[0.16, 0.03, 0]}>
        <boxGeometry args={[0.03, 0.03, 0.03]} />
      </mesh>
    </group>
  );
};

/** Judges' table with three seated judges. `smash` 0..1 breaks it in two and tips the judges back. */
export const JudgesTable: React.FC<{ smash?: number }> = ({ smash = 0 }) => {
  const k = smash;
  const half = (side: number) => (
    <group position={[0, 0, side * 0.6 + side * k * 0.5]} rotation={[side * k * 0.5, 0, -k * 0.35]}>
      <Box size={[0.75, 0.06, 1.2]} at={[0, 0.55, 0]} color="#3a2a1e" />
      <Box size={[0.78, 0.02, 1.22]} at={[0, 0.59, 0]} color="#f4f1ea" />
      <Box size={[0.03, 0.3, 1.22]} at={[0.39, 0.45, 0]} color="#f4f1ea" />
      <Box size={[0.05, 0.48, 1.2]} at={[0.36, 0.3, 0]} color="#2a1e15" />
      <Box size={[0.05, 0.55, 0.05]} at={[-0.3, 0.27, side * 0.5]} color="#2a1e15" />
    </group>
  );
  return (
    <group position={TABLE} rotation={[0, -Math.PI / 2, 0]}>
      <pointLight position={[1.2, 2.4, 1.6]} intensity={14} color="#ffe2c4" distance={7} />
      {half(-1)}
      {half(1)}
      {k < 0.05 && <Sign at={[0.42, 0.42, 0]} text="JUDGES" w={1.0} bg="#0b0d11" fg="#ffffff" rotY={Math.PI / 2} />}
      {JUDGES.map((j, i) => {
        const z = (i - 1) * 0.8;
        const tip = k * (0.5 + i * 0.15);
        return (
          <group key={i} position={[-0.75 - tip * 0.3, 0, z]}>
            <Box size={[0.45, 0.05, 0.45]} at={[0, 0.42, 0]} color="#22252b" />
            <Runner {...j} sit position={[0, 0.42 - 0.56 * S, 0]} rotationY={Math.PI / 2} lean={-tip * 0.6} armL={[-2.6 * tip, 0.4 * tip]} armR={[-2.6 * tip, 0.4 * tip]} />
          </group>
        );
      })}
      {k > 0 &&
        Array.from({ length: 12 }).map((_, i) => {
          const a = rand(i) * Math.PI * 2;
          const r = 0.4 + rand(i + 5) * 1.4 * k;
          const y = 0.6 + Math.sin(Math.min(1, k * 1.4) * Math.PI) * (0.6 + rand(i + 9) * 0.8);
          return (
            <mesh key={i} position={[Math.cos(a) * r * 0.6, y, Math.sin(a) * r]} rotation={[k * 6 + i, k * 4 + i, 0]}>
              <planeGeometry args={[0.2, 0.27]} />
              <meshStandardMaterial color="#fbfbf8" side={THREE.DoubleSide} />
            </mesh>
          );
        })}
    </group>
  );
};

/** Gold belt around a person's waist (in the person's own frame, scale S). */
export const Belt: React.FC<{ at: V3; rotY?: number }> = ({ at, rotY = 0 }) => {
  const gold = useMemo(() => flatMat("#e8b931", 0.3, { metalness: 0.6 }), []);
  return (
    <group position={at} rotation={[0, rotY, 0]} scale={S}>
      <mesh material={gold} position={[0, 1.12, 0]}>
        <boxGeometry args={[0.68, 0.2, 0.42]} />
      </mesh>
      <mesh material={gold} position={[0, 1.12, 0.22]}>
        <boxGeometry args={[0.36, 0.3, 0.04]} />
      </mesh>
    </group>
  );
};

/** Corner stool. */
export const Stool: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <Box size={[0.42, 0.05, 0.42]} at={[0, 0.42, 0]} color="#2a2d35" />
    {[-1, 1].map((a) => [-1, 1].map((b) => <Box key={`${a}${b}`} size={[0.04, 0.42, 0.04]} at={[a * 0.17, 0.21, b * 0.17]} color="#9aa0a8" />))}
  </group>
);

/** The arena: dark sky, floor, lights, crowd, ring and judges' table. */
export const Arena: React.FC<{ children?: React.ReactNode; noFront?: boolean; noBack?: boolean; cheer?: number; t?: number; smash?: number; sag?: number }> = ({ children, noFront, noBack, cheer = 0, t = 0, smash = 0, sag }) => (
  <>
    <SkyGradient top="#05060a" bottom="#1a1d29" />
    <Lights />
    <Ground color="#111318" size={120} />
    <Box size={[13, 0.01, 13]} at={[0, 0.005, -0.5]} color="#4a4d57" cast={false} />
    <Crowd cheer={cheer} t={t} />
    <Ring noFront={noFront} noBack={noBack} sag={sag} />
    <JudgesTable smash={smash} />
    {children}
  </>
);
