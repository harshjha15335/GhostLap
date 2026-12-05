import React, { useMemo } from "react";
import * as THREE from "three";
import { getCarGeometry, type MatKey, type PartKey } from "./carGeometry";
import { PAL } from "../theme";

/**
 * Low-poly F1 car for the brain-rot reel. Geometry is GhostLap's own procedural car
 * (carGeometry.ts, ported read-only), at the "low" detail level and flat-shaded so it reads
 * as faceted low-poly. Team colour only: no team, sponsor, tyre, F1 or FIA marks. Race number on
 * the nose and both sides of the engine cover. The driver appears only as a helmet.
 */

export interface LowPolyCarProps {
  color: string;
  number: number;
  helmet: string;
  helmetStripe?: string;
  /** brake/hazard lights on (blink handled by the caller) */
  hazards?: boolean;
  /** extra: yellow "STINKY" air freshener hanging from the halo (STR18 only) */
  stinky?: boolean;
  /** extra: front-left wheel wobble angle in radians */
  wobble?: number;
  /** wheel spin angle (radians) */
  spin?: number;
  position?: [number, number, number];
  rotationY?: number;
  /** extra roll/pitch for spins and contact */
  tilt?: [number, number];
}

const PARTS: PartKey[] = ["frontWing", "monocoque", "floor", "sidepodR", "sidepodL", "gearbox", "rearWing"];

const numberTexCache = new Map<string, THREE.CanvasTexture>();
function numberTexture(n: number, bg: string) {
  const key = `${n}-${bg}`;
  const hit = numberTexCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(6, 6, 244, 180, 34);
  g.fill();
  g.fillStyle = "#ffffff";
  g.font = '140px "BR Anton", Impact, sans-serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(String(n), 128, 104);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  numberTexCache.set(key, t);
  return t;
}

let stinkyTex: THREE.CanvasTexture | null = null;
function stinkyTexture() {
  if (stinkyTex) return stinkyTex;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#FFE14A";
  g.beginPath();
  g.moveTo(64, 6);
  for (const [x, y] of [[100, 70], [82, 70], [118, 140], [92, 140], [124, 214], [72, 214], [72, 250], [56, 250], [56, 214], [4, 214], [36, 140], [10, 140], [46, 70], [28, 70]]) g.lineTo(x, y);
  g.closePath();
  g.fill();
  g.save();
  g.translate(64, 150);
  g.rotate(-Math.PI / 2);
  g.fillStyle = "#111";
  g.font = '34px "BR Anton", Impact, sans-serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("STINKY", 0, 0);
  g.restore();
  stinkyTex = new THREE.CanvasTexture(c);
  stinkyTex.colorSpace = THREE.SRGBColorSpace;
  return stinkyTex;
}

function useMaterials(color: string) {
  return useMemo(() => {
    const flat = (c: string, rough = 0.55, metal = 0.05) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, flatShading: true });
    const m: Record<MatKey, THREE.Material> = {
      body: flat(color, 0.42, 0.1),
      carbon: flat(PAL.carbon, 0.6),
      tyre: flat(PAL.tyre, 0.9),
      metal: flat("#9aa0a8", 0.35, 0.6),
      ring: flat("#2a2d33", 0.6),
      ersCore: flat("#2a2d33", 0.6),
      ersWarn: flat("#2a2d33", 0.6),
    };
    return m;
  }, [color]);
}

export const LowPolyCar: React.FC<LowPolyCarProps> = ({
  color,
  number,
  helmet,
  helmetStripe = "#ffffff",
  hazards = false,
  stinky = false,
  wobble = 0,
  position = [0, 0, 0],
  rotationY = 0,
  tilt = [0, 0],
}) => {
  const geo = useMemo(() => getCarGeometry("low"), []);
  const mats = useMaterials(color);
  const numMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: numberTexture(number, "#0b0d11"),
        roughness: 0.5,
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    [number],
  );
  const helmetMat = useMemo(() => new THREE.MeshStandardMaterial({ color: helmet, roughness: 0.3, flatShading: true }), [helmet]);
  const stripeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: helmetStripe, roughness: 0.3, flatShading: true }), [helmetStripe]);
  const visorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#101318", roughness: 0.15, metalness: 0.3, flatShading: true }), []);
  const lightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: hazards ? "#ff3b2f" : "#3a0d0b",
        emissive: hazards ? "#ff2a1a" : "#000000",
        emissiveIntensity: hazards ? 3 : 0,
        toneMapped: !hazards,
      }),
    [hazards],
  );

  return (
    <group position={position} rotation={[tilt[0], rotationY, tilt[1]]}>
      {PARTS.map((p) =>
        geo[p].map((m, i) => (
          <mesh
            key={`${p}-${i}`}
            geometry={m.geo}
            material={mats[m.mat]}
            castShadow
            receiveShadow
            // front-left wheel lives in the frontWing/monocoque assemblies; wobble is applied to the whole nose subtly
            rotation={p === "frontWing" && wobble ? [0, 0, wobble * 0.15] : undefined}
          />
        )),
      )}
      {/* race number: nose + both engine-cover flanks */}
      <mesh material={numMat} position={[0, 0.548, 1.4]} rotation={[-Math.PI / 2 + 0.2, 0, 0]} scale={[0.3, 0.225, 1]}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} material={numMat} position={[s * 0.21, 0.82, -0.75]} rotation={[0, (s * Math.PI) / 2, 0]} scale={[0.38, 0.285, 1]}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}
      {/* helmet: low-poly icosahedron + stripe + visor */}
      <group position={[0, 0.66, 0.42]}>
        <mesh material={helmetMat} castShadow scale={[0.15, 0.155, 0.17]}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
        <mesh material={stripeMat} position={[0, 0.02, 0]} scale={[0.04, 0.162, 0.176]}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
        <mesh material={visorMat} position={[0, 0.0, 0.11]} rotation={[0.15, 0, 0]} scale={[0.115, 0.05, 0.07]}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      </group>
      {/* rain light (centre) + hazard pair on the rear wing endplates */}
      <mesh material={lightMat} position={[0, 0.42, -2.42]}>
        <boxGeometry args={[0.12, 0.05, 0.03]} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={`hz${s}`} material={lightMat} position={[s * 0.5, 0.78, -2.5]}>
          <boxGeometry args={[0.05, 0.12, 0.03]} />
        </mesh>
      ))}
      {stinky && (
        <group position={[0, 0.92, 0.72]} rotation={[0, 0, wobble * 1.4]}>
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.12, 4]} />
            <meshStandardMaterial color="#f5f5f5" />
          </mesh>
          <mesh position={[0, -0.22, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.13, 0.26]} />
            <meshStandardMaterial map={stinkyTexture()} transparent side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
};
