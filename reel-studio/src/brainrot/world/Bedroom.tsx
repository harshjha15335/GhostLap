import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, flatMat } from "./primitives";

/**
 * BEDROOM and THE FAN (bible.md §2–3). The Fan is fictional and built from primitives:
 * low-poly teen, slim, oversized Aston-green #229971 hoodie with a big white "18" on the back,
 * dark-grey joggers, white socks, messy dark-brown hair, flat face with two dot eyes, wired
 * white earphones, phone in hand.
 */

const GREEN = "#229971";
const SKIN = "#e8b48f";

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export interface FanPose {
  /** head nod angle (radians), + = chin down */
  nod?: number;
  /** torso lean back (radians), used for lying down */
  lean?: number;
  /** right arm raise 0..1 (phone up to face) */
  phoneUp?: number;
  /** eyes closed */
  asleep?: boolean;
  /** phone screen glow 0..1 */
  screen?: number;
  /** a texture shown on the phone screen */
  screenTex?: THREE.Texture | null;
}

export const Fan: React.FC<FanPose & { position?: [number, number, number]; rotationY?: number; scale?: number }> = ({
  nod = 0,
  lean = 0,
  phoneUp = 0,
  asleep = false,
  screen = 0,
  screenTex = null,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 0.72,
}) => {
  const hoodie = useMemo(() => flatMat(GREEN, 0.85), []);
  const skin = useMemo(() => flatMat(SKIN, 0.7), []);
  const hair = useMemo(() => flatMat("#3b2618", 0.9), []);
  const jog = useMemo(() => flatMat("#3c3f46", 0.9), []);
  const sock = useMemo(() => flatMat("#f4f4f4", 0.9), []);
  const dark = useMemo(() => flatMat("#111", 0.5), []);
  const white = useMemo(() => flatMat("#f6f6f6", 0.5), []);
  const back18 = useMemo(
    () =>
      canvasTex(256, 256, (g) => {
        g.fillStyle = GREEN;
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = "#fff";
        g.font = '200px "BR Anton", Impact, sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("18", 128, 140);
      }),
    [],
  );
  const screenMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        map: screenTex ?? null,
        emissive: new THREE.Color("#ffffff"),
        emissiveMap: screenTex ?? null,
        emissiveIntensity: screen * 1.2,
        toneMapped: false,
      }),
    [screenTex, screen],
  );
  const armAngle = -0.4 - phoneUp * 1.9;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* legs (seated: thighs forward) */}
      {[-0.13, 0.13].map((x) => (
        <group key={x}>
          <mesh material={jog} position={[x, 0.5, 0.25]} castShadow>
            <boxGeometry args={[0.2, 0.2, 0.62]} />
          </mesh>
          <mesh material={jog} position={[x, 0.24, 0.55]} castShadow>
            <boxGeometry args={[0.18, 0.5, 0.18]} />
          </mesh>
          <mesh material={sock} position={[x, 0.03, 0.6]} castShadow>
            <boxGeometry args={[0.18, 0.08, 0.3]} />
          </mesh>
        </group>
      ))}
      {/* torso pivots at the hips */}
      <group position={[0, 0.55, 0]} rotation={[-lean, 0, 0]}>
        <mesh material={hoodie} position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.62, 0.74, 0.36]} />
        </mesh>
        {/* big white 18 on the back */}
        <mesh position={[0, 0.4, -0.185]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.5, 0.5]} />
          <meshStandardMaterial map={back18} roughness={0.9} />
        </mesh>
        {/* hood bunched at the neck */}
        <mesh material={hoodie} position={[0, 0.76, -0.08]} castShadow>
          <boxGeometry args={[0.5, 0.14, 0.3]} />
        </mesh>
        {/* left arm down, right arm holds the phone */}
        <mesh material={hoodie} position={[-0.38, 0.32, 0.02]} rotation={[-0.3, 0, 0.12]} castShadow>
          <boxGeometry args={[0.16, 0.66, 0.18]} />
        </mesh>
        <group position={[0.38, 0.62, 0]} rotation={[armAngle, 0, -0.1]}>
          <mesh material={hoodie} position={[0, -0.3, 0]} castShadow>
            <boxGeometry args={[0.16, 0.62, 0.18]} />
          </mesh>
          <mesh material={skin} position={[0, -0.64, 0]}>
            <boxGeometry args={[0.12, 0.1, 0.12]} />
          </mesh>
          {/* phone */}
          <group position={[0, -0.72, 0.04]} rotation={[Math.PI / 2 - 0.2, 0, 0]}>
            <mesh material={dark} castShadow>
              <boxGeometry args={[0.15, 0.3, 0.02]} />
            </mesh>
            <mesh material={screenMat} position={[0, 0, 0.011]}>
              <planeGeometry args={[0.13, 0.27]} />
            </mesh>
          </group>
        </group>
        {/* head pivots at the neck */}
        <group position={[0, 0.82, 0]} rotation={[nod, 0, 0]}>
          <mesh material={skin} position={[0, 0.22, 0]} castShadow>
            <icosahedronGeometry args={[0.24, 1]} />
          </mesh>
          {/* messy hair: chunky faceted tufts */}
          {[
            [0, 0.38, -0.02, 0.2],
            [-0.14, 0.34, 0.06, 0.13],
            [0.15, 0.35, 0.04, 0.14],
            [0.02, 0.33, 0.15, 0.12],
            [-0.1, 0.3, -0.14, 0.14],
            [0.12, 0.29, -0.13, 0.13],
          ].map(([x, y, z, r], i) => (
            <mesh key={i} material={hair} position={[x, y, z]} rotation={[i, i * 2, 0]} castShadow>
              <icosahedronGeometry args={[r, 0]} />
            </mesh>
          ))}
          {/* eyes: dots, or closed lines */}
          {[-0.08, 0.08].map((x) => (
            <mesh key={x} material={dark} position={[x, 0.24, 0.225]} scale={asleep ? [1, 0.25, 1] : [1, 1, 1]}>
              <boxGeometry args={[0.045, 0.05, 0.02]} />
            </mesh>
          ))}
          {/* wired earphones */}
          {[-0.24, 0.24].map((x) => (
            <mesh key={x} material={white} position={[x, 0.2, 0.02]}>
              <sphereGeometry args={[0.035, 6, 4]} />
            </mesh>
          ))}
          <mesh material={white} position={[0, -0.12, 0.1]} rotation={[0.3, 0, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.5, 4]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/** RGB strip colour cycling pink → cyan → purple. */
export function rgbAt(t: number) {
  const c = new THREE.Color();
  c.setHSL(((0.9 + t * 0.18) % 1 + 1) % 1, 0.95, 0.58);
  return c;
}

export const Bedroom: React.FC<{ t: number; tvTex?: THREE.Texture | null }> = ({ t, tvTex = null }) => {
  const wall = useMemo(() => flatMat("#2b3a6b", 0.95), []);
  const floor = useMemo(() => flatMat("#6b4a36", 0.9), []);
  const rgb = rgbAt(t);
  const poster = useMemo(
    () =>
      canvasTex(256, 360, (g) => {
        g.fillStyle = GREEN;
        g.fillRect(0, 0, 256, 360);
        g.fillStyle = "#fff";
        g.font = '260px "BR Anton", Impact, sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("18", 128, 196);
      }),
    [],
  );
  return (
    <group>
      {/* floor + two walls (corner) */}
      <mesh material={floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
      </mesh>
      <mesh material={wall} position={[0, 2, -2.2]} receiveShadow>
        <planeGeometry args={[12, 4]} />
      </mesh>
      <mesh material={wall} position={[-2.6, 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 4]} />
      </mesh>
      {/* RGB LED strip along the ceiling line, plus its coloured light */}
      <mesh position={[0, 3.6, -2.18]}>
        <boxGeometry args={[12, 0.06, 0.04]} />
        <meshStandardMaterial color={rgb} emissive={rgb} emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
      <mesh position={[-2.58, 3.6, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[12, 0.06, 0.04]} />
        <meshStandardMaterial color={rgb} emissive={rgb} emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
      <pointLight position={[-1, 3.2, -1.4]} color={rgb} intensity={14} distance={9} decay={1.6} />
      {/* window: deep night blue */}
      <mesh position={[1.6, 2.3, -2.19]}>
        <planeGeometry args={[1.3, 1.1]} />
        <meshStandardMaterial color="#14245a" emissive="#1b2f7a" emissiveIntensity={0.6} />
      </mesh>
      <Box size={[1.42, 0.08, 0.08]} at={[1.6, 1.72, -2.15]} color="#e9e4da" />
      {/* #18 poster */}
      <mesh position={[-0.6, 2.4, -2.18]}>
        <planeGeometry args={[0.9, 1.26]} />
        <meshStandardMaterial map={poster} roughness={0.8} />
      </mesh>
      {/* bed: frame, mattress, grey duvet, pillow */}
      <Box size={[1.6, 0.35, 2.4]} at={[0, 0.18, -0.8]} color="#5a4030" />
      <Box size={[1.5, 0.22, 2.3]} at={[0, 0.46, -0.8]} color="#e9e4da" />
      <Box size={[1.52, 0.12, 1.5]} at={[0, 0.62, -0.35]} color="#8d929c" />
      <Box size={[0.9, 0.16, 0.42]} at={[0, 0.66, -1.75]} color="#f4f1e8" />
      {/* desk shrine of #18 merch: cap, mini car, flag */}
      <Box size={[1.1, 0.06, 0.55]} at={[-1.95, 0.9, -1.6]} color="#7a5a43" />
      <Box size={[0.06, 0.88, 0.5]} at={[-2.45, 0.44, -1.6]} color="#7a5a43" />
      <Box size={[0.06, 0.88, 0.5]} at={[-1.45, 0.44, -1.6]} color="#7a5a43" />
      <mesh position={[-2.15, 1.0, -1.6]} castShadow>
        <sphereGeometry args={[0.13, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={GREEN} flatShading />
      </mesh>
      <Box size={[0.32, 0.08, 0.14]} at={[-1.8, 0.97, -1.55]} color={GREEN} />
      <mesh position={[-1.6, 1.15, -1.75]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.28, 0.18]} />
        <meshStandardMaterial color={GREEN} side={THREE.DoubleSide} />
      </mesh>
      <Box size={[0.015, 0.4, 0.015]} at={[-1.74, 1.1, -1.75]} color="#ddd" />
      {/* dresser + TV */}
      <Box size={[1.2, 0.8, 0.5]} at={[1.7, 0.4, -1.8]} color="#7a5a43" />
      <Box size={[1.25, 0.72, 0.06]} at={[1.7, 1.2, -1.85]} color="#111" />
      <mesh position={[1.7, 1.2, -1.815]}>
        <planeGeometry args={[1.15, 0.64]} />
        <meshStandardMaterial color="#fff" map={tvTex} emissive="#fff" emissiveMap={tvTex} emissiveIntensity={tvTex ? 0.9 : 0} toneMapped={false} />
      </mesh>
      {/* warm practical lamp */}
      <pointLight position={[1.0, 2.6, 1.2]} color="#ffcf9a" intensity={9} distance={8} decay={1.6} castShadow />
    </group>
  );
};
