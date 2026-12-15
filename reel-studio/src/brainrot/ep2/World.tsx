import React, { useMemo } from "react";
import { Box, GoldenHourLights, Ground, SkyGradient, Tree, flatMat, rand } from "../world/primitives";
import { PAL } from "../theme";

/**
 * Set pieces for the second reel (brainrot/ep2/plan.json), built from the same low-poly primitives as
 * LANCE PARKED IT so the two reels share one look: flat shading, golden-hour key, pastel city.
 * All of it is cartoon satire: no team, FIA or sponsor logos, no real likenesses.
 */

/** Start gantry across the track at `x`: two posts, a beam, five light pods. `lit` = pods lit (0..5). */
export const StartGantry: React.FC<{ x: number; lit: number }> = ({ x, lit }) => {
  const off = useMemo(() => flatMat("#2a0c0c", 0.6), []);
  return (
    <group position={[x, 0, 0]}>
      {[-1, 1].map((s) => (
        <Box key={s} size={[0.4, 7.2, 0.4]} at={[0, 3.6, s * 9.4]} color="#2b2e33" />
      ))}
      <Box size={[0.7, 0.9, 19.2]} at={[0, 6.6, 0]} color="#1a1d22" />
      {Array.from({ length: 5 }).map((_, i) => {
        const z = (i - 2) * 2.2;
        const on = i < lit;
        return (
          <group key={i} position={[0.4, 6.6, z]}>
            <Box size={[0.2, 1.5, 1.2]} at={[0, 0, 0]} color="#0e0f12" />
            {[0.38, -0.38].map((y) => (
              <mesh key={y} position={[0.12, y, 0]} material={on ? undefined : off}>
                <sphereGeometry args={[0.26, 10, 8]} />
                {on && <meshStandardMaterial color="#ff2020" emissive="#ff2020" emissiveIntensity={4} toneMapped={false} />}
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** Painted grid slots: a white bracket per car, staggered left/right. Slot i is at x0 - i * gap. */
export const GridSlots: React.FC<{ x0: number; n: number; gap: number }> = ({ x0, n, gap }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const x = x0 - i * gap + 1.6;
      const z = i % 2 ? 2.4 : -2.4;
      return (
        <group key={i}>
          <Box size={[0.18, 0.05, 2.6]} at={[x, 0.035, z]} color="#f4f1e8" cast={false} />
          <Box size={[1.2, 0.05, 0.16]} at={[x - 0.6, 0.035, z - 1.3]} color="#f4f1e8" cast={false} />
          <Box size={[1.2, 0.05, 0.16]} at={[x - 0.6, 0.035, z + 1.3]} color="#f4f1e8" cast={false} />
        </group>
      );
    })}
  </>
);

/** Chequered finish line across the track at `x`. */
export const FinishLine: React.FC<{ x: number }> = ({ x }) => (
  <>
    {Array.from({ length: 2 }).map((_, c) =>
      Array.from({ length: 14 }).map((__, r) => (
        <Box key={`${c}-${r}`} size={[0.7, 0.05, 1.0]} at={[x + c * 0.7, 0.04, -6.5 + r * 1.0]} color={(c + r) % 2 ? "#111" : "#f4f1e8"} cast={false} />
      )),
    )}
  </>
);

/** Cartoon missile, nose down, falling along -y. `flame` flickers the exhaust. */
export const Missile: React.FC<{ at: [number, number, number]; flame: number; tiltZ?: number }> = ({ at, flame, tiltZ = 0.25 }) => {
  const body = useMemo(() => flatMat("#f2f2ee", 0.5), []);
  const red = useMemo(() => flatMat("#d6262f", 0.5), []);
  return (
    <group position={at} rotation={[0, 0, tiltZ]}>
      <mesh material={body} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 2.6, 10]} />
      </mesh>
      <mesh material={red} position={[0, -1.65, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.32, 0.8, 10]} />
      </mesh>
      <mesh material={red} position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.335, 0.335, 0.25, 10]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
          <mesh material={red} position={[0.45, 1.05, 0]}>
            <boxGeometry args={[0.32, 0.6, 0.06]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.75 + flame * 0.25, 0]}>
        <coneGeometry args={[0.26, 1.0 + flame * 0.6, 8]} />
        <meshStandardMaterial color="#ffb22e" emissive="#ff7a00" emissiveIntensity={3} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Cartoon explosion: a fireball that swells and fades, smoke, and car panels flying out. `k` 0..1. */
export const Explosion: React.FC<{ at: [number, number, number]; k: number; panel?: string }> = ({ at, k, panel = "#C8CDD0" }) => {
  const ball = Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5);
  const fade = 1 - Math.max(0, (k - 0.45) / 0.55);
  return (
    <group position={at}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = rand(i + 5) * Math.PI * 2;
        const r = 0.6 + rand(i + 2) * 1.6;
        return (
          <mesh key={`f${i}`} position={[Math.cos(a) * r * ball, 0.8 + rand(i) * 1.8 * ball + k * 1.5, Math.sin(a) * r * ball]} scale={(0.7 + rand(i + 7) * 1.1) * ball * (0.5 + fade * 0.5)}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 3 ? "#ff8a1f" : "#ffd23a"} emissive={i % 3 ? "#ff5a00" : "#ffb000"} emissiveIntensity={2.2 * fade} flatShading toneMapped={false} transparent opacity={0.95 * fade + 0.05} />
          </mesh>
        );
      })}
      {Array.from({ length: 7 }).map((_, i) => {
        const a = rand(i + 21) * Math.PI * 2;
        const r = 1.2 + k * 3.2;
        return (
          <mesh key={`s${i}`} position={[Math.cos(a) * r * 0.6, 1.2 + k * 4 + rand(i) * 1.2, Math.sin(a) * r * 0.6]} scale={(0.8 + k * 1.6) * (0.6 + rand(i + 3) * 0.6)}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#2b2d31" flatShading transparent opacity={Math.min(0.85, k * 2) * (1 - k * 0.5)} roughness={1} />
          </mesh>
        );
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = rand(i + 40) * Math.PI * 2;
        const v = 3 + rand(i + 41) * 5;
        const y = 0.4 + k * v * 1.4 - k * k * 6;
        return (
          <mesh key={`p${i}`} position={[Math.cos(a) * k * v, Math.max(0.1, y), Math.sin(a) * k * v]} rotation={[k * 12 + i, k * 9 + i * 2, k * 5]}>
            <boxGeometry args={[0.5 + rand(i) * 0.6, 0.08, 0.35]} />
            <meshStandardMaterial color={i % 3 === 0 ? "#00D7B6" : i % 3 === 1 ? panel : "#1a1d22"} flatShading />
          </mesh>
        );
      })}
      <pointLight position={[0, 2, 0]} color="#ff9a3a" intensity={60 * fade * ball} distance={18} decay={1.6} />
    </group>
  );
};

/** A sunny park: grass, a path, trees, flowers and a bench for the Fan (seat top at y ≈ 0.6). */
export const Park: React.FC = () => {
  const flowers = useMemo(() => Array.from({ length: 40 }).map((_, i) => [(rand(i) - 0.5) * 16, (rand(i + 99) - 0.5) * 12 - 3] as [number, number]), []);
  return (
    <>
      <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
      <GoldenHourLights shadowSize={14} sunDir={[0.5, 0.75, 0.45]} center={[0, 0, -1]} />
      <Ground color="#86c25e" size={200} />
      <Box size={[2.2, 0.03, 40]} at={[-2.6, 0.015, -6]} color="#e7d5ad" cast={false} />
      {/* bench */}
      <Box size={[2.4, 0.12, 0.7]} at={[0.1, 0.5, -0.35]} color="#9a6a43" />
      <Box size={[2.4, 0.6, 0.1]} at={[0.1, 0.9, -0.72]} color="#9a6a43" />
      {[-0.95, 1.15].map((x) => (
        <Box key={x} size={[0.12, 0.5, 0.6]} at={[x, 0.25, -0.35]} color="#3b3f46" />
      ))}
      {[
        [-5, -6, 1.6, "ball"],
        [4.5, -7, 1.9, "pine"],
        [-8, -3, 1.4, "pine"],
        [7.5, -2.5, 1.5, "ball"],
        [1.5, -11, 2.2, "ball"],
        [-3.5, -12, 1.8, "pine"],
      ].map(([x, z, s, k], i) => (
        <Tree key={i} at={[x as number, 0, z as number]} s={s as number} kind={k as "ball" | "pine"} color={i % 2 ? "#4f9a52" : "#5fae5a"} />
      ))}
      {flowers.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.08, z]}>
          <icosahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color={["#ffd23a", "#ffffff", "#ff7ab0", "#b48cff"][i % 4]} flatShading />
        </mesh>
      ))}
    </>
  );
};

/** Small shared helper for spinning wheels / speed: deterministic jitter from the frame. */
export const jitter = (f: number, i: number, amp: number) => Math.sin(f * 1.7 + i * 2.3) * amp;
