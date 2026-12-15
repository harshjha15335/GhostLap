import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, GoldenHourLights, Ground, SkyGradient, flatMat, rand } from "../world/primitives";
import { PitWall, Figure } from "../world/Interiors";
import { PAL, driver } from "../theme";
import { PEOPLE, canvasTex, type V3 } from "../ep5/Kit5";
import type { RunnerProps } from "../ep3/Runner";

/**
 * Sets for the eighth reel (WHO REPLACES VASSEUR?): the Ferrari pit wall, Alonso's tractor, the trophy room,
 * the simulator, Russell's personal rain cloud, a night endurance track and its GT car. Same low-poly
 * primitives as reels 1–7; generic shapes, no team badges or event logos (name tags and stickers say who is who).
 */

export const FER = driver("LEC").color;
export const ALO_AM: RunnerProps = PEOPLE.alonso;
export const ALO: RunnerProps = { ...PEOPLE.alonso, top: FER, trousers: "#1b1d22", cap: FER };
export const LEC: RunnerProps = PEOPLE.leclerc;
export const RUS: RunnerProps = { ...PEOPLE.russell, top: FER, trousers: "#1b1d22", cap: undefined };
export const MAX: RunnerProps = { ...PEOPLE.max, top: FER, trousers: "#1b1d22", cap: undefined };
export const fcar = (number: number, helmet = "#ffd23f") => ({ color: FER, number, helmet, helmetStripe: FER });

/** A team-principal chair: red seat, tall back with a label (back faces -z, so the label reads from +z). */
export const TPChair: React.FC<{ at: V3; label?: string; rotY?: number }> = ({ at, label = "TEAM PRINCIPAL", rotY = 0 }) => {
  const tex = useMemo(
    () =>
      canvasTex(512, 128, (g) => {
        g.fillStyle = "#0b0d11";
        g.fillRect(0, 0, 512, 128);
        g.fillStyle = "#ffffff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = '78px "BR Anton", Impact, sans-serif';
        g.fillText(label, 256, 68, 480);
      }),
    [label],
  );
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <Box size={[0.6, 0.08, 0.55]} at={[0, 0.5, 0]} color={FER} />
      <Box size={[0.6, 0.75, 0.08]} at={[0, 0.9, -0.26]} color={FER} />
      <Box size={[0.06, 0.5, 0.06]} at={[0, 0.25, 0]} color="#2a2d33" />
      <mesh position={[0, 1.0, -0.215]}>
        <planeGeometry args={[0.56, 0.14]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
    </group>
  );
};

/** Pit-wall environment: sky, sunlit asphalt and the red gantry (monitors face +z, toward the camera side). */
export const PitWallEnv: React.FC<{ t: number; crew?: number[]; children?: React.ReactNode }> = ({ t, crew = [-3, 3], children }) => (
  <>
    <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
    <GoldenHourLights shadowSize={14} sunDir={[0.35, 0.6, 0.75]} />
    <Box size={[40, 0.04, 40]} at={[0, 0, 0]} color={PAL.asphalt} cast={false} />
    <PitWall headYaw={0} t={t} crew={crew} />
    {children}
  </>
);

/** Panicking strategists facing the camera (arms up). */
export const Panic: React.FC<{ t: number; xs?: number[] }> = ({ t, xs = [-2.2, 2.2] }) => (
  <>
    {xs.map((x, i) => (
      <Figure key={x} at={[x, 0.5, 1.2]} shirt={FER} skin={i + 1} headset armUp={0.7 + Math.sin(t * 9 + i) * 0.3} headYaw={Math.sin(t * 7 + i * 2) * 0.5} rotY={0} />
    ))}
  </>
);

/** A green farm tractor facing +x; seat top at y 1.07, at x -0.45 from its centre. */
export const Tractor: React.FC<{ position?: V3; rotationY?: number; spin?: number; color?: string }> = ({ position = [0, 0, 0], rotationY = Math.PI / 2, spin = 0, color = "#2f7d3a" }) => {
  const tyre = useMemo(() => flatMat("#15171b", 0.9), []);
  const hub = useMemo(() => flatMat("#f2c230", 0.5), []);
  const wheel = (x: number, z: number, r: number, w: number) => (
    <group key={`${x}${z}`} position={[x, r, z]} rotation={[Math.PI / 2, 0, spin]}>
      <mesh material={tyre} castShadow>
        <cylinderGeometry args={[r, r, w, 14]} />
      </mesh>
      <mesh material={hub}>
        <cylinderGeometry args={[r * 0.45, r * 0.45, w + 0.02, 10]} />
      </mesh>
    </group>
  );
  return (
    <group position={position} rotation={[0, rotationY - Math.PI / 2, 0]}>
      <Box size={[1.3, 0.5, 0.7]} at={[0.6, 0.8, 0]} color={color} />
      <Box size={[0.9, 0.5, 1.0]} at={[-0.5, 0.75, 0]} color={color} />
      <Box size={[0.5, 0.1, 0.5]} at={[-0.45, 1.02, 0]} color="#1b1d22" />
      <Box size={[0.08, 0.6, 0.08]} at={[1.0, 1.4, 0.25]} color="#3a3d44" />
      {[-0.42, 0.42].map((z) => (
        <Box key={z} size={[0.06, 1.3, 0.06]} at={[-0.85, 1.65, z]} color="#22252b" />
      ))}
      <Box size={[0.9, 0.06, 1.0]} at={[-0.6, 2.32, 0]} color="#f2c230" />
      {wheel(-0.55, 0.62, 0.62, 0.35)}
      {wheel(-0.55, -0.62, 0.62, 0.35)}
      {wheel(0.95, 0.5, 0.34, 0.22)}
      {wheel(0.95, -0.5, 0.34, 0.22)}
    </group>
  );
};

/** Flies circling a point. */
export const Flies: React.FC<{ at: V3; t: number; n?: number }> = ({ at, t, n = 7 }) => (
  <group position={at}>
    {Array.from({ length: n }).map((_, i) => {
      const a = t * (3 + rand(i) * 2) + i * 1.7;
      const r = 0.35 + rand(i + 4) * 0.45;
      return (
        <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.7 + i) * 0.25, Math.sin(a) * r]}>
          <sphereGeometry args={[0.035, 6, 4]} />
          <meshBasicMaterial color="#111" />
        </mesh>
      );
    })}
  </group>
);

/** Green stink puffs drifting up. */
export const Stink: React.FC<{ at: V3; t: number }> = ({ at, t }) => (
  <group position={at}>
    {[0, 1, 2, 3, 4].map((i) => {
      const k = (t * 0.6 + i / 5) % 1;
      return (
        <mesh key={i} position={[Math.sin(i * 2.3 + k * 4) * 0.4, k * 1.6, Math.cos(i * 1.7) * 0.3]} scale={0.18 + k * 0.4}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#8fd14f" flatShading transparent opacity={0.6 * (1 - k)} roughness={1} />
        </mesh>
      );
    })}
  </group>
);

/** Flickering fire puffs. */
export const Fire: React.FC<{ at: V3; t: number; k?: number }> = ({ at, t, k = 1 }) => (
  <group position={at} scale={k}>
    {Array.from({ length: 9 }).map((_, i) => {
      const p = (t * 1.6 + i / 9) % 1;
      const c = p < 0.35 ? "#ffe14a" : p < 0.7 ? "#ff8a1f" : "#e2321b";
      return (
        <mesh key={i} position={[Math.sin(i * 2.1 + t * 5) * 0.25 * (1 - p), 0.2 + p * 1.3, Math.cos(i * 1.3) * 0.2]} scale={0.32 * (1 - p * 0.7)}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.2} flatShading toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

/** A trophy. `dusty` turns it grey with a dust cap and cobwebs; `plate` is the year on the base. */
export const Trophy: React.FC<{ at: V3; s?: number; dusty?: boolean; plate?: string }> = ({ at, s = 1, dusty, plate }) => {
  const metal = useMemo(() => (dusty ? flatMat("#9a8f6e", 0.95) : flatMat("#e8b931", 0.25, { metalness: 0.7 })), [dusty]);
  const dust = useMemo(() => flatMat("#cfc8b8", 1), []);
  const plateTex = useMemo(
    () =>
      plate
        ? canvasTex(256, 96, (g) => {
            g.fillStyle = dusty ? "#8d8466" : "#e8b931";
            g.fillRect(0, 0, 256, 96);
            g.fillStyle = "#1b1b1b";
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.font = '64px "BR Anton", Impact, sans-serif';
            g.fillText(plate, 128, 52);
          })
        : null,
    [plate, dusty],
  );
  return (
    <group position={at} scale={s}>
      <Box size={[0.5, 0.25, 0.5]} at={[0, 0.125, 0]} color={dusty ? "#3b3631" : "#1b1d22"} />
      <mesh material={metal} position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.09, 0.35, 10]} />
      </mesh>
      <mesh material={metal} position={[0, 0.82, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.1, 0.5, 16]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} material={metal} position={[side * 0.3, 0.85, 0]} rotation={[0, 0, side * Math.PI / 2]}>
          <torusGeometry args={[0.12, 0.025, 6, 12, Math.PI]} />
        </mesh>
      ))}
      {dusty && (
        <mesh material={dust} position={[0, 1.075, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.02, 16]} />
        </mesh>
      )}
      {plateTex && (
        <mesh position={[0, 0.125, 0.252]}>
          <planeGeometry args={[0.4, 0.15]} />
          <meshStandardMaterial map={plateTex} roughness={0.5} />
        </mesh>
      )}
    </group>
  );
};

/** Cobweb drawn on a transparent plane. */
export const Cobweb: React.FC<{ at: V3; s?: number; rotY?: number; rotZ?: number }> = ({ at, s = 1, rotY = 0, rotZ = 0 }) => {
  const tex = useMemo(
    () =>
      canvasTex(256, 256, (g) => {
        g.clearRect(0, 0, 256, 256);
        g.strokeStyle = "rgba(240,240,240,0.85)";
        g.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 0.5;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(Math.cos(a) * 250, Math.sin(a) * 250);
          g.stroke();
        }
        for (let r = 30; r < 250; r += 34) {
          g.beginPath();
          for (let i = 0; i <= 8; i++) {
            const a = (i / 8) * Math.PI * 0.5;
            const rr = r + Math.sin(i * 3) * 4;
            if (i === 0) g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            else g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          g.stroke();
        }
      }),
    [],
  );
  return (
    <mesh position={at} rotation={[0, rotY, rotZ]} scale={s}>
      <planeGeometry args={[0.8, 0.8]} />
      <meshBasicMaterial map={tex} transparent side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

/** The trophy room: a dim cabinet shelf under one spotlight, dust in the air. Camera on +z. */
export const TrophyRoom: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 1.0, 0);
    return o;
  }, []);
  return (
    <>
      <SkyGradient top="#0c0b0a" bottom="#1d1a17" />
      <ambientLight intensity={0.35} color="#ffe2c4" />
      <hemisphereLight args={["#6b5a48", "#1a1512", 0.35]} />
      <primitive object={target} />
      <spotLight position={[0.6, 4.5, 2.2]} target={target} angle={0.5} penumbra={0.6} intensity={60} decay={2} color="#ffe9c4" castShadow />
      <Box size={[4, 4, 0.2]} at={[0, 2, -0.6]} color="#3a2418" />
      <Box size={[2.6, 0.12, 1.0]} at={[0, 0.66, -0.1]} color="#5a3a26" />
      <Box size={[2.6, 0.6, 1.0]} at={[0, 0.3, -0.1]} color="#4a2f1e" />
      {Array.from({ length: 28 }).map((_, i) => {
        const y = (rand(i) * 2.2 + t * 0.08 * (0.5 + rand(i + 2))) % 2.2;
        return (
          <mesh key={i} position={[(rand(i + 5) - 0.5) * 1.8, 0.8 + y, (rand(i + 9) - 0.3) * 1.0]}>
            <sphereGeometry args={[0.008, 4, 3]} />
            <meshBasicMaterial color="#fff3d6" />
          </mesh>
        );
      })}
      {children}
    </>
  );
};

/** Driving simulator: seat (driver at z≈0.45 facing -z), wheel and a three-panel screen at z -0.9 facing the driver; `screen` is the big text. */
export const SimRig: React.FC<{ at: V3; screen: string; glow?: string }> = ({ at, screen, glow = "#7CF29A" }) => {
  const tex = useMemo(
    () =>
      canvasTex(512, 256, (g) => {
        g.fillStyle = "#0b1020";
        g.fillRect(0, 0, 512, 256);
        g.fillStyle = "#3a4a6a";
        g.beginPath();
        g.moveTo(0, 256);
        g.lineTo(210, 120);
        g.lineTo(302, 120);
        g.lineTo(512, 256);
        g.fill();
        g.fillStyle = glow;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = '96px "BR Anton", Impact, sans-serif';
        g.fillText(screen, 256, 64, 480);
      }),
    [screen, glow],
  );
  return (
    <group position={at}>
      <Box size={[0.6, 0.35, 1.0]} at={[0, 0.25, 0.4]} color="#1b1d22" />
      <Box size={[0.6, 0.6, 0.12]} at={[0, 0.65, 0.9]} color="#2a2d33" />
      <Box size={[0.08, 0.5, 0.08]} at={[0, 0.55, -0.2]} color="#2a2d33" />
      <mesh position={[0, 0.85, -0.25]} rotation={[0.3, 0, 0]}>
        <torusGeometry args={[0.15, 0.025, 6, 14]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      {[-1, 0, 1].map((i) => (
        <group key={i} position={[i * 1.05, 1.25, -0.9 + Math.abs(i) * 0.3]} rotation={[0, -i * 0.5, 0]}>
          <Box size={[1.05, 0.62, 0.05]} at={[0, 0, 0.03]} color="#111" />
          {i === 0 ? (
            <mesh position={[0, 0, 0.06]}>
              <planeGeometry args={[0.98, 0.56]} />
              <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.9} toneMapped={false} />
            </mesh>
          ) : (
            <mesh position={[0, 0, 0.06]}>
              <planeGeometry args={[0.98, 0.56]} />
              <meshStandardMaterial color="#1f2c4a" emissive="#1f2c4a" emissiveIntensity={0.8} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

/** A grey cloud that follows one person, raining on them only. */
export const RainCloud: React.FC<{ at: V3; t: number }> = ({ at, t }) => (
  <group position={at}>
    {[
      [0, 0, 0, 0.42],
      [-0.38, -0.06, 0.05, 0.32],
      [0.4, -0.04, -0.02, 0.34],
      [0.12, 0.2, -0.05, 0.3],
      [-0.2, 0.16, 0.1, 0.26],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}>
        <icosahedronGeometry args={[r, 1]} />
        <meshStandardMaterial color="#5d6470" roughness={1} flatShading />
      </mesh>
    ))}
    {Array.from({ length: 22 }).map((_, i) => {
      const k = (t * 1.8 + rand(i)) % 1;
      return (
        <mesh key={i} position={[(rand(i + 3) - 0.5) * 0.9, -0.3 - k * 1.9, (rand(i + 7) - 0.5) * 0.5]}>
          <boxGeometry args={[0.012, 0.16, 0.012]} />
          <meshBasicMaterial color="#9fc4ff" />
        </mesh>
      );
    })}
  </group>
);

/** Chequered finish gantry across the CityStraight track at x. */
export const FinishGantry: React.FC<{ x: number }> = ({ x }) => {
  const tex = useMemo(
    () =>
      canvasTex(512, 64, (g) => {
        for (let i = 0; i < 32; i++)
          for (let j = 0; j < 4; j++) {
            g.fillStyle = (i + j) % 2 ? "#111" : "#fff";
            g.fillRect(i * 16, j * 16, 16, 16);
          }
      }),
    [],
  );
  return (
    <group position={[x, 0, 0]}>
      {[-7.3, 7.3].map((z) => (
        <Box key={z} size={[0.3, 5, 0.3]} at={[0, 2.5, z]} color="#d8dade" />
      ))}
      <mesh position={[0, 4.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[14.6, 0.9]} />
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} />
      </mesh>
      <Box size={[0.6, 0.02, 14]} at={[0, 0.045, 0]} color="#ffffff" cast={false} />
    </group>
  );
};

/** Night endurance track: dark sky, an asphalt straight along x, light towers and a 24H clock board. */
export const NightTrack: React.FC<{ clock?: string }> = ({ clock = "03:14" }) => {
  const board = useMemo(
    () =>
      canvasTex(512, 160, (g) => {
        g.fillStyle = "#0b0d11";
        g.fillRect(0, 0, 512, 160);
        g.fillStyle = "#ffcc33";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = '110px "BR Anton", Impact, sans-serif';
        g.fillText(`24H · ${clock}`, 256, 86, 480);
      }),
    [clock],
  );
  return (
    <>
      <SkyGradient top="#03040a" bottom="#121a33" />
      <ambientLight intensity={0.5} color="#8fa3ff" />
      <hemisphereLight args={["#3a4a8a", "#05060a", 0.6]} />
      <Ground color="#0f1f14" size={400} />
      <Box size={[300, 0.04, 12]} at={[40, 0.02, 0]} color="#1d1f24" cast={false} />
      {[-5.9, 5.9].map((z) => (
        <Box key={z} size={[300, 0.05, 0.18]} at={[40, 0.045, z]} color="#d8dade" cast={false} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = -30 + i * 12;
        return (
          <group key={i} position={[x, 0, 8]}>
            <Box size={[0.2, 6, 0.2]} at={[0, 3, 0]} color="#3a3d44" />
            <mesh position={[0, 6.1, -0.2]}>
              <boxGeometry args={[0.9, 0.3, 0.2]} />
              <meshStandardMaterial color="#fff6d8" emissive="#fff6d8" emissiveIntensity={2} toneMapped={false} />
            </mesh>
            <pointLight position={[0, 5.6, -2]} intensity={30} distance={14} color="#fff0cc" />
          </group>
        );
      })}
      <group position={[6, 0, 9.5]}>
        <Box size={[0.2, 3, 0.2]} at={[-1.6, 1.5, 0]} color="#3a3d44" />
        <Box size={[0.2, 3, 0.2]} at={[1.6, 1.5, 0]} color="#3a3d44" />
        <mesh position={[0, 3.2, -0.11]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[3.6, 1.12]} />
          <meshStandardMaterial map={board} emissive="#ffffff" emissiveMap={board} emissiveIntensity={0.6} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
};

/** A low GT endurance car facing +x with glowing headlights and a big rear wing. */
export const GTCar: React.FC<{ position?: V3; rotationY?: number; color?: string; stripe?: string; spin?: number }> = ({ position = [0, 0, 0], rotationY = Math.PI / 2, color = "#2b62e0", stripe = "#ff7a1a", spin = 0 }) => {
  const tyre = useMemo(() => flatMat("#15171b", 0.8), []);
  return (
    <group position={position} rotation={[0, rotationY - Math.PI / 2, 0]}>
      <Box size={[4.2, 0.55, 1.9]} at={[0, 0.5, 0]} color={color} />
      <Box size={[1.7, 0.45, 1.4]} at={[-0.35, 0.98, 0]} color={color} />
      <Box size={[1.5, 0.36, 1.44]} at={[-0.3, 1.0, 0]} color="#0e1420" />
      <Box size={[4.22, 0.08, 0.3]} at={[0, 0.79, 0]} color={stripe} />
      <Box size={[0.12, 0.1, 1.9]} at={[-2.05, 1.25, 0]} color="#111" />
      {[-0.7, 0.7].map((z) => (
        <Box key={z} size={[0.08, 0.4, 0.06]} at={[-1.95, 1.0, z]} color="#111" />
      ))}
      {[-0.62, 0.62].map((z) => (
        <mesh key={z} position={[2.11, 0.6, z]}>
          <boxGeometry args={[0.04, 0.14, 0.36]} />
          <meshStandardMaterial color="#fffbe6" emissive="#fffbe6" emissiveIntensity={3} toneMapped={false} />
        </mesh>
      ))}
      {[-0.62, 0.62].map((z) => (
        <mesh key={`b${z}`} position={[4.2, 0.45, z]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.7, 4.2, 12, 1, true]} />
          <meshBasicMaterial color="#fff6c8" transparent opacity={0.12} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[-2.11, 0.62, 0]}>
        <boxGeometry args={[0.04, 0.1, 1.5]} />
        <meshStandardMaterial color="#ff2a2a" emissive="#ff2a2a" emissiveIntensity={2} toneMapped={false} />
      </mesh>
      {[
        [1.35, 0.92],
        [1.35, -0.92],
        [-1.35, 0.92],
        [-1.35, -0.92],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} material={tyre} position={[x, 0.36, z]} rotation={[Math.PI / 2, 0, spin]}>
          <cylinderGeometry args={[0.36, 0.36, 0.28, 14]} />
        </mesh>
      ))}
    </group>
  );
};

/** Little sparks between two cars banging wheels. */
export const Sparks: React.FC<{ at: V3; t: number }> = ({ at, t }) => (
  <group position={at}>
    {Array.from({ length: 10 }).map((_, i) => {
      const k = (t * 3 + rand(i)) % 1;
      return (
        <mesh key={i} position={[-k * 1.6, 0.15 + Math.sin(k * Math.PI) * 0.35, (rand(i + 2) - 0.5) * 0.4]}>
          <boxGeometry args={[0.05, 0.05, 0.05]} />
          <meshStandardMaterial color="#ffd23f" emissive="#ffb21f" emissiveIntensity={2} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);
