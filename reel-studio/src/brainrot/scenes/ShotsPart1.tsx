import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import * as THREE from "three";
import { Shot3D, useShot } from "./Shot3D";
import { LowPolyCar } from "../car/LowPolyCar";
import { Bedroom, Fan } from "../world/Bedroom";
import { CityStraight, Confetti, SafetyCar, SmokePuffs } from "../world/Circuit";
import { PitWall, StewardsOffice } from "../world/Interiors";
import { Box, GoldenHourLights, GroundText, SkyGradient, Tree } from "../world/primitives";
import { Grandstand, Hairpin, Impact, R_IN, R_OUT } from "../styleframes/StyleS16";
import { LuckCard, MadridBlueprint, PaperLines, RadioCard, StampCard, TimingTowerCard, Whiteboard } from "../overlay/Cards";
import { Sticker } from "../overlay/Overlays";
import { FONT, PAL, PINK, driver, useFontsReady } from "../theme";

/**
 * Part 1 shots (plan.json S01a–S24c). Each component renders one shot in its own <Sequence>,
 * so useShot() gives the shot-local clock. Everything here is fiction (bible rule 1: the
 * FICTIONAL RACE · SATIRE tag is drawn by the composition over all of Part 1).
 */

const STR = driver("STR");
const ALO = driver("ALO");
const OCO = driver("OCO");
const RUS = driver("RUS");
const ANT = driver("ANT");
const VER = driver("VER");
const LEC = driver("LEC");
const HAM = driver("HAM");
const PIA = driver("PIA");
const NOR = driver("NOR");

const outCubic = Easing.out(Easing.cubic);
const blink = (f: number, every = 8) => Math.floor(f / every) % 2 === 0;

/* ---------------------------------- textures ---------------------------------- */

function useCanvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, deps: unknown[]) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** The Fan's TV: a fictional timing tower with the green car dead last. Drawn only once the fonts
 * are loaded (this hook runs outside Shot3D's font gate; audit pass 6 caught a fallback-font TV). */
function useTvTexture() {
  const fontsReady = useFontsReady();
  return useCanvasTexture(
    512,
    288,
    (g) => {
      g.fillStyle = "#0b0d11";
      g.fillRect(0, 0, 512, 288);
      g.fillStyle = "#fff";
      g.font = '30px "BR Anton", Impact, sans-serif';
      g.fillText("LAP 23/57", 24, 40);
      const rows = [
        ["1", "ANT", ANT.color],
        ["2", "RUS", RUS.color],
        ["3", "VER", VER.color],
        ["…", "", "#333"],
        ["22", "STR", STR.color],
      ];
      rows.forEach(([p, c, col], i) => {
        const y = 70 + i * 42;
        if (c === "STR") {
          g.fillStyle = "rgba(255,46,147,0.35)";
          g.fillRect(16, y - 30, 480, 40);
        }
        g.fillStyle = "#fff";
        g.font = '28px "BR Mono", monospace';
        g.fillText(p, 30, y);
        g.fillStyle = col;
        g.fillRect(84, y - 26, 10, 32);
        g.fillStyle = "#fff";
        g.fillText(c, 108, y);
      });
    },
    [fontsReady],
  );
}

/* --------------------------------- bedroom shots -------------------------------- */

const BedroomShot: React.FC<{
  cam: { from: { pos: [number, number, number]; target: [number, number, number]; fov?: number }; to?: { pos: [number, number, number]; target: [number, number, number]; fov?: number } };
  roll: number;
  pose: (s: { f: number; k: number; s: number }) => React.ComponentProps<typeof Fan>;
  tv?: boolean;
  blur?: boolean;
}> = ({ cam, roll, pose, tv = true, blur }) => {
  const st = useShot();
  const tvTex = useTvTexture();
  return (
    <Shot3D from={cam.from} to={cam.to} roll={roll} blur={blur}>
      <ambientLight intensity={0.35} color="#b9c4ff" />
      <Bedroom t={st.s} tvTex={tv ? tvTex : null} />
      <Fan position={[0.1, 0.62, -0.3]} rotationY={0.35} {...pose(st)} />
    </Shot3D>
  );
};

export const S01a: React.FC = () => (
  <BedroomShot
    cam={{ from: { pos: [2.3, 1.55, 2.9], target: [0.0, 1.15, -0.5], fov: 46 }, to: { pos: [1.8, 1.5, 2.2], target: [0.0, 1.15, -0.5], fov: 42 } }}
    roll={3}
    pose={({ f }) => ({ nod: 0.15 + Math.sin(f * 0.62) * 0.38, phoneUp: 0.25, screen: 0.5 })}
  />
);

export const S01b: React.FC = () => (
  <BedroomShot
    cam={{ from: { pos: [1.15, 1.6, 0.95], target: [0.1, 1.4, -0.3], fov: 42 }, to: { pos: [0.95, 1.55, 0.7], target: [0.1, 1.4, -0.3], fov: 38 } }}
    roll={-6}
    pose={({ f }) => ({ nod: 0.15 + Math.sin(f * 0.62) * 0.38, phoneUp: 0.35, screen: 0.6 })}
  />
);

export const S03a: React.FC = () => (
  <BedroomShot
    cam={{ from: { pos: [1.9, 1.75, 2.5], target: [-0.85, 1.0, -1.0], fov: 52 }, to: { pos: [1.5, 1.7, 2.0], target: [-0.8, 1.0, -1.0], fov: 48 } }}
    roll={4}
    pose={({ f }) => ({ nod: 0.1 + Math.sin(f * 0.5) * 0.2, phoneUp: 0.2, screen: 0.4 })}
  />
);

export const S03b: React.FC = () => (
  <BedroomShot
    cam={{ from: { pos: [0.4, 1.5, 1.6], target: [1.7, 1.2, -1.82], fov: 42 }, to: { pos: [1.2, 1.3, -0.1], target: [1.7, 1.2, -1.82], fov: 40 } }}
    roll={-3}
    pose={() => ({ nod: 0.1, phoneUp: 0.2 })}
  />
);

export const S24a: React.FC = () => (
  <BedroomShot
    cam={{ from: { pos: [2.0, 1.9, 2.4], target: [0.0, 0.85, -0.7], fov: 44 }, to: { pos: [1.6, 1.8, 1.8], target: [0.0, 0.85, -0.7], fov: 42 } }}
    roll={3}
    pose={({ k, s }) => ({ lean: interpolate(k, [0, 1], [0.2, 1.05]), nod: 0.25 + Math.sin(s * 2.2) * 0.04, asleep: true, phoneUp: 0.15 })}
  />
);

/** S24b: top-down on the dozing Fan; his phone slides onto his face and lights up with the real
 * GhostLap landing page (still from the live site). The phone ends exactly where S24c's dive starts. */
export const S24b: React.FC = () => {
  const st = useShot();
  const tvTex = useTvTexture();
  const slide = Easing.out(Easing.back(1.2))(interpolate(st.k, [0, 0.45], [0, 1], { extrapolateRight: "clamp" }));
  const glow = interpolate(st.k, [0.5, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot3D from={{ pos: [0.35, 2.9, 0.4], target: [0.1, 0.9, -0.5], fov: 44 }} to={{ pos: [0.3, 2.6, 0.1], target: [0.1, 0.9, -0.5], fov: 40 }} roll={-4}>
        <ambientLight intensity={0.3} color="#b9c4ff" />
        <Bedroom t={st.s} tvTex={tvTex} />
        <Fan position={[0.1, 0.62, -0.3]} rotationY={0.35} lean={1.1} asleep nod={0.25} phoneUp={0.1} />
      </Shot3D>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, rgba(255,46,147,${0.35 * glow}) 0%, rgba(0,0,0,${0.35 * glow}) 60%)` }} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: `${interpolate(slide, [0, 1], [-30, 46])}%`,
          width: 360,
          height: 740,
          transform: `translate(-50%, -50%) rotate(${interpolate(slide, [0, 1], [-18, -4])}deg)`,
          borderRadius: 54,
          background: "#0b0d11",
          border: "10px solid #1a1d22",
          boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 ${80 * glow}px rgba(255,46,147,${0.55 * glow})`,
          overflow: "hidden",
        }}
      >
        <Img src={staticFile("brainrot/demo/D01-phone.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: glow }} />
      </div>
    </AbsoluteFill>
  );
};

/** S24c: dive INTO the phone screen; the last frames are the landing page full-frame → D01. */
export const S24c: React.FC = () => {
  const st = useShot();
  const dive = Easing.in(Easing.cubic)(st.k);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + dive * 6})`, transformOrigin: "50% 46%" }}>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, #1b1030 0%, #05060a 70%)" }} />
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "46%",
            width: 360,
            height: 740,
            transform: "translate(-50%, -50%) rotate(-4deg)",
            borderRadius: 54,
            background: "#0b0d11",
            border: "10px solid #1a1d22",
            boxShadow: `0 0 ${80 + dive * 200}px rgba(255,46,147,0.55)`,
            overflow: "hidden",
          }}
        >
          <Img src={staticFile("brainrot/demo/D01-phone.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(st.k, [0.82, 1], [0, 0.85], { extrapolateLeft: "clamp" }) }} />
    </AbsoluteFill>
  );
};

/* -------------------------------- circuit shots -------------------------------- */

const carProps = (d: ReturnType<typeof driver>, helmet: string, stripe = "#ffffff") => ({ color: d.color, number: d.number, helmet, helmetStripe: stripe });

/** S02a: high 3/4 chase, the green car reverses towards a gap in the wall, hazards blinking. */
export const S02a: React.FC = () => {
  const { f, k } = useShot();
  const x = interpolate(k, [0, 1], [2, 0.6]);
  const z = interpolate(k, [0, 1], [-3.5, -6.2]);
  return (
    <Shot3D from={{ pos: [9, 7, 6], target: [1, 0.4, -5], fov: 40 }} to={{ pos: [7.5, 6, 4.5], target: [1, 0.4, -5.4], fov: 38 }} roll={12}>
      <CityStraight pitLane={false} center={[0, 0, -4]} />
      <Box size={[4, 1.2, 0.8]} at={[0.8, 0.6, -8.6]} color="#22252b" />
      <LowPolyCar {...carProps(STR, STR.color)} hazards={blink(f)} stinky position={[x, 0, z]} rotationY={Math.PI * 0.12} />
    </Shot3D>
  );
};

export const S02b: React.FC = () => {
  const { f, k } = useShot();
  const z = interpolate(k, [0, 1], [-4.4, -6.4]);
  return (
    <>
      <Shot3D from={{ pos: [5.5, 1.0, -0.5], target: [0.6, 0.5, -5.2], fov: 42 }} to={{ pos: [4.6, 0.9, -1.4], target: [0.6, 0.5, -5.6], fov: 38 }} roll={-10}>
        <CityStraight center={[0, 0, -6]} />
        <LowPolyCar {...carProps(STR, STR.color)} hazards={blink(f)} stinky position={[0.6, 0, z]} rotationY={Math.PI * 0.12} />
      </Shot3D>
      <Sticker text="BEEP BEEP BEEP" x={500} y={860} rot={-7} size={74} bg="#FFE14A" fg="#111" startFrame={4} />
    </>
  );
};

/** S04a: the tractor coughs black smoke; a front wheel wobbles. */
export const S04a: React.FC = () => {
  const { f, s, k } = useShot();
  const x = interpolate(k, [0, 1], [-2, 1.5]);
  return (
    <Shot3D from={{ pos: [8, 1.1, 5], target: [0, 0.5, 0], fov: 42 }} to={{ pos: [7, 1.0, 4], target: [0.8, 0.5, 0], fov: 38 }} roll={10}>
      <CityStraight center={[0, 0, 0]} />
      <LowPolyCar {...carProps(STR, STR.color)} stinky wobble={Math.sin(f * 1.3) * 0.25} position={[x, Math.abs(Math.sin(f * 0.9)) * 0.03, 0]} rotationY={Math.PI / 2} />
      <SmokePuffs at={[x - 2.2, 0.5, 0]} t={s} drift={[-1, 0]} />
    </Shot3D>
  );
};

/** S04b: close on the STINKY air freshener swinging from the halo. */
export const S04b: React.FC = () => {
  const { f, s } = useShot();
  return (
    <Shot3D from={{ pos: [0.9, 1.25, 1.9], target: [0, 0.8, 0.7], fov: 34 }} to={{ pos: [0.7, 1.15, 1.55], target: [0, 0.78, 0.7], fov: 30 }} roll={-8}>
      <CityStraight center={[0, 0, 0]} />
      <LowPolyCar {...carProps(STR, STR.color)} stinky wobble={Math.sin(f * 0.7) * 0.45} position={[0, 0, 0]} rotationY={0} />
      <SmokePuffs at={[0, 0.5, -2.6]} t={s} drift={[0, -1]} />
    </Shot3D>
  );
};

/** Trackside bay for S05: the RESERVED 18 bay sits on the verge right beside the kerb, so Lance reverses straight
 * off the racing line into it while the race carries on behind him (owner: "on the side of the track"). */
const TracksideBay: React.FC<{ carZ: number; hazards: boolean; t: number }> = ({ carZ, hazards, t }) => {
  const passX = -30 + ((t * 26) % 70);
  return (
    <>
      <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
      <GoldenHourLights shadowSize={26} sunDir={[-0.45, 0.8, -0.55]} center={[0, 0, 6]} />
      <Box size={[400, 0.01, 400]} at={[0, -0.01, 0]} color={PAL.grass} cast={false} />
      {/* the track (race runs along +x), edge lines, kerb on the bay side */}
      <Box size={[200, 0.04, 12]} at={[0, 0.02, 0]} color={PAL.asphalt} cast={false} />
      {[-5.6, 5.6].map((z) => (
        <Box key={z} size={[200, 0.05, 0.22]} at={[0, 0.03, z]} color="#f4f1e8" cast={false} />
      ))}
      {Array.from({ length: 60 }).map((_, i) => (
        <Box key={`k${i}`} size={[1.2, 0.08, 0.9]} at={[(i - 30) * 1.2, 0.04, 6.45]} color={i % 2 ? "#f2f0ea" : "#d8312b"} cast={false} />
      ))}
      {/* the bay: painted on the verge directly beside the kerb */}
      <Box size={[4.2, 0.03, 7.2]} at={[0, 0.02, 10.6]} color="#8d929b" cast={false} />
      {[-1.8, 1.8].map((x) => (
        <Box key={x} size={[0.18, 0.05, 7.2]} at={[x, 0.04, 10.6]} color="#f4f1e8" cast={false} />
      ))}
      <Box size={[3.78, 0.05, 0.18]} at={[0, 0.04, 14.1]} color="#f4f1e8" cast={false} />
      {/* RESERVED 18 sign at the head of the bay */}
      <Box size={[0.12, 2.4, 0.12]} at={[2.6, 1.2, 14.2]} color="#5b5f66" />
      <mesh position={[2.6, 2.6, 14.1]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.1, 1.05]} />
        <meshStandardMaterial color="#1f6fd1" roughness={0.6} />
      </mesh>
      <GroundText text="RESERVED 18" lines={["RESERVED", "18"]} at={[-3.6, 0.06, 10.6]} width={2.6} color="#FFE14A" rotZ={Math.PI / 2} />
      {/* reversing tyre marks from the racing line across the kerb into the bay */}
      {[-0.78, 0.78].map((x) => (
        <Box key={`tm${x}`} size={[0.2, 0.032, 5]} at={[x, 0.034, 4.5]} color="#3f4247" cast={false} />
      ))}
      {/* wall, wraps, buildings behind */}
      <Box size={[80, 1.1, 0.6]} at={[0, 0.55, 16]} color={PAL.concrete} />
      {Array.from({ length: 12 }).map((_, i) => (
        <Box key={`w${i}`} size={[5.6, 1.0, 0.1]} at={[-33 + i * 6, 0.6, 15.68]} color={["#f6b2c9", "#a9d8f2", "#ffe08a", "#b9e6b0"][i % 4]} />
      ))}
      {[-20, -10, 0, 10, 20].map((x, i) => (
        <Tree key={x} at={[x + 4, 0, 18 + (i % 2)]} s={1.2} kind={i % 2 ? "ball" : "pine"} />
      ))}
      {/* the race carries on: two cars pass on the track */}
      <LowPolyCar {...carProps(OCO, "#ffffff", "#d6262f")} position={[passX, 0, -2.2]} rotationY={Math.PI / 2} />
      <LowPolyCar {...carProps(HAM, "#FFE14A", "#7a1fa2")} position={[passX - 9, 0, 1.8]} rotationY={Math.PI / 2} />
      <LowPolyCar {...carProps(STR, STR.color)} hazards={hazards} stinky position={[0, 0, carZ]} rotationY={Math.PI} />
    </>
  );
};

/** S05: top-down: Lance reverses off the track into the trackside RESERVED 18 bay. */
export const S05: React.FC = () => {
  const { f, k, s: sec } = useShot();
  const carZ = interpolate(k, [0, 0.8], [2.0, 10.9], { easing: outCubic, extrapolateRight: "clamp" });
  const ang = THREE.MathUtils.degToRad(interpolate(k, [0, 1], [-14, -6]));
  const dist = interpolate(k, [0, 1], [22, 19.5]);
  return (
    <>
      <Shot3D from={{ pos: [Math.sin(ang) * dist * 0.42, dist, 2.5 - Math.cos(ang) * dist * 0.42], target: [0, 0, 6.5], fov: 50 }} roll={6 + k * 3}>
        <TracksideBay carZ={carZ} hazards={blink(f)} t={sec} />
      </Shot3D>
      <Sticker text="🔒 CHIRP" x={850} y={640} rot={8} size={56} bg="#FFE14A" fg="#111" startFrame={Math.round(0.75 * 75)} font="caption" />
    </>
  );
};

/** S07: Ocon rolls past the parked Aston with a side-eye bubble. */
export const S07: React.FC = () => {
  const { k } = useShot();
  const x = interpolate(k, [0, 1], [-14, 10]);
  return (
    <>
      <Shot3D from={{ pos: [-4, 1.6, 11], target: [-2, 0.5, 0], fov: 40 }} to={{ pos: [2, 1.6, 11], target: [2, 0.5, 0], fov: 40 }} roll={8}>
        <CityStraight center={[0, 0, 0]} />
        <LowPolyCar {...carProps(STR, STR.color)} stinky position={[0, 0, -5.2]} rotationY={Math.PI * 0.95} />
        <LowPolyCar {...carProps(OCO, "#ffffff", "#d6262f")} position={[x, 0, -1.8]} rotationY={Math.PI / 2} />
      </Shot3D>
      <Sticker text="👀" x={interpolate(k, [0, 1], [300, 760])} y={700} rot={-6} size={110} bg="#ffffff" fg="#111" startFrame={8} font="caption" />
    </>
  );
};

/** S08: the safety car pulls out of the pit exit, light bar strobing. */
export const S08: React.FC = () => {
  const { f, k } = useShot();
  const x = interpolate(k, [0, 1], [37, 46], { easing: Easing.in(Easing.quad) });
  const z = interpolate(k, [0, 1], [10, 6]);
  return (
    <Shot3D from={{ pos: [50, 2.2, 3.2], target: [38, 0.6, 9.5], fov: 42 }} to={{ pos: [49, 1.9, 3.8], target: [42, 0.6, 8], fov: 38 }} roll={-10}>
      <CityStraight pitLane center={[38, 0, 6]} />
      <SafetyCar position={[x, 0, z]} rotationY={Math.PI / 2 - 0.25} strobe={blink(f, 4)} />
    </Shot3D>
  );
};

/** S09: George's #63 leaves its box, stamped "1 LAP AGO". */
export const S09: React.FC = () => {
  const { k } = useShot();
  const x = interpolate(k, [0, 1], [-6, 3], { easing: Easing.in(Easing.quad) });
  return (
    <>
      <Shot3D from={{ pos: [-1, 2.2, 4.5], target: [-2, 0.6, 13], fov: 44 }} to={{ pos: [0, 2.0, 5.5], target: [0, 0.6, 13], fov: 40 }} roll={6}>
        <CityStraight pitLane center={[0, 0, 12]} />
        <LowPolyCar {...carProps(RUS, "#1d2a4a", RUS.color)} color="#C8CDD0" position={[x, 0, 13]} rotationY={Math.PI / 2} />
      </Shot3D>
      <StampOverlay text="1 LAP AGO" start={6} />
    </>
  );
};

/** S10: George's (sarcastic) good-luck streak, over the blurred pit lane. */
export const S10: React.FC = () => (
  <>
    <Shot3D from={{ pos: [0, 2.0, 5.5], target: [0, 0.6, 13], fov: 40 }} roll={6} blur>
      <CityStraight pitLane center={[0, 0, 12]} />
      <LowPolyCar {...carProps(RUS, "#1d2a4a", RUS.color)} color="#C8CDD0" position={[3, 0, 13]} rotationY={Math.PI / 2} />
    </Shot3D>
    <LuckCard number={63} color={RUS.color} />
  </>
);

/** S11a: Kimi's #12 shoots out of the pit lane into the lead. */
export const S11a: React.FC = () => {
  const { k } = useShot();
  const x = interpolate(k, [0, 1], [41, 52], { easing: Easing.in(Easing.quad) });
  const z = interpolate(k, [0, 1], [9, 3]);
  return (
    <Shot3D from={{ pos: [55, 2.2, 0.5], target: [42, 0.5, 8.5], fov: 44 }} to={{ pos: [55, 1.9, 1.5], target: [48, 0.5, 5], fov: 40 }} roll={-12}>
      <CityStraight pitLane center={[44, 0, 5]} />
      <LowPolyCar {...carProps(ANT, "#ffffff", ANT.color)} color="#C8CDD0" position={[x, 0, z]} rotationY={Math.PI / 2 - 0.35} />
    </Shot3D>
  );
};

/** S11b: timing tower flips: Antonelli P1 (fiction). */
export const S11b: React.FC = () => (
  <>
    <Shot3D from={{ pos: [56, 0.7, 2], target: [48, 0.6, 5], fov: 38 }} roll={-12} blur>
      <CityStraight pitLane center={[44, 0, 5]} />
    </Shot3D>
    <TimingTowerCard
      title="TIMING"
      flipAt={4}
      rows={[
        { pos: "1", code: "ANT", color: ANT.color, gap: "LEADER", highlight: true },
        { pos: "2", code: "RUS", color: RUS.color, gap: "+1.2" },
        { pos: "3", code: "VER", color: VER.color, gap: "+1.9" },
      ]}
    />
  </>
);

/** A small grid of cars behind the safety car; `gap` scales the spacing (accordion). */
const Pack: React.FC<{ lead: number; gap: number; withSc?: boolean; f: number }> = ({ lead, gap, withSc = true, f }) => {
  const field = [ANT, RUS, VER, LEC, HAM, PIA, NOR, OCO, ALO];
  return (
    <>
      {withSc && <SafetyCar position={[lead + 9, 0, 0]} rotationY={Math.PI / 2} strobe={blink(f, 4)} />}
      {field.map((d, i) => (
        <LowPolyCar key={d.code} {...carProps(d, "#ffffff", d.color)} color={d.teamId === "mercedes" ? "#C8CDD0" : d.color} position={[lead - i * gap, 0, i % 2 ? 1.6 : -1.6]} rotationY={Math.PI / 2} />
      ))}
    </>
  );
};

/** S12: drone top-down, the pack compresses behind the safety car. */
export const S12: React.FC = () => {
  const { f, k } = useShot();
  const gap = interpolate(k, [0, 1], [16, 6.2], { easing: outCubic });
  return (
    <Shot3D from={{ pos: [-20, 46, 14], target: [-22, 0, 0], fov: 46 }} to={{ pos: [-18, 40, 11], target: [-20, 0, 0], fov: 44 }} roll={5}>
      <CityStraight center={[-20, 0, 0]} from={-160} to={60} />
      <Pack lead={0} gap={gap} f={f} />
    </Shot3D>
  );
};

/** S13: low chase, Max inches from George's rear wing. */
export const S13: React.FC = () => {
  const { f, k } = useShot();
  const vx = k * 18;
  const wob = Math.sin(f * 0.35) * 0.25;
  return (
    <Shot3D from={{ pos: [vx - 13, 0.8, 1.6], target: [vx, 0.5, -0.2], fov: 40 }} to={{ pos: [vx - 11, 0.75, 1.3], target: [vx, 0.5, -0.2], fov: 36 }} roll={-8}>
      <CityStraight center={[vx, 0, 0]} />
      <LowPolyCar {...carProps(RUS, "#1d2a4a", RUS.color)} color="#C8CDD0" position={[vx, 0, 0]} rotationY={Math.PI / 2} />
      <LowPolyCar {...carProps(VER, "#14215a", "#F47600")} position={[vx - 5.6 + wob * 0.3, 0, -0.3 + wob]} rotationY={Math.PI / 2} />
    </Shot3D>
  );
};

/** S14 (re-hook): record scratch, 6-frame freeze, snap zoom, every strategist's head turns. */
export const S14: React.FC = () => {
  const { f, s } = useShot();
  const zoom = interpolate(f, [6, 12], [0, 1], { easing: outCubic, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const turn = interpolate(f, [14, 22], [0, -2.1], { easing: outCubic, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [interpolate(zoom, [0, 1], [6.5, 3.2]), interpolate(zoom, [0, 1], [2.8, 2.2]), interpolate(zoom, [0, 1], [7.5, 4.0])], target: [0, 1.5, 0], fov: interpolate(zoom, [0, 1], [48, 34]) }} roll={0} ease={() => 0}>
        <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
        <GoldenHourLights shadowSize={14} sunDir={[0.4, 0.6, -0.6]} />
        <Box size={[40, 0.04, 40]} at={[0, 0, 0]} color={PAL.asphalt} cast={false} />
        <PitWall headYaw={turn} t={s} />
      </Shot3D>
      {f < 6 && <AbsoluteFill style={{ background: "rgba(255,255,255,0.18)" }} />}
    </>
  );
};

/** S15: whiteboard over the blurred pit wall. */
export const S15: React.FC = () => (
  <>
    <Shot3D from={{ pos: [3.2, 2.2, 4.0], target: [0, 1.5, 0], fov: 34 }} roll={-4} blur>
      <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
      <GoldenHourLights shadowSize={14} sunDir={[0.4, 0.6, -0.6]} />
      <PitWall headYaw={-2.1} t={0} />
    </Shot3D>
    <Whiteboard />
  </>
);

/** Hairpin pair, positions shared by S16a/b/c (see StyleS16, approved at STOP 1). */
function usePair(local: number) {
  const k = local;
  const spin = interpolate(k, [0.3, 1], [0, 1], { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const r = (R_IN + R_OUT) / 2 - 2.5;
  const lecA = Math.PI + 0.18 - k * 0.25;
  const hamA = Math.PI + 0.32 - k * 0.22;
  const lec: [number, number, number] = [Math.cos(lecA) * r, 0, -Math.sin(lecA) * r];
  const ham: [number, number, number] = [Math.cos(hamA) * (r + 3.1) + spin * 0.8, 0, -Math.sin(hamA) * (r + 3.1) + spin * 0.6];
  const heading = (a: number) => -a + Math.PI;
  return { lec, ham, lecYaw: heading(lecA) + spin * 2.4, hamYaw: heading(hamA) - spin * 1.9, spin, r, contact: [(lec[0] + ham[0]) / 2, 0, (lec[2] + ham[2]) / 2] as [number, number, number] };
}

const HairpinWorld: React.FC<{ k: number; s: number; impact?: number }> = ({ k, s, impact }) => {
  const p = usePair(k);
  return (
    <>
      <SkyGradient top={PAL.sky} bottom={PAL.skyLow} />
      <GoldenHourLights shadowSize={30} sunDir={[0.5, 0.55, 0.65]} center={[-p.r, 0, 0]} />
      <Box size={[400, 0.01, 400]} at={[0, -0.01, 0]} color={PAL.grass} cast={false} />
      <Hairpin />
      <Grandstand at={[-R_OUT - 9, 0, -3]} rotY={Math.PI / 2} t={s} />
      <LowPolyCar color={LEC.color} number={LEC.number} helmet="#f4f4f4" helmetStripe={LEC.color} position={p.lec} rotationY={p.lecYaw} tilt={[0, p.spin * 0.05]} />
      <LowPolyCar color={HAM.color} number={HAM.number} helmet="#FFE14A" helmetStripe="#7a1fa2" position={p.ham} rotationY={p.hamYaw} tilt={[0, -p.spin * 0.06]} />
      {impact != null && <Impact at={p.contact} k={impact} />}
    </>
  );
};

/** S16a: apex cam, two red cars side by side (slow motion: the pair clock runs at 1/3). */
export const S16a: React.FC = () => {
  const { k, s } = useShot();
  const p = usePair(k * 0.25);
  return (
    <Shot3D from={{ pos: [-p.r + 9, 2.4, 9.5], target: [p.contact[0], 0.6, p.contact[2]], fov: 46 }} to={{ pos: [-p.r + 8.5, 2.3, 9], target: [p.contact[0], 0.6, p.contact[2]], fov: 44 }} roll={10}>
      <HairpinWorld k={k * 0.25} s={s} />
    </Shot3D>
  );
};

export const S16b: React.FC = () => {
  const { k, s } = useShot();
  const pk = 0.25 + k * 0.3;
  const p = usePair(pk);
  return (
    <>
      <Shot3D from={{ pos: [-p.r + 8.5, 3.0, 8.5], target: [p.contact[0], 0.6, p.contact[2] - 0.5], fov: 44 }} to={{ pos: [-p.r + 7.3, 2.7, 7], target: [p.contact[0], 0.6, p.contact[2] - 0.5], fov: 40 }} roll={-12}>
        <HairpinWorld k={pk} s={s} impact={interpolate(k, [0.1, 1], [0, 0.7], { extrapolateLeft: "clamp" })} />
      </Shot3D>
      <Sticker text="BONK!" x={600} y={690} rot={-9} size={136} bg="#FFE14A" fg="#111" startFrame={3} />
    </>
  );
};

export const S16c: React.FC = () => {
  const { k, s } = useShot();
  const pk = 0.55 + k * 0.45;
  const p = usePair(pk);
  return (
    <Shot3D from={{ pos: [-p.r + 16, 12, 16], target: [p.contact[0], 0.4, p.contact[2]], fov: 42 }} to={{ pos: [-p.r + 14, 11, 14], target: [p.contact[0], 0.4, p.contact[2]], fov: 40 }} roll={6}>
      <HairpinWorld k={pk} s={s} impact={0.7 + k * 0.3} />
    </Shot3D>
  );
};

/** S17: the safety car peels into the pit lane; the field launches. */
export const S17: React.FC = () => {
  const { f, k } = useShot();
  const lead = interpolate(k, [0, 1], [0, 26], { easing: Easing.in(Easing.quad) });
  const scX = 9 + k * 8;
  const scZ = interpolate(k, [0, 1], [0, 8.5], { easing: outCubic });
  return (
    <Shot3D from={{ pos: [24, 3.2, -12], target: [6, 0.6, 2], fov: 44 }} to={{ pos: [26, 3, -11], target: [12, 0.6, 2], fov: 42 }} roll={-8}>
      <CityStraight pitLane center={[10, 0, 2]} />
      <SafetyCar position={[scX, 0, scZ]} rotationY={Math.PI / 2 - 0.5 * k} strobe={false} />
      <Pack lead={lead} gap={6.4} withSc={false} f={f} />
    </Shot3D>
  );
};

/** S18: Alonso's #14 rolls to a stop; the dash flashes LOL. */
export const S18: React.FC = () => {
  const { f, k } = useShot();
  const x = interpolate(k, [0, 0.8], [-6, 0], { easing: outCubic, extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [6, 1.4, 6], target: [-1, 0.5, 0], fov: 40 }} to={{ pos: [4.5, 1.2, 4.5], target: [-0.5, 0.5, 0], fov: 36 }} roll={9}>
        <CityStraight center={[0, 0, 0]} />
        <LowPolyCar {...carProps(ALO, "#1868DB", "#FFE14A")} hazards={k > 0.8 && blink(f)} position={[x, 0, -2]} rotationY={Math.PI / 2} />
      </Shot3D>
      {k > 0.45 && (
        <div style={{ position: "absolute", left: 540, top: 820, transform: "translate(-50%,-50%) rotate(-5deg)", background: "#0b0d11", border: "6px solid #fff", borderRadius: 22, padding: "16px 36px", fontFamily: FONT.mono, fontWeight: 800, fontSize: 110, color: blink(f, 6) ? "#39ff7a" : PINK }}>
          LOL
        </div>
      )}
    </>
  );
};

/** S19a/b: thought bubble (contract + ?), then the rain cloud. */
const RainCloud: React.FC<{ at: [number, number, number]; f: number }> = ({ at, f }) => (
  <group position={at}>
    {[
      [0, 0, 0, 0.8],
      [0.8, -0.1, 0, 0.6],
      [-0.8, -0.1, 0.1, 0.65],
      [0.3, 0.35, 0, 0.6],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}>
        <icosahedronGeometry args={[r, 0]} />
        <meshStandardMaterial color="#6f7784" flatShading />
      </mesh>
    ))}
    {Array.from({ length: 14 }).map((_, i) => {
      const y = -0.6 - (((f * 0.12 + i * 0.37) % 1.6) as number);
      return (
        <mesh key={`r${i}`} position={[-0.9 + (i % 7) * 0.3, y, (i % 2) * 0.3 - 0.15]}>
          <boxGeometry args={[0.03, 0.28, 0.03]} />
          <meshStandardMaterial color="#9fd3ff" />
        </mesh>
      );
    })}
  </group>
);

export const S19a: React.FC = () => {
  const { f } = useShot();
  return (
    <>
      <Shot3D from={{ pos: [1.6, 1.3, 2.4], target: [0, 0.75, 0.3], fov: 34 }} to={{ pos: [1.3, 1.25, 2.0], target: [0, 0.75, 0.3], fov: 32 }} roll={-5}>
        <CityStraight center={[0, 0, 0]} />
        <LowPolyCar {...carProps(ALO, "#1868DB", "#FFE14A")} hazards={blink(f)} position={[0, 0, 0]} rotationY={0.2} />
      </Shot3D>
      <Sticker text="📝❓" x={560} y={640} rot={4} size={130} bg="#ffffff" fg="#111" startFrame={2} font="caption" />
    </>
  );
};

export const S19b: React.FC = () => {
  const { f } = useShot();
  return (
    <Shot3D from={{ pos: [3.5, 2.6, 4.5], target: [0, 1.2, 0], fov: 40 }} to={{ pos: [3.1, 2.4, 4], target: [0, 1.2, 0], fov: 38 }} roll={4}>
      <CityStraight center={[0, 0, 0]} />
      <LowPolyCar {...carProps(ALO, "#1868DB", "#FFE14A")} hazards={blink(f)} position={[0, 0, 0]} rotationY={0.2} />
      <RainCloud at={[0, 2.8, 0.3]} f={f} />
    </Shot3D>
  );
};

/** S20: radio card: "Oscar, please let Lando by 🙏". */
export const S20: React.FC = () => (
  <>
    <Shot3D from={{ pos: [8, 2, 8], target: [0, 0.5, 0], fov: 42 }} roll={0} blur>
      <CityStraight center={[0, 0, 0]} />
      <LowPolyCar {...carProps(PIA, "#14215a", PIA.color)} position={[0, 0, -1.6]} rotationY={Math.PI / 2} />
    </Shot3D>
    <RadioCard number={81} color={PIA.color} line={<>Oscar, please let Lando by 🙏</>} />
  </>
);

/** S21: timing tower, #81 a full pit stop clear of NOR (fiction), giant "?". */
export const S21: React.FC = () => (
  <>
    <Shot3D from={{ pos: [8, 2, 8], target: [0, 0.5, 0], fov: 42 }} roll={0} blur>
      <CityStraight center={[0, 0, 0]} />
    </Shot3D>
    <TimingTowerCard
      title="GAP"
      rows={[
        { pos: "5", code: "PIA", color: PIA.color, gap: "+18.2", highlight: true },
        { pos: "6", code: "NOR", color: NOR.color, gap: "+24.6" },
      ]}
      y={760}
    />
    <Sticker text="?" x={820} y={1000} rot={12} size={200} bg={PINK} fg="#fff" startFrame={10} />
  </>
);

/** S22a/b: Lando slides past Oscar in slow motion; confetti, then crickets. */
export const S22a: React.FC = () => {
  const { k } = useShot();
  const pia = 2 + k * 4;
  const nor = interpolate(k, [0, 1], [-4.5, 9]);
  return (
    <Shot3D from={{ pos: [0.5, 2.6, 6.8], target: [3, 0.3, 0], fov: 52 }} to={{ pos: [3.0, 2.4, 6.6], target: [5, 0.3, 0], fov: 50 }} roll={-8}>
      <CityStraight center={[3, 0, 0]} />
      <LowPolyCar {...carProps(PIA, "#14215a", PIA.color)} position={[pia, 0, -1.6]} rotationY={Math.PI / 2} />
      <LowPolyCar {...carProps(NOR, "#FFE14A", "#14215a")} position={[nor, 0, 1.4]} rotationY={Math.PI / 2} />
    </Shot3D>
  );
};

export const S22b: React.FC = () => {
  const { k } = useShot();
  const c = interpolate(k, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [16, 3, 10], target: [9, 0.5, 0], fov: 42 }} to={{ pos: [15, 2.8, 9], target: [9, 0.5, 0], fov: 40 }} roll={5}>
        <CityStraight center={[9, 0, 0]} />
        <LowPolyCar {...carProps(PIA, "#14215a", PIA.color)} position={[7.5, 0, -1.6]} rotationY={Math.PI / 2} />
        <LowPolyCar {...carProps(NOR, "#FFE14A", "#14215a")} position={[10.5, 0, 0.2]} rotationY={Math.PI / 2} />
        <Confetti at={[10.5, 0, 0]} k={c} />
      </Shot3D>
      <Sticker text="ONLY OVERTAKE 🏆" x={510} y={820} rot={-5} size={80} bg="#FFC83D" fg="#111" startFrame={2} />
    </>
  );
};

/* ------------------------------- stewards shots ------------------------------- */

const StampOverlay: React.FC<{ text: string; start: number }> = ({ text, start }) => (
  <Sticker text={text} x={520} y={800} rot={-10} size={110} bg="#d6262f" fg="#fff" startFrame={start} />
);

export const S06: React.FC = () => {
  const { f } = useShot();
  const arm = interpolate(f, [0, 6, 9], [0.9, 1, 0.2], { extrapolateRight: "clamp" });
  return (
    <>
      <Shot3D from={{ pos: [1.6, 2.1, 3.2], target: [0, 1.25, -0.2], fov: 40 }} to={{ pos: [1.2, 1.9, 2.4], target: [0, 1.25, -0.2], fov: 36 }} roll={-5} blur={f > 10}>
        <StewardsOffice armUp={arm} />
      </Shot3D>
      {f > 8 && <StampCard lines={["OCON", "+5 s"]} start={10} paper={<PaperLines title="STEWARDS · DECISION" />} />}
    </>
  );
};

export const S23a: React.FC = () => (
  <Shot3D from={{ pos: [1.8, 2.0, 3.4], target: [0, 1.4, -0.6], fov: 40 }} to={{ pos: [1.3, 1.85, 2.6], target: [0, 1.4, -0.6], fov: 36 }} roll={-4}>
    <StewardsOffice armUp={0.2} />
  </Shot3D>
);

export const S23b: React.FC = () => (
  <>
    <Shot3D from={{ pos: [0.4, 3.6, 0.6], target: [0, 1.2, 0], fov: 40 }} roll={6} blur>
      <StewardsOffice armUp={1} />
    </Shot3D>
    <StampCard lines={["APPROVED"]} start={8} color="#ffffff" paper={<MadridBlueprint />} />
    <Sticker text="POINTLESS BANKING ↗" x={560} y={930} rot={-6} size={64} bg="#FFE14A" fg="#111" startFrame={70} />
  </>
);

export const PART1: Record<string, React.FC> = {
  S01a, S01b, S02a, S02b, S03a, S03b, S04a, S04b, S05, S06, S07, S08, S09, S10, S11a, S11b, S12, S13, S14, S15,
  S16a, S16b, S16c, S17, S18, S19a, S19b, S20, S21, S22a, S22b, S23a, S23b, S24a, S24b, S24c,
};
