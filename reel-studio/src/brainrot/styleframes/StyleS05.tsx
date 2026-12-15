import React, { useEffect } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { LowPolyCar } from "../car/LowPolyCar";
import { Box, Building, CameraRig, GoldenHourLights, Ground, GroundText, Kerb, SkyGradient, Tree, rand } from "../world/primitives";
import { FictionTag, Grade, Sticker, TitleSticker, WordCaption } from "../overlay/Overlays";
import { PAL, driver, loadBrainrotFonts } from "../theme";

/**
 * Style frame for scene 5 (plan.json S05): top-down, STR18 reverses neatly into the painted
 * "RESERVED 18" bay on the run-off. Golden hour, slow rotate + push, dutch roll (EDIT_SPEC §3).
 */
const STR = driver("STR");

const ReservedSign: React.FC<{ at: [number, number, number] }> = ({ at }) => (
  <group position={at}>
    <Box size={[0.12, 2.6, 0.12]} at={[0, 1.3, 0]} color="#5b5f66" />
    <mesh position={[0, 2.75, -0.08]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[2.2, 1.1]} />
      <meshStandardMaterial color="#1f6fd1" roughness={0.6} />
    </mesh>
    <GroundSignText at={[0, 2.75, -0.1]} />
  </group>
);

const GroundSignText: React.FC<{ at: [number, number, number] }> = ({ at }) => {
  const tex = React.useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = '104px "BR Anton", Impact, sans-serif';
    g.fillText("P", 70, 128);
    g.font = '62px "BR Anton", Impact, sans-serif';
    g.fillText("RESERVED", 300, 90);
    g.font = '92px "BR Anton", Impact, sans-serif';
    g.fillText("18", 300, 180);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh position={at} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[2.1, 1.05]} />
      <meshStandardMaterial map={tex} transparent roughness={0.6} />
    </mesh>
  );
};

export const Smoke: React.FC<{ at: [number, number, number]; t: number }> = ({ at, t }) => (
  <group position={at}>
    {[0, 1, 2, 3, 4].map((i) => {
      const k = (t * 0.6 + i * 0.2) % 1;
      return (
        <mesh key={i} position={[Math.sin(i * 2.1) * 0.3 * k, 0.4 + k * 1.6, -k * 1.4]} scale={0.25 + k * 0.7}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#26282c" flatShading transparent opacity={0.85 * (1 - k)} roughness={1} />
        </mesh>
      );
    })}
  </group>
);

export const RunoffWorld: React.FC<{ carZ: number; hazards: boolean }> = ({ carZ, hazards }) => (
  <>
    <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
    <GoldenHourLights shadowSize={26} sunDir={[-0.45, 0.8, -0.55]} center={[0, 0, 2]} />
    <Ground color={PAL.grass} />
    {/* circuit: asphalt band along X at z = -9, kerb, white line */}
    <Box size={[200, 0.04, 12]} at={[0, 0.02, -12]} color={PAL.asphalt} cast={false} />
    <Box size={[200, 0.05, 0.25]} at={[0, 0.03, -6.3]} color="#f4f1e8" cast={false} />
    <Kerb at={[0, 0, -5.6]} n={60} block={1.2} />
    {/* painted run-off (light tarmac) */}
    <Box size={[40, 0.03, 14]} at={[0, 0.015, 2]} color="#9aa0aa" cast={false} />
    {/* the bay: three white lines + RESERVED 18 */}
    {[-1.7, 1.7].map((x) => (
      <Box key={x} size={[0.18, 0.05, 9.4]} at={[x, 0.04, 4.0]} color="#f4f1e8" cast={false} />
    ))}
    <Box size={[3.58, 0.05, 0.18]} at={[0, 0.04, 8.7]} color="#f4f1e8" cast={false} />
    {/* lettering in the bay entrance, read from the circuit side (camera side) */}
    <GroundText text="RESERVED 18" lines={["RESERVED", "18"]} at={[0, 0.07, 1.25]} width={2.7} color="#FFE14A" rotZ={Math.PI} />
    {/* reversing tyre marks from the circuit into the bay */}
    {[-0.78, 0.78].map((x) => (
      <Box key={`tm${x}`} size={[0.2, 0.032, 6]} at={[x, 0.032, -2.4]} color="#6a6d73" cast={false} />
    ))}
    {/* neighbouring empty bays for read */}
    {[-5.1, 5.1].map((x) => (
      <Box key={x} size={[0.18, 0.05, 9.4]} at={[x, 0.04, 4.0]} color="#f4f1e8" cast={false} />
    ))}
    {/* sign on the wall at the head of the bay */}
    <ReservedSign at={[0, 0, 9.2]} />
    {/* outer wall + tyre stack + buildings behind */}
    <Box size={[60, 1.1, 0.6]} at={[0, 0.55, 9.6]} color={PAL.concrete} />
    {Array.from({ length: 9 }).map((_, i) => (
      <Box key={`w${i}`} size={[5.6, 1.0, 0.1]} at={[-24 + i * 6, 0.6, 9.28]} color={["#f6b2c9", "#a9d8f2", "#ffe08a", "#b9e6b0"][i % 4]} />
    ))}
    {Array.from({ length: 7 }).map((_, i) => (
      <Building
        key={`b${i}`}
        at={[-27 + i * 9, 0, 17 + rand(i) * 4]}
        size={[7, 6 + rand(i + 9) * 12, 6]}
        color={["#f2c6a0", "#e9e0c9", "#c9dbe9", "#f3d7e3", "#d8e8c8"][i % 5]}
        seed={i + 2}
      />
    ))}
    {[-14, -9, 10, 15].map((x, i) => (
      <Tree key={x} at={[x, 0, 11.5 + (i % 2)]} s={1.1} kind={i % 2 ? "ball" : "pine"} />
    ))}
    <LowPolyCar color={STR.color} number={STR.number} helmet={STR.color} hazards={hazards} stinky position={[0, 0, carZ]} rotationY={Math.PI} />
  </>
);

export const StyleS05: React.FC = () => {
  const frame = useCurrentFrame();
  useEffect(() => {
    void loadBrainrotFonts();
  }, []);
  // car reverses from the run-off edge into the bay (front faces the circuit: rotationY π, rear towards +z)
  const carZ = interpolate(frame, [0, 60], [1.0, 5.75], { easing: Easing.out(Easing.cubic), extrapolateRight: "clamp" });
  const push = interpolate(frame, [0, 75], [0, 1], { extrapolateRight: "clamp" });
  const ang = THREE.MathUtils.degToRad(interpolate(push, [0, 1], [-14, -6]));
  const dist = interpolate(push, [0, 1], [21, 18.5]);
  const hazards = Math.floor(frame / 8) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}>
        <CameraRig pos={[Math.sin(ang) * dist * 0.42, dist, 1.0 - Math.cos(ang) * dist * 0.42]} target={[0, 0, 1.6]} fov={46} roll={6 + push * 3} />
        <RunoffWorld carZ={carZ} hazards={hazards} />
      </ThreeCanvas>
      <Grade />
      <FictionTag />
      <TitleSticker text="IN REVERSE" />
      <Sticker text="🔒 CHIRP" x={850} y={640} rot={8} size={56} bg="#FFE14A" fg="#111" startFrame={50} font="caption" />
      <WordCaption word="reverse" keyword startFrame={40} />
    </AbsoluteFill>
  );
};
