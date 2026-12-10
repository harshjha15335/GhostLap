import React, { useMemo } from "react";
import * as THREE from "three";
import { Billboard } from "@react-three/drei";
import { Box, flatMat } from "../world/primitives";
import { driver } from "../theme";
import { Runner, type RunnerProps } from "../ep3/Runner";

/**
 * Shared set pieces for reels 5 (REAL JOBS) and 6 (TEAM PRINCIPAL FOR A DAY), from the same low-poly
 * primitives as reels 1–4. Generic shapes only: no brand marks, no likenesses (name tags say who is who).
 */

export type V3 = [number, number, number];
export const H = Math.PI / 2; // facing +x
export const S = 0.75; // people scale next to cars (as in reels 3–4)
export const HEAD_Y = 2.1 * S;
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Canvas texture helper (sRGB, crisp). */
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ------------------------------------------------ people ------------------------------------------------ */

const kit = (code: Parameters<typeof driver>[0], hair: string, skin: string, cap?: string): RunnerProps => {
  const c = driver(code).color;
  return { legs: "skin", scale: S, top: c, trousers: c, cap: cap ?? c, hair, skin };
};
export const PEOPLE = {
  max: kit("VER", "#3a2716", "#e8b896", "#1b2a52"),
  alonso: kit("ALO", "#1d1410", "#d9a27a", "#cedc00"),
  leclerc: kit("LEC", "#4a3020", "#e6b08a", "#ffd23f"),
  russell: { ...kit("RUS", "#5a3a22", "#eab995", "#16181c"), top: "#16181c", trousers: "#16181c" } as RunnerProps,
  lance: kit("STR", "#2a1a10", "#e8b48f", "#cedc00"),
  you: { legs: "skin", scale: S, top: "#2b2f6b", trousers: "#22252b", cap: "#FF3EA5", hair: "#3b2a1c", skin: "#d9a27a" } as RunnerProps,
};
export const civ = (i: number, extra: Partial<RunnerProps> = {}): RunnerProps => {
  const tops = ["#e0b04a", "#4a90d9", "#8c5bd6", "#3fae6a", "#e86a4a", "#5b6677", "#d94a8c", "#2f8f8f"];
  const hairs = ["#2a1a10", "#6b4423", "#111", "#b98a4a", "#3b2a1c"];
  const skins = ["#e8b48f", "#c98b62", "#8d5a3b", "#f0c9a6", "#b07850"];
  return { legs: "skin", scale: S, top: tops[i % 8], trousers: i % 2 ? "#2a3550" : "#3a3a40", hair: hairs[i % 5], skin: skins[(i * 3) % 5], ...extra };
};

/** A name tag over someone's head: compact card sized to its text, drawn on top. */
export const NameTag: React.FC<{ at: V3; text: string; sub?: string; color: string; k?: number; w?: number; dy?: number }> = ({ at, text, sub, color, k = 1, w = 0.5, dy = 0.45 }) => {
  const tex = useMemo(() => {
    const h = sub ? 300 : 220;
    const t = canvasTex(512, h, (g) => {
      g.fillStyle = "#0b0d11";
      g.beginPath();
      g.roundRect(8, 8, 496, h - 16, 44);
      g.fill();
      g.lineWidth = 12;
      g.strokeStyle = "#ffffff";
      g.stroke();
      g.fillStyle = color;
      g.fillRect(8, h - 34, 496, 18);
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
    });
    return { t, aspect: h / 512 };
  }, [text, sub, color]);
  if (k <= 0) return null;
  const pop = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.25 : 1;
  return (
    <Billboard position={[at[0], at[1] + HEAD_Y + dy, at[2]]}>
      <mesh scale={k * pop} renderOrder={10}>
        <planeGeometry args={[w, w * tex.aspect]} />
        <meshBasicMaterial map={tex.t} transparent toneMapped={false} depthTest={false} />
      </mesh>
    </Billboard>
  );
};

/* ------------------------------------------------- props ------------------------------------------------- */

/** A flat sign board with text, facing -z (towards a camera that looks +z). */
export const Sign: React.FC<{ at: V3; text: string; w?: number; bg?: string; fg?: string; rotY?: number }> = ({ at, text, w = 3, bg = "#ffffff", fg = "#111111", rotY = Math.PI }) => {
  const tex = useMemo(
    () =>
      canvasTex(1024, 256, (g) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, 1024, 256);
        g.lineWidth = 20;
        g.strokeStyle = "#111";
        g.strokeRect(10, 10, 1004, 236);
        g.fillStyle = fg;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = '150px "BR Anton", Impact, sans-serif';
        g.fillText(text, 512, 136, 940);
      }),
    [text, bg, fg],
  );
  return (
    <mesh position={at} rotation={[0, rotY, 0]}>
      <planeGeometry args={[w, w / 4]} />
      <meshStandardMaterial map={tex} roughness={0.7} />
    </mesh>
  );
};

const Wheel: React.FC<{ at: V3; r?: number; w?: number; spin?: number }> = ({ at, r = 0.32, w = 0.22, spin = 0 }) => {
  const m = useMemo(() => flatMat("#15171b", 0.8), []);
  return (
    <mesh position={at} rotation={[Math.PI / 2, 0, spin]} material={m} castShadow>
      <cylinderGeometry args={[r, r, w, 14]} />
    </mesh>
  );
};

/** A loose tyre lying flat (or standing with `stand`). */
export const LooseTyre: React.FC<{ at: V3; stand?: boolean }> = ({ at, stand }) => {
  const m = useMemo(() => flatMat("#15171b", 0.8), []);
  const rim = useMemo(() => flatMat("#c9ccd1", 0.4, { metalness: 0.4 }), []);
  return (
    <group position={at} rotation={stand ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
      <mesh material={m} position={[0, 0.17, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.34, 16]} />
      </mesh>
      <mesh material={rim} position={[0, 0.345, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.02, 12]} />
      </mesh>
    </group>
  );
};

/** A small hatchback road car facing +x (rotate with rotationY). */
export const RoadCar: React.FC<{ position?: V3; rotationY?: number; color?: string; tilt?: [number, number]; spin?: number; lPlate?: boolean }> = ({ position = [0, 0, 0], rotationY = H, color = "#d94a4a", tilt = [0, 0], spin = 0, lPlate }) => (
  <group position={position} rotation={[0, rotationY - H, 0]}>
    <group rotation={[tilt[0], 0, tilt[1]]}>
      <Box size={[3.4, 0.62, 1.6]} at={[0, 0.55, 0]} color={color} />
      <Box size={[1.9, 0.55, 1.46]} at={[-0.25, 1.13, 0]} color={color} />
      <Box size={[1.7, 0.42, 1.5]} at={[-0.25, 1.13, 0]} color="#22303f" />
      <Box size={[0.08, 0.16, 0.4]} at={[1.71, 0.62, 0.52]} color="#fff3c4" />
      <Box size={[0.08, 0.16, 0.4]} at={[1.71, 0.62, -0.52]} color="#fff3c4" />
      {lPlate && <Box size={[0.06, 0.34, 0.34]} at={[1.73, 0.5, 0]} color="#ffffff" />}
      {lPlate && <Box size={[0.07, 0.24, 0.07]} at={[1.74, 0.5, 0]} color="#e0141e" />}
      <Wheel at={[1.1, 0.32, 0.8]} spin={spin} />
      <Wheel at={[1.1, 0.32, -0.8]} spin={spin} />
      <Wheel at={[-1.1, 0.32, 0.8]} spin={spin} />
      <Wheel at={[-1.1, 0.32, -0.8]} spin={spin} />
    </group>
  </group>
);

/** Delivery scooter facing +x with a pizza box on the back. Seat top at y 0.78. */
export const Scooter: React.FC<{ position?: V3; rotationY?: number; spin?: number; lean?: number }> = ({ position = [0, 0, 0], rotationY = H, spin = 0, lean = 0 }) => (
  <group position={position} rotation={[0, rotationY - H, 0]}>
    <group rotation={[lean, 0, 0]}>
      <Box size={[1.3, 0.2, 0.4]} at={[0, 0.42, 0]} color="#f2f2f2" />
      <Box size={[0.65, 0.22, 0.42]} at={[-0.2, 0.67, 0]} color="#1a1a1a" />
      <Box size={[0.18, 0.75, 0.36]} at={[0.6, 0.75, 0]} color="#e8402f" />
      <Box size={[0.06, 0.06, 0.8]} at={[0.62, 1.15, 0]} color="#1a1a1a" />
      <Box size={[0.6, 0.4, 0.6]} at={[-0.55, 1.0, 0]} color="#e8402f" />
      <Box size={[0.62, 0.06, 0.62]} at={[-0.55, 1.22, 0]} color="#ffffff" />
      <Wheel at={[0.62, 0.24, 0]} r={0.24} w={0.14} spin={spin} />
      <Wheel at={[-0.55, 0.24, 0]} r={0.24} w={0.14} spin={spin} />
    </group>
  </group>
);

/** Office desk with a laptop; the laptop screen faces -z. `screen` sets the screen colour. */
export const Desk: React.FC<{ at: V3; screen?: string; rotY?: number }> = ({ at, screen = "#2f6fdc", rotY = 0 }) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <Box size={[1.8, 0.08, 0.9]} at={[0, 0.78, 0]} color="#b8875a" />
    <Box size={[0.08, 0.76, 0.8]} at={[-0.82, 0.38, 0]} color="#8a6440" />
    <Box size={[0.08, 0.76, 0.8]} at={[0.82, 0.38, 0]} color="#8a6440" />
    <Box size={[0.7, 0.03, 0.45]} at={[0, 0.84, -0.05]} color="#3a3d44" />
    <group position={[0, 0.85, 0.17]} rotation={[0.25, 0, 0]}>
      <Box size={[0.7, 0.46, 0.03]} at={[0, 0.23, 0]} color="#3a3d44" />
      <mesh position={[0, 0.23, -0.02]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.62, 0.38]} />
        <meshStandardMaterial color={screen} emissive={screen} emissiveIntensity={0.9} />
      </mesh>
    </group>
  </group>
);

/** A wooden lectern (courtroom), front facing -z. */
export const Lectern: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <Box size={[0.9, 1.05, 0.6]} at={[0, 0.52, 0]} color="#7a4f2c" />
    <Box size={[1.0, 0.08, 0.7]} at={[0, 1.08, 0]} color="#5e3b20" />
  </group>
);

/** Valet podium with a key board behind it, front facing -z. */
export const ValetStand: React.FC<{ at: V3; keys: number }> = ({ at, keys }) => (
  <group position={at}>
    <Box size={[0.8, 1.0, 0.5]} at={[0, 0.5, 0]} color="#1f2a44" />
    <Box size={[1.8, 1.2, 0.08]} at={[0, 1.8, 0.8]} color="#e8e2d2" />
    {Array.from({ length: keys }).map((_, i) => (
      <Box key={i} size={[0.08, 0.16, 0.04]} at={[-0.75 + (i % 10) * 0.166, 2.25 - Math.floor(i / 10) * 0.28, 0.74]} color={["#e0b04a", "#c9ccd1", "#e0141e", "#3a7bd5"][i % 4]} />
    ))}
  </group>
);

/** Vending machine (front facing -z) with tiny drivers behind the glass. `drop` 0..1 hops the first one out onto the ledge. */
export const VendingMachine: React.FC<{ at: V3; drop?: number; tiny: RunnerProps[] }> = ({ at, drop = 0, tiny }) => {
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#bfe4ff", transparent: true, opacity: 0.18, roughness: 0.05 }), []);
  const SH = [0.8, 1.27, 1.74];
  return (
    <group position={at}>
      <Box size={[1.6, 2.6, 0.1]} at={[0, 1.3, 0.55]} color="#8f1a20" />
      <Box size={[0.1, 2.6, 1.0]} at={[-0.75, 1.3, 0.1]} color="#d6262f" />
      <Box size={[0.36, 2.6, 1.0]} at={[0.62, 1.3, 0.1]} color="#d6262f" />
      <Box size={[1.6, 0.34, 1.0]} at={[0, 2.43, 0.1]} color="#d6262f" />
      <Box size={[1.6, 0.72, 1.0]} at={[0, 0.36, 0.1]} color="#d6262f" />
      <Box size={[1.0, 0.26, 0.06]} at={[-0.12, 0.36, -0.41]} color="#111" />
      <Box size={[0.2, 0.5, 0.04]} at={[0.62, 1.55, -0.41]} color="#222" />
      <Box size={[0.12, 0.06, 0.05]} at={[0.62, 1.2, -0.42]} color="#c9ccd1" />
      {SH.map((y) => (
        <Box key={y} size={[1.15, 0.04, 0.7]} at={[-0.12, y - 0.02, 0.1]} color="#e8e8e8" />
      ))}
      {tiny.map((p, i) => {
        const r = Math.floor(i / 3);
        const isDrop = i === 0;
        const y = isDrop ? SH[0] - drop * 0.06 + Math.sin(drop * Math.PI) * 0.35 : SH[Math.min(2, r)];
        const z = isDrop ? -0.05 - drop * 0.6 : 0;
        return <Runner key={i} {...p} scale={0.2} position={[-0.5 + (i % 3) * 0.36, y, z]} rotationY={Math.PI} />;
      })}
      <mesh position={[-0.12, 1.5, -0.41]} material={glass}>
        <planeGeometry args={[1.18, 1.5]} />
      </mesh>
    </group>
  );
};

/** Duct tape wrapped round a car facing +x at `at`: `n` bands appear in order with `k` 0..1, hugging the body. */
export const DuctTape: React.FC<{ at: V3; n?: number; k?: number }> = ({ at, n = 9, k = 1 }) => {
  const shown = Math.round(n * k);
  return (
    <group position={at}>
      {Array.from({ length: shown }).map((_, i) => {
        const x = -1.9 + (i / Math.max(1, n - 1)) * 4.1;
        const r = ((i * 37) % 11) * 0.03 - 0.15;
        const [w, h, y] = x > 1.3 ? [0.42, 0.26, 0.36] : x > -1.4 ? [1.45, 0.42, 0.42] : [0.95, 0.5, 0.5];
        return (
          <group key={i} position={[x, y, 0]} rotation={[0, 0, r]}>
            <Box size={[0.13, h, w]} at={[0, 0, 0]} color={i % 3 === 1 ? "#a9adb3" : "#c3c7cc"} />
          </group>
        );
      })}
    </group>
  );
};

/** A big glowing data monitor on a stand, screen facing -z. */
export const Monitor: React.FC<{ at: V3; color?: string }> = ({ at, color = "#36d6ff" }) => (
  <group position={at}>
    <Box size={[0.08, 1.2, 0.08]} at={[0, 0.6, 0]} color="#222" />
    <Box size={[1.3, 0.8, 0.08]} at={[0, 1.5, 0]} color="#1a1a1a" />
    <mesh position={[0, 1.5, -0.05]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[1.18, 0.68]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
    </mesh>
  </group>
);
