import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Shot3D, useShot } from "./Shot3D";
import { Bedroom, Fan } from "../world/Bedroom";
import { FONT, PINK, SAFE } from "../theme";

/**
 * END CARD (EDIT_SPEC §6): the blurred bedroom from S01a behind (so the loop cut back to S01a is
 * seamless), the GhostLap wordmark, the tagline, the URL, "Hosted on Embarko", "Best on desktop",
 * and the small disclaimer in the bottom-safe area.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { s } = useShot();
  const pop = (d: number) => spring({ frame: frame - d, fps, config: { damping: 12, stiffness: 220, mass: 0.6 } });
  return (
    <AbsoluteFill>
      <Shot3D from={{ pos: [2.3, 1.55, 2.9], target: [0.0, 1.15, -0.5], fov: 46 }} to={{ pos: [1.8, 1.5, 2.2], target: [0.0, 1.15, -0.5], fov: 42 }} roll={3} blur>
        <ambientLight intensity={0.35} color="#b9c4ff" />
        <Bedroom t={s} />
        <Fan position={[0.1, 0.62, -0.3]} rotationY={0.35} nod={0.15 + Math.sin(frame * 0.62) * 0.38} phoneUp={0.25} />
      </Shot3D>
      <AbsoluteFill style={{ alignItems: "center", paddingRight: SAFE.right / 2, color: "#fff", textAlign: "center" }}>
        <div style={{ marginTop: 340, transform: `scale(${pop(0)}) rotate(-4deg)`, background: "#FFE14A", border: "6px solid #0b0d11", borderRadius: 26, padding: "10px 40px", boxShadow: "0 14px 0 rgba(0,0,0,0.35)" }}>
          <span style={{ fontFamily: FONT.title, fontSize: 150, color: "#0b0d11", letterSpacing: 2 }}>GHOST</span>
          <span style={{ fontFamily: FONT.title, fontSize: 150, color: PINK, letterSpacing: 2 }}>LAP</span>
        </div>
        <div style={{ marginTop: 70, width: 840, fontFamily: FONT.caption, fontWeight: 900, fontSize: 76, lineHeight: 1.08, transform: `scale(${pop(6)})`, WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>
          Watch any F1 race in 3D. <span style={{ color: PINK }}>Then rewrite it.</span>
        </div>
        <div style={{ marginTop: 470, transform: `scale(${pop(12)})`, background: "#fff", color: "#0b0d11", borderRadius: 40, padding: "18px 44px", fontFamily: FONT.mono, fontWeight: 800, fontSize: 46 }}>ghostlap.embarko.app</div>
        <div style={{ marginTop: 26, opacity: interpolate(frame, [14, 22], [0, 1], { extrapolateRight: "clamp" }), fontFamily: FONT.caption, fontWeight: 700, fontSize: 36 }}>Hosted on Embarko · Best on desktop</div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: SAFE.right,
          bottom: SAFE.bottom + 20,
          textAlign: "center",
          color: "rgba(255,255,255,0.85)",
          fontFamily: FONT.caption,
          fontWeight: 600,
          fontSize: 28,
          lineHeight: 1.3,
        }}
      >
        Part 1 is a fictional race · satire · unofficial fan project, not affiliated with Formula 1
      </div>
    </AbsoluteFill>
  );
};
