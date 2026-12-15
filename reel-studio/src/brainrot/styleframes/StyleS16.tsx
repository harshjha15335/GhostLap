import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { LowPolyCar } from "../car/LowPolyCar";
import { Box, Building, CameraRig, GoldenHourLights, Ground, Kerb, SkyGradient, Tree, flatMat, rand } from "../world/primitives";
import { FictionTag, Grade, Sticker, TitleSticker, WordCaption } from "../overlay/Overlays";
import { PAL, driver, loadBrainrotFonts } from "../theme";

/**
 * Style frame for scene 16 (plan.json S16b): slow motion at the hairpin, the two red cars touch
 * and spin together, cartoon "BONK". Apex camera, low, dutch roll (EDIT_SPEC §3–4).
 */
const LEC = driver("LEC");
const HAM = driver("HAM");

export const R_IN = 7;
export const R_OUT = 19;

/** Hairpin: half annulus of asphalt opening to +x, apex at -x. */
export const Hairpin: React.FC = () => {
  const asphalt = useMemo(() => flatMat(PAL.asphalt, 0.95), []);
  const ring = useMemo(() => new THREE.RingGeometry(R_IN, R_OUT, 28, 1, Math.PI / 2, Math.PI), []);
  return (
    <group>
      <mesh geometry={ring} material={asphalt} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow />
      {/* straights leaving the hairpin */}
      <Box size={[60, 0.04, R_OUT - R_IN]} at={[30, 0.02, -(R_IN + R_OUT) / 2]} color={PAL.asphalt} cast={false} />
      <Box size={[60, 0.04, R_OUT - R_IN]} at={[30, 0.02, (R_IN + R_OUT) / 2]} color={PAL.asphalt} cast={false} />
      {/* apex kerb (inner radius) */}
      {Array.from({ length: 16 }).map((_, i) => {
        const a = Math.PI / 2 + (i + 0.5) * (Math.PI / 16);
        return (
          <mesh key={i} position={[Math.cos(a) * (R_IN + 0.45), 0.05, -Math.sin(a) * (R_IN + 0.45)]} rotation={[0, a, 0]} receiveShadow>
            <boxGeometry args={[0.9, 0.1, 1.45]} />
            <meshStandardMaterial color={i % 2 ? "#f2f0ea" : "#d8312b"} flatShading roughness={0.6} />
          </mesh>
        );
      })}
      {/* outer tyre wall: stacks of tyres, red/white bands */}
      {Array.from({ length: 30 }).map((_, i) => {
        const a = Math.PI / 2 + (i + 0.5) * (Math.PI / 30);
        const r = R_OUT + 4.2;
        return (
          <group key={`t${i}`} position={[Math.cos(a) * r, 0, -Math.sin(a) * r]}>
            {[0, 1, 2].map((k) => (
              <mesh key={k} position={[0, 0.2 + k * 0.36, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.62, 0.62, 0.34, 8]} />
                <meshStandardMaterial color={k === 1 ? (i % 2 ? "#e23b33" : "#f2f0ea") : "#1c1d20"} flatShading roughness={0.9} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* gravel trap between track and tyres */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <ringGeometry args={[R_OUT, R_OUT + 3.6, 28, 1, Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color="#d9c49a" flatShading roughness={1} />
      </mesh>
      <Kerb at={[30, 0, -R_OUT - 0.4]} n={40} block={1.4} />
    </group>
  );
};

/** Blocky grandstand with low-poly fans (arms up), behind the tyre wall. */
export const Grandstand: React.FC<{ at: [number, number, number]; rotY: number; t: number }> = ({ at, rotY, t }) => {
  const shirts = ["#ED1131", "#F47600", "#229971", "#4781D7", "#ffffff", "#ED1131", "#FFE14A", "#ED1131"];
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      {[0, 1, 2, 3].map((row) => (
        <Box key={row} size={[22, 0.6, 1.6]} at={[0, 0.3 + row * 0.9, -row * 1.6]} color="#c9ccd2" />
      ))}
      <Box size={[23, 0.4, 7.5]} at={[0, 5.0, -2.6]} color="#e9e4da" />
      {Array.from({ length: 4 }).flatMap((_, row) =>
        Array.from({ length: 18 }).map((__, c) => {
          const seed = row * 37 + c;
          const jump = Math.max(0, Math.sin(t * 9 + seed)) * 0.25;
          return (
            <group key={`${row}-${c}`} position={[-10 + c * 1.18, 0.9 + row * 0.9 + jump, -row * 1.6 + 0.1]}>
              <mesh castShadow>
                <boxGeometry args={[0.5, 0.7, 0.35]} />
                <meshStandardMaterial color={shirts[Math.floor(rand(seed) * shirts.length)]} flatShading />
              </mesh>
              <mesh position={[0, 0.55, 0]}>
                <icosahedronGeometry args={[0.2, 0]} />
                <meshStandardMaterial color={["#f1c7a5", "#c48a63", "#8d5a3b", "#e8b48f"][seed % 4]} flatShading />
              </mesh>
              {rand(seed + 3) > 0.4 && (
                <mesh position={[0, 0.75, 0]} rotation={[0, 0, 0]}>
                  <boxGeometry args={[0.75, 0.12, 0.12]} />
                  <meshStandardMaterial color={["#f1c7a5", "#c48a63", "#8d5a3b", "#e8b48f"][seed % 4]} flatShading />
                </mesh>
              )}
            </group>
          );
        }),
      )}
    </group>
  );
};

/** Little cartoon impact burst at the contact point. */
export const Impact: React.FC<{ at: [number, number, number]; k: number }> = ({ at, k }) => (
  <group position={at}>
    {Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      const r = 0.3 + k * 2.2;
      return (
        <mesh key={i} position={[Math.cos(a) * r, 0.5 + Math.sin(i * 1.7) * 0.4 + k * 0.6, Math.sin(a) * r]} rotation={[a, a * 2, 0]} scale={0.12 * (1 - k * 0.6)}>
          <tetrahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 3 ? "#1a1d22" : "#ED1131"} flatShading />
        </mesh>
      );
    })}
  </group>
);

export const StyleS16: React.FC = () => {
  const frame = useCurrentFrame();
  useEffect(() => {
    void loadBrainrotFonts();
  }, []);
  // slow motion: 60 frames cover ~1 s of action
  const k = interpolate(frame, [0, 60], [0, 1], { extrapolateRight: "clamp" });
  const spin = interpolate(frame, [18, 75], [0, 1], { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const apexA = Math.PI; // apex at -x
  const r = (R_IN + R_OUT) / 2 - 2.5;
  // LEC on the inside, HAM on the outside, both turning in; contact then a shared spin
  const lecA = apexA + 0.18 - k * 0.25;
  const hamA = apexA + 0.32 - k * 0.22;
  const lecPos: [number, number, number] = [Math.cos(lecA) * r, 0, -Math.sin(lecA) * r];
  const hamPos: [number, number, number] = [Math.cos(hamA) * (r + 3.1) + spin * 0.8, 0, -Math.sin(hamA) * (r + 3.1) + spin * 0.6];
  const heading = (a: number) => -a + Math.PI; // tangent heading for counter-clockwise travel
  const lecYaw = heading(lecA) + spin * 2.4;
  const hamYaw = heading(hamA) - spin * 1.9;
  const contact: [number, number, number] = [(lecPos[0] + hamPos[0]) / 2, 0, (lecPos[2] + hamPos[2]) / 2];
  const push = interpolate(frame, [0, 75], [0, 1], { extrapolateRight: "clamp" });
  const t = frame / 30;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}>
        <CameraRig
          pos={[-r + 8.5 - push * 1.2, 3.0 - push * 0.3, 8.5 - push * 1.5]}
          target={[contact[0], 0.6, contact[2] - 0.5]}
          fov={44}
          roll={-11 - push * 3}
        />
        <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
        <GoldenHourLights shadowSize={30} sunDir={[0.5, 0.55, 0.65]} center={[-r, 0, 0]} />
        <Ground color={PAL.grass} />
        <Hairpin />
        <Grandstand at={[-R_OUT - 9, 0, -3]} rotY={Math.PI / 2} t={t} />
        {Array.from({ length: 6 }).map((_, i) => (
          <Building key={i} at={[-46 - rand(i) * 6, 0, -30 + i * 12]} size={[8, 8 + rand(i + 4) * 14, 8]} color={["#f2c6a0", "#e9e0c9", "#c9dbe9", "#f3d7e3"][i % 4]} seed={i + 7} rotY={Math.PI / 2} />
        ))}
        {[-12, -4, 6, 14].map((z, i) => (
          <Tree key={z} at={[-R_OUT - 15, 0, z]} s={1.3} kind={i % 2 ? "ball" : "pine"} />
        ))}
        <LowPolyCar color={LEC.color} number={LEC.number} helmet="#f4f4f4" helmetStripe={LEC.color} position={lecPos} rotationY={lecYaw} tilt={[0, spin * 0.05]} />
        <LowPolyCar color={HAM.color} number={HAM.number} helmet="#FFE14A" helmetStripe="#7a1fa2" position={hamPos} rotationY={hamYaw} tilt={[0, -spin * 0.06]} />
        {frame >= 18 && <Impact at={contact} k={interpolate(frame, [18, 60], [0, 1], { extrapolateRight: "clamp" })} />}
      </ThreeCanvas>
      <Grade />
      <FictionTag />
      <TitleSticker text="LECLERC → HAMILTON" rot={3} />
      <Sticker text="BONK!" x={600} y={690} rot={-9} size={136} bg="#FFE14A" fg="#111" startFrame={18} />
      <WordCaption word="out" startFrame={26} />
    </AbsoluteFill>
  );
};
