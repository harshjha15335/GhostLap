import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, GoldenHourLights, Ground, Kerb, SkyGradient, flatMat, rand } from "../world/primitives";
import { FRONT_AXLE_Z, FRONT_TRACK_X, REAR_AXLE_Z, REAR_TRACK_X, WHEEL_R } from "../car/carGeometry";
import { PAL } from "../theme";

/**
 * Set pieces for the third reel (brainrot/ep3/plan.json), from the same low-poly primitives as reels 1–2.
 * Cartoon satire only: no team, FIA, sponsor or drink-brand marks.
 */

function textTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** The "workshop": a clean blue-sky backdrop over stone pavers, like an explainer render. */
export const Studio: React.FC = () => {
  const tiles = useMemo(
    () =>
      Array.from({ length: 140 }).map((_, i) => {
        const x = (i % 14) - 7;
        const z = Math.floor(i / 14) - 7;
        return { x: x * 0.9 + (z % 2) * 0.45, z: z * 0.9, c: ["#a9adb3", "#9da2a9", "#b3b6bb", "#a3a7ad"][Math.floor(rand(i) * 4)] };
      }),
    [],
  );
  return (
    <>
      <SkyGradient top="#5fa8e8" bottom="#d9eefc" />
      <GoldenHourLights shadowSize={8} sunDir={[0.4, 0.8, 0.6]} center={[0, 0, 0]} />
      <Ground color="#8f949b" size={200} />
      {tiles.map((t, i) => (
        <Box key={i} size={[0.86, 0.02, 0.86]} at={[t.x, 0.01, t.z]} color={t.c} cast={false} />
      ))}
    </>
  );
};

/** Desert circuit: sand, dunes, cacti, a straight of asphalt along x with kerbs, heat-haze sky. */
export const Desert: React.FC<{ center?: number }> = ({ center = 0 }) => {
  const dunes = useMemo(() => Array.from({ length: 16 }).map((_, i) => [(rand(i) - 0.5) * 240, -(20 + rand(i + 3) * 60), 6 + rand(i + 7) * 14] as const), []);
  const cacti = useMemo(() => Array.from({ length: 26 }).map((_, i) => [(rand(i + 20) - 0.5) * 200, (rand(i + 30) > 0.5 ? -1 : 1) * (11 + rand(i + 40) * 14), 0.8 + rand(i + 50) * 0.8] as const), []);
  const sand = useMemo(() => flatMat("#e2bb7c", 1), []);
  const cactus = useMemo(() => flatMat("#4f9a52", 0.8), []);
  return (
    <>
      <SkyGradient top="#6fb6ee" bottom="#fbe3b4" />
      <GoldenHourLights shadowSize={34} sunDir={[-0.3, 0.9, 0.35]} center={[center, 0, 0]} />
      <Ground color="#e9c98f" size={600} />
      <Box size={[400, 0.04, 14]} at={[center, 0.02, 0]} color={PAL.asphalt} cast={false} />
      {[-1, 1].map((s) => (
        <Box key={s} size={[400, 0.05, 0.22]} at={[center, 0.03, s * 6.6]} color="#f4f1e8" cast={false} />
      ))}
      <Kerb at={[center, 0, 7.45]} n={280} block={1.4} />
      <Kerb at={[center, 0, -7.45]} n={280} block={1.4} />
      {dunes.map(([x, z, r], i) => (
        <mesh key={i} material={sand} position={[center + x, -r * 0.55, z]} scale={[r * 1.8, r, r]}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
      {cacti.map(([x, z, s], i) => (
        <group key={`c${i}`} position={[center + x, 0, z]} scale={s}>
          <mesh material={cactus} position={[0, 1, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.25, 2, 8]} />
          </mesh>
          <mesh material={cactus} position={[0.38, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.7, 8]} />
          </mesh>
          <mesh material={cactus} position={[0.22, 0.8, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.36, 8]} />
          </mesh>
        </group>
      ))}
    </>
  );
};

/** Blue sidewall bands on a car's four tyres: full wets. Same position/rotation as the car. */
export const WetBands: React.FC<{ position: [number, number, number]; rotationY: number }> = ({ position, rotationY }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1e6bff", emissive: "#1e6bff", emissiveIntensity: 0.5, roughness: 0.4 }), []);
  const wheels: [number, number, number][] = [
    [-FRONT_TRACK_X - 0.17, WHEEL_R, FRONT_AXLE_Z],
    [FRONT_TRACK_X + 0.17, WHEEL_R, FRONT_AXLE_Z],
    [-REAR_TRACK_X - 0.2, WHEEL_R, REAR_AXLE_Z],
    [REAR_TRACK_X + 0.2, WHEEL_R, REAR_AXLE_Z],
  ];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {wheels.map((w, i) => (
        <mesh key={i} material={m} position={w} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[WHEEL_R * 0.78, 0.035, 6, 20]} />
        </mesh>
      ))}
    </group>
  );
};

/** Podium: three steps with big numbers, a backdrop and a strip of lights. P1 centre top at y = 1.2. */
export const PODIUM = { p1: [0, 1.2, 0] as [number, number, number], p2: [-1.75, 0.85, 0.1] as [number, number, number], p3: [1.75, 0.6, 0.1] as [number, number, number] };

export const Podium: React.FC = () => {
  const nums = useMemo(
    () =>
      ["1", "2", "3"].map((n) =>
        textTex(256, 256, (g) => {
          g.fillStyle = "#ffffff";
          g.font = '210px "BR Anton", Impact, sans-serif';
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(n, 128, 140);
        }),
      ),
    [],
  );
  const steps: [number, number, number][] = [
    [PODIUM.p1[0], PODIUM.p1[1], 0],
    [PODIUM.p2[0], PODIUM.p2[1], 1],
    [PODIUM.p3[0], PODIUM.p3[1], 2],
  ];
  return (
    <>
      <SkyGradient top="#1b2140" bottom="#3a2e5c" />
      <GoldenHourLights shadowSize={10} sunDir={[0.2, 0.85, 0.7]} center={[0, 1, 0]} />
      <Ground color="#2a2d36" size={200} />
      {/* backdrop */}
      <Box size={[9, 5.2, 0.3]} at={[0, 2.6, -1.4]} color="#14182e" />
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-4 + i, 4.9, -1.2]}>
          <sphereGeometry args={[0.12, 8, 6]} />
          <meshStandardMaterial color="#fff3c4" emissive="#ffd86b" emissiveIntensity={3} toneMapped={false} />
        </mesh>
      ))}
      {steps.map(([x, h, n]) => (
        <group key={n}>
          <Box size={[1.7, h, 1.5]} at={[x, h / 2, n === 0 ? 0 : 0.1]} color={["#e8c35a", "#c9cfd8", "#c98a4e"][n]} />
          <mesh position={[x, h / 2, (n === 0 ? 0 : 0.1) + 0.76]}>
            <planeGeometry args={[0.6, 0.6]} />
            <meshStandardMaterial map={nums[n]} transparent roughness={0.8} />
          </mesh>
        </group>
      ))}
    </>
  );
};

/** A red flag on a pole, cloth rippling. Pole base at `at`. */
export const RedFlag: React.FC<{ at: [number, number, number]; t: number; rotY?: number }> = ({ at, t, rotY = 0 }) => {
  const red = useMemo(() => flatMat("#e0141e", 0.7), []);
  const pole = useMemo(() => flatMat("#d9dbe0", 0.4, { metalness: 0.3 }), []);
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <mesh material={pole} position={[0, 2, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 4, 8]} />
      </mesh>
      {Array.from({ length: 10 }).map((_, i) => {
        const x = 0.06 + i * 0.22;
        const w = Math.sin(t * 9 - i * 0.7) * 0.12 * (i / 9);
        const yaw = Math.cos(t * 9 - i * 0.7) * 0.35 * (i / 9);
        return (
          <mesh key={i} material={red} position={[x, 3.35 - (i / 9) * 0.12, w]} rotation={[0, yaw, 0]} castShadow>
            <boxGeometry args={[0.23, 1.2, 0.03]} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Lando's bottle slam: the base hits the floor, the cork shoots up and a champagne geyser erupts out of the
 * neck, arcing over toward `toward` (horizontal drift, units/s) and raining down. `t` = seconds since the slam.
 * Deterministic: every droplet is a closed-form ballistic path from its own launch time.
 */
export const Geyser: React.FC<{ mouth: [number, number, number]; t: number; toward?: [number, number]; n?: number; emit?: number; floor?: number }> = ({ mouth, t, toward = [0.8, -0.4], n = 140, emit = 1.6, floor = 0 }) => {
  if (t < 0) return null;
  const G = 7.5;
  const cork = Math.min(t, 1.4);
  const corkY = mouth[1] + 9 * cork - 0.5 * G * cork * cork;
  return (
    <>
      {corkY > floor && (
        <mesh position={[mouth[0] + cork * 0.6, corkY, mouth[2] - cork * 0.2]} rotation={[t * 14, t * 9, 0]}>
          <cylinderGeometry args={[0.05, 0.04, 0.09, 8]} />
          <meshStandardMaterial color="#c9a46a" roughness={0.8} flatShading />
        </mesh>
      )}
      {Array.from({ length: n }).map((_, i) => {
        const te = (i / n) * emit;
        const a = t - te;
        if (a < 0) return null;
        // early drops shoot straight up hardest, later ones lean over toward you
        const lean = Math.min(1, te / emit + 0.25);
        const vy = 5.2 + rand(i + 1) * 2.4 - te * 0.8;
        const vx = toward[0] * lean + (rand(i + 2) - 0.5) * 0.9;
        const vz = toward[1] * lean + (rand(i + 3) - 0.5) * 0.9;
        const y = mouth[1] + vy * a - 0.5 * G * a * a;
        if (y < floor || a > 2.4) return null;
        const big = i % 4 === 0;
        return (
          <mesh key={i} position={[mouth[0] + vx * a, y, mouth[2] + vz * a]} scale={(big ? 0.09 : 0.045) + rand(i + 5) * 0.05 + Math.min(a, 0.6) * 0.05}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 3 ? "#fff6cf" : "#ffe27a"} emissive="#fff0b0" emissiveIntensity={0.55} transparent opacity={0.9} flatShading />
          </mesh>
        );
      })}
      {/* foam boiling out of the neck while it erupts */}
      {t < emit + 0.4 &&
        Array.from({ length: 8 }).map((_, i) => (
          <mesh key={`m${i}`} position={[mouth[0] + (rand(i + 40) - 0.5) * 0.12, mouth[1] + 0.05 + ((t * 3 + i / 8) % 1) * 0.5, mouth[2] + (rand(i + 41) - 0.5) * 0.12]} scale={0.07 + rand(i + 42) * 0.05}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#fffbe9" roughness={1} flatShading />
          </mesh>
        ))}
    </>
  );
};

/** Puddle-ring of foam where the bottle hit; grows over `k` 0..1. */
export const FoamRing: React.FC<{ at: [number, number, number]; k: number }> = ({ at, k }) => (
  <group position={at}>
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2 + rand(i) * 0.4;
      const r = 0.12 + k * (0.25 + rand(i + 7) * 0.25);
      return (
        <mesh key={i} position={[Math.cos(a) * r, 0.03 + k * 0.05, Math.sin(a) * r]} scale={0.06 + k * 0.06}>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#fffbe9" roughness={1} flatShading />
        </mesh>
      );
    })}
  </group>
);

/** Stack of four slick tyres to sit on. */
export const TyreStack: React.FC<{ at: [number, number, number] }> = ({ at }) => {
  const rub = useMemo(() => flatMat("#1a1c20", 0.9), []);
  const band = useMemo(() => flatMat("#ffd23a", 0.6), []);
  return (
    <group position={at}>
      {[0, 1].map((i) => (
        <group key={i} position={[0, 0.13 + i * 0.26, 0]}>
          <mesh material={rub} castShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.25, 16]} />
          </mesh>
          <mesh material={band} position={[0, 0.126, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.24, 0.29, 16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
