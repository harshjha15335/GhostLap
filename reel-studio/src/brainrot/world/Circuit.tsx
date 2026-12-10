import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Building, Ground, GroundText, Kerb, SkyGradient, Tree, GoldenHourLights, flatMat, rand } from "./primitives";
import { PAL } from "../theme";

/**
 * CIRCUIT (bible.md §3): a made-up city street circuit at golden hour. The race runs along +x
 * (left → right in side shots, bible rule 5). Track centre z = 0, 14 m wide; walls with blank
 * pastel wraps (no text); low-poly pastel buildings and trees behind the fence.
 */
export const TRACK_HALF = 7;
const WRAPS = ["#f6b2c9", "#a9d8f2", "#ffe08a", "#b9e6b0", "#d9c7f3"];

export const CityStraight: React.FC<{ from?: number; to?: number; sunDir?: [number, number, number]; center?: [number, number, number]; pitLane?: boolean }> = ({
  from = -120,
  to = 160,
  sunDir = [-0.5, 0.55, 0.45],
  center = [0, 0, 0],
  pitLane = false,
}) => {
  const len = to - from;
  const mid = (from + to) / 2;
  const n = Math.floor(len / 6);
  return (
    <>
      <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
      <GoldenHourLights shadowSize={34} sunDir={sunDir} center={center} />
      <Ground color={PAL.grass} size={600} />
      {/* asphalt + edge lines */}
      <Box size={[len, 0.04, TRACK_HALF * 2]} at={[mid, 0.02, 0]} color={PAL.asphalt} cast={false} />
      {[-1, 1].map((s) => (
        <Box key={s} size={[len, 0.05, 0.22]} at={[mid, 0.03, s * (TRACK_HALF - 0.4)]} color="#f4f1e8" cast={false} />
      ))}
      <Kerb at={[mid, 0, TRACK_HALF + 0.45]} n={Math.floor(len / 1.4)} block={1.4} />
      {/* walls + wraps both sides (near side z+ is open when pitLane, so the pit lane reads) */}
      {[-1, 1].map((s) =>
        s === 1 && pitLane ? null : (
          <group key={`w${s}`}>
            <Box size={[len, 1.1, 0.6]} at={[mid, 0.55, s * (TRACK_HALF + 1.6)]} color={PAL.concrete} />
            {Array.from({ length: n }).map((_, i) => (
              <Box key={i} size={[5.6, 1.0, 0.08]} at={[from + 3 + i * 6, 0.6, s * (TRACK_HALF + 1.6) - s * 0.33]} color={WRAPS[(i + (s > 0 ? 2 : 0)) % WRAPS.length]} cast={false} />
            ))}
            {/* debris fence posts */}
            {Array.from({ length: Math.floor(n / 2) }).map((_, i) => (
              <Box key={`p${i}`} size={[0.08, 3.2, 0.08]} at={[from + i * 12, 2.2, s * (TRACK_HALF + 1.9)]} color="#9aa0a8" />
            ))}
          </group>
        ),
      )}
      {/* buildings behind (far side) */}
      {Array.from({ length: Math.floor(len / 10) }).map((_, i) => (
        <Building
          key={`b${i}`}
          at={[from + 5 + i * 10, 0, -(TRACK_HALF + 9 + rand(i) * 6)]}
          size={[8, 7 + rand(i + 11) * 16, 7]}
          color={["#f2c6a0", "#e9e0c9", "#c9dbe9", "#f3d7e3", "#d8e8c8", "#f7e3b5"][i % 6]}
          seed={i + 3}
        />
      ))}
      {Array.from({ length: Math.floor(len / 14) }).map((_, i) => (
        <Tree key={`t${i}`} at={[from + 7 + i * 14, 0, -(TRACK_HALF + 4.5)]} s={1.2} kind={i % 2 ? "ball" : "pine"} color={i % 3 ? "#4f9a52" : "#5fae5a"} />
      ))}
      {/* near-side buildings far behind (only seen in reverse angles) */}
      {!pitLane &&
        Array.from({ length: Math.floor(len / 12) }).map((_, i) => (
          <Building key={`nb${i}`} at={[from + 6 + i * 12, 0, TRACK_HALF + 14 + rand(i + 40) * 6]} size={[9, 6 + rand(i + 50) * 10, 7]} color={["#e9e0c9", "#c9dbe9", "#f3d7e3"][i % 3]} seed={i + 30} rotY={Math.PI} />
        ))}
      {pitLane && <PitLane from={from} to={to} />}
    </>
  );
};

/** Pit lane on the near side (z+): wall gap, lane, painted boxes, garages, exit line + light. */
export const PitLane: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const len = to - from;
  const mid = (from + to) / 2;
  const garageCols = ["#00D7B6", "#229971", "#ED1131", "#4781D7", "#F47600", "#9C9FA2"];
  return (
    <group>
      {/* pit wall between track and lane */}
      <Box size={[len, 1.0, 0.5]} at={[mid, 0.5, TRACK_HALF + 1.4]} color={PAL.concrete} />
      <Box size={[len, 0.04, 6]} at={[mid, 0.02, TRACK_HALF + 5]} color="#6a6e76" cast={false} />
      <Box size={[len, 0.05, 0.18]} at={[mid, 0.03, TRACK_HALF + 2.2]} color="#f4f1e8" cast={false} />
      {/* painted boxes */}
      {Array.from({ length: 8 }).map((_, i) => (
        <Box key={i} size={[4.6, 0.045, 3.2]} at={[-20 + i * 7, 0.03, TRACK_HALF + 6]} color={i % 2 ? "#7c8088" : "#858a92"} cast={false} />
      ))}
      {/* garages */}
      {Array.from({ length: 8 }).map((_, i) => (
        <group key={`g${i}`}>
          <Box size={[6.6, 4.2, 0.4]} at={[-20 + i * 7, 2.1, TRACK_HALF + 10.2]} color="#c4c8cf" />
          <Box size={[5.2, 3.2, 0.1]} at={[-20 + i * 7, 1.6, TRACK_HALF + 9.95]} color="#3b3f46" />
          <Box size={[5.4, 0.35, 0.12]} at={[-20 + i * 7, 3.45, TRACK_HALF + 9.92]} color={garageCols[i % garageCols.length]} />
        </group>
      ))}
      {/* pit exit: white blend line, green light */}
      <Box size={[14, 0.05, 0.3]} at={[42, 0.03, TRACK_HALF + 1.2]} color="#f4f1e8" cast={false} />
      <Box size={[0.25, 2.4, 0.25]} at={[36, 1.2, TRACK_HALF + 8.6]} color="#2b2e33" />
      <mesh position={[36, 2.5, TRACK_HALF + 8.45]}>
        <sphereGeometry args={[0.2, 8, 6]} />
        <meshStandardMaterial color="#2bff6a" emissive="#2bff6a" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <GroundText text="PIT EXIT" at={[30, 0.06, TRACK_HALF + 4]} width={5} color="#f4f1e8" rotZ={-Math.PI / 2} />
    </group>
  );
};

/** Safety car: silver hatchback-coupé, strobing red/amber light bar, plain "SAFETY CAR" text. */
export const SafetyCar: React.FC<{ position?: [number, number, number]; rotationY?: number; strobe?: boolean }> = ({ position = [0, 0, 0], rotationY = 0, strobe = true }) => {
  const body = useMemo(() => flatMat("#c8ccd2", 0.35, { metalness: 0.4 }), []);
  const glass = useMemo(() => flatMat("#2a3442", 0.2), []);
  const tyre = useMemo(() => flatMat("#16171a", 0.9), []);
  const label = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 96;
    const g = c.getContext("2d")!;
    g.fillStyle = "#111";
    g.font = '72px "BR Anton", Impact, sans-serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("SAFETY CAR", 256, 52);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh material={body} position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[1.9, 0.6, 4.4]} />
      </mesh>
      <mesh material={body} position={[0, 1.05, -0.3]} castShadow>
        <boxGeometry args={[1.6, 0.5, 2.2]} />
      </mesh>
      <mesh material={glass} position={[0, 1.07, 0.82]} rotation={[-0.6, 0, 0]}>
        <boxGeometry args={[1.5, 0.05, 0.6]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.96, 0.62, 0]} rotation={[0, (s * Math.PI) / 2, 0]}>
          <planeGeometry args={[2.6, 0.48]} />
          <meshStandardMaterial map={label} transparent />
        </mesh>
      ))}
      {[
        [-0.85, 1.4],
        [0.85, 1.4],
        [-0.85, -1.4],
        [0.85, -1.4],
      ].map(([x, z], i) => (
        <mesh key={i} material={tyre} position={[x, 0.34, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.26, 10]} />
        </mesh>
      ))}
      {/* light bar */}
      {[-0.5, -0.17, 0.17, 0.5].map((x, i) => {
        const on = strobe && (i % 2 === 0 ? true : false);
        const col = i < 2 ? "#ff2a1a" : "#ffb21a";
        return (
          <mesh key={x} position={[x, 1.38, -0.3]}>
            <boxGeometry args={[0.3, 0.12, 0.3]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={on ? 4 : 0.2} toneMapped={!on} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Black smoke puffs trailing a car (STR18 "tractor"). `t` in seconds. */
export const SmokePuffs: React.FC<{ at: [number, number, number]; t: number; drift?: [number, number] }> = ({ at, t, drift = [0, -1] }) => (
  <group position={at}>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const k = (t * 0.7 + i / 6) % 1;
      return (
        <mesh key={i} position={[drift[0] * k * 2 + Math.sin(i * 2.1) * 0.3 * k, 0.3 + k * 1.8, drift[1] * k * 2]} scale={0.25 + k * 0.8}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#25272b" flatShading transparent opacity={0.85 * (1 - k)} roughness={1} />
        </mesh>
      );
    })}
  </group>
);

/** Confetti burst (papaya, white, gold). `k` = 0..1 progress. */
export const Confetti: React.FC<{ at: [number, number, number]; k: number }> = ({ at, k }) => {
  const cols = ["#F47600", "#ffffff", "#FFC83D"];
  return (
    <group position={at}>
      {Array.from({ length: 60 }).map((_, i) => {
        const a = rand(i) * Math.PI * 2;
        const r = (0.5 + rand(i + 9) * 4) * k;
        const y = 1 + rand(i + 3) * 5 * k - k * k * 3;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.max(0.05, y), Math.sin(a) * r]} rotation={[k * 9 + i, k * 7 + i * 2, 0]}>
            <planeGeometry args={[0.18, 0.1]} />
            <meshStandardMaterial color={cols[i % 3]} side={THREE.DoubleSide} emissive={cols[i % 3]} emissiveIntensity={0.2} />
          </mesh>
        );
      })}
    </group>
  );
};
