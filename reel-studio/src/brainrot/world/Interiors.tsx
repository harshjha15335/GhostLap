import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, flatMat } from "./primitives";

/**
 * PITWALL and STEWARDS (bible.md §2–3). Figures are generic low-poly adults with flat faces
 * (dot eyes); no badges, team or FIA logos.
 */

const SKINS = ["#f1c7a5", "#c48a63", "#8d5a3b", "#e8b48f"];

/** Generic seated/standing figure from the chest up. `headYaw` turns the head (radians). */
export const Figure: React.FC<{
  at: [number, number, number];
  shirt: string;
  jacket?: string;
  skin?: number;
  headYaw?: number;
  headset?: boolean;
  armUp?: number;
  rotY?: number;
}> = ({ at, shirt, jacket, skin = 0, headYaw = 0, headset = false, armUp = 0, rotY = 0 }) => {
  const s = useMemo(() => flatMat(SKINS[skin % SKINS.length], 0.7), [skin]);
  const body = useMemo(() => flatMat(jacket ?? shirt, 0.85), [jacket, shirt]);
  const inner = useMemo(() => flatMat(shirt, 0.85), [shirt]);
  const dark = useMemo(() => flatMat("#15171b", 0.5), []);
  const hair = useMemo(() => flatMat(["#2a1a10", "#3b2618", "#6b4a2a", "#1a1a1a"][skin % 4], 0.9), [skin]);
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <mesh material={body} position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.62, 0.9, 0.36]} />
      </mesh>
      {jacket && (
        <mesh material={inner} position={[0, 0.62, 0.183]}>
          <boxGeometry args={[0.2, 0.5, 0.01]} />
        </mesh>
      )}
      {/* arms; the right one can raise (stamp / gavel) */}
      <mesh material={body} position={[-0.38, 0.45, 0.06]} rotation={[-0.5, 0, 0.1]} castShadow>
        <boxGeometry args={[0.16, 0.7, 0.18]} />
      </mesh>
      <group position={[0.38, 0.8, 0]} rotation={[-0.5 - armUp * 1.6, 0, -0.1]}>
        <mesh material={body} position={[0, -0.32, 0]} castShadow>
          <boxGeometry args={[0.16, 0.66, 0.18]} />
        </mesh>
        <mesh material={s} position={[0, -0.68, 0]}>
          <boxGeometry args={[0.12, 0.1, 0.12]} />
        </mesh>
      </group>
      <group position={[0, 0.98, 0]} rotation={[0, headYaw, 0]}>
        <mesh material={s} position={[0, 0.2, 0]} castShadow>
          <icosahedronGeometry args={[0.22, 1]} />
        </mesh>
        <mesh material={hair} position={[0, 0.34, -0.04]} scale={[1, 0.55, 1]}>
          <icosahedronGeometry args={[0.22, 1]} />
        </mesh>
        {[-0.075, 0.075].map((x) => (
          <mesh key={x} material={dark} position={[x, 0.22, 0.205]}>
            <boxGeometry args={[0.04, 0.045, 0.02]} />
          </mesh>
        ))}
        {headset && (
          <>
            <mesh material={dark} position={[0, 0.36, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.24, 0.025, 4, 12, Math.PI]} />
            </mesh>
            {[-0.24, 0.24].map((x) => (
              <mesh key={x} material={dark} position={[x, 0.2, 0]}>
                <boxGeometry args={[0.08, 0.16, 0.14]} />
              </mesh>
            ))}
          </>
        )}
      </group>
    </group>
  );
};

/** Ferrari-red pit-wall gantry: bench, 4 monitors with abstract graphs, 4 strategists. */
export const PitWall: React.FC<{ headYaw: number; t: number; colors?: { base: string; roof: string; post: string; shirt: string }; crew?: number[] }> = ({
  headYaw,
  t,
  colors = { base: "#b3101e", roof: "#d01222", post: "#8c0c17", shirt: "#d01222" },
  crew = [-3, -1, 1, 3],
}) => {
  const screenTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0b1020";
    g.fillRect(0, 0, 256, 160);
    g.strokeStyle = "#39d0ff";
    g.lineWidth = 4;
    g.beginPath();
    for (let x = 0; x <= 256; x += 8) g.lineTo(x, 90 + Math.sin(x * 0.07) * 30 + Math.cos(x * 0.19) * 12);
    g.stroke();
    g.fillStyle = "#ff2e93";
    [20, 60, 100, 140, 180, 220].forEach((x, i) => g.fillRect(x, 140 - i * 9, 22, 10 + i * 9));
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, []);
  return (
    <group>
      {/* gantry: red frame + roof */}
      <Box size={[9, 0.5, 2.2]} at={[0, 0.25, 0]} color={colors.base} />
      <Box size={[9, 0.12, 2.6]} at={[0, 3.3, 0]} color={colors.roof} />
      {[-4.3, 4.3].map((x) => (
        <Box key={x} size={[0.2, 3.1, 0.2]} at={[x, 1.75, -0.9]} color={colors.post} />
      ))}
      {/* desk + monitors */}
      <Box size={[8.4, 0.12, 1.0]} at={[0, 1.2, -0.6]} color="#2b2e33" />
      {[-3, -1, 1, 3].map((x) => (
        <group key={x}>
          <Box size={[1.5, 0.95, 0.08]} at={[x, 1.9, -0.95]} color="#111" />
          <mesh position={[x, 1.9, -0.905]}>
            <planeGeometry args={[1.4, 0.85]} />
            <meshStandardMaterial map={screenTex} emissive="#ffffff" emissiveMap={screenTex} emissiveIntensity={0.9} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* strategists: plain red shirts, black headsets, heads turn in sync */}
      {crew.map((x, i) => (
        <Figure key={x} at={[x, 0.5, 0.15]} shirt={colors.shirt} skin={i} headset headYaw={headYaw + Math.sin(t * 2 + i) * 0.03} rotY={Math.PI} />
      ))}
    </group>
  );
};

/** Beige stewards' office: wood desk, gavel, red stamp, papers, clock, a steward. */
export const StewardsOffice: React.FC<{ armUp?: number }> = ({ armUp = 0 }) => {
  const wall = useMemo(() => flatMat("#e6dcc6", 0.95), []);
  const floor = useMemo(() => flatMat("#8a8f98", 0.9), []);
  return (
    <group>
      <mesh material={floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
      </mesh>
      <mesh material={wall} position={[0, 2.5, -2]} receiveShadow>
        <planeGeometry args={[14, 5]} />
      </mesh>
      {/* clock */}
      <mesh position={[1.8, 3.2, -1.98]}>
        <circleGeometry args={[0.4, 24]} />
        <meshStandardMaterial color="#fbfbf6" />
      </mesh>
      <Box size={[0.04, 0.3, 0.02]} at={[1.8, 3.3, -1.96]} color="#111" cast={false} />
      <Box size={[0.22, 0.04, 0.02]} at={[1.9, 3.2, -1.96]} color="#111" cast={false} />
      {/* steward behind the desk */}
      <Figure at={[0, 0.55, -0.7]} shirt="#ffffff" jacket="#1d2a4a" skin={3} armUp={armUp} />
      {/* desk */}
      <Box size={[3.4, 0.12, 1.4]} at={[0, 1.15, 0]} color="#8a5a3a" />
      <Box size={[3.4, 1.1, 0.1]} at={[0, 0.55, 0.65]} color="#7a4e32" />
      {/* papers, gavel, stamp */}
      <Box size={[0.8, 0.01, 1.0]} at={[-0.4, 1.22, 0.1]} color="#f6f1e4" cast={false} />
      <Box size={[0.7, 0.01, 0.9]} at={[-0.35, 1.23, 0.15]} color="#fffaf0" cast={false} />
      <group position={[1.1, 1.3, 0.1]} rotation={[0, 0.4, 0]}>
        <Box size={[0.5, 0.14, 0.14]} at={[0, 0, 0]} color="#5a3420" />
        <Box size={[0.06, 0.06, 0.6]} at={[0, -0.02, 0.32]} color="#6b4026" />
      </group>
      <Box size={[0.3, 0.12, 0.3]} at={[0.5, 1.28, -0.2]} color="#d6262f" />
      <Box size={[0.08, 0.2, 0.08]} at={[0.5, 1.44, -0.2]} color="#3a2a20" />
      <pointLight position={[0, 4.4, 1.5]} color="#eef5ff" intensity={18} distance={10} decay={1.5} castShadow />
      <hemisphereLight args={["#f4f8ff", "#8a8070", 0.9]} />
    </group>
  );
};
