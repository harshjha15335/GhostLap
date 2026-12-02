import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PINK, SAFE, W } from "../theme";

/** "FICTIONAL RACE · SATIRE" tag: top-left, inside the safe zone, on for all of Part 1 (bible rule 1). */
export const FictionTag: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 48,
      top: SAFE.top + 16,
      padding: "12px 22px",
      borderRadius: 14,
      background: "rgba(10,12,16,0.78)",
      border: "3px solid rgba(255,255,255,0.9)",
      color: "#fff",
      fontFamily: FONT.caption,
      fontWeight: 800,
      fontSize: 34,
      letterSpacing: 2,
      lineHeight: 1,
      display: "flex",
      alignItems: "center",
      gap: 12,
    }}
  >
    <span style={{ width: 16, height: 16, borderRadius: 8, background: PINK, display: "inline-block" }} />
    FICTIONAL RACE · SATIRE
  </div>
);

/**
 * One VO word at a time (EDIT_SPEC move 1): Inter Black, white, black outline, keyword pink,
 * centred at ~60 % height. `startFrame` = when this word began (for the pop).
 */
export const WordCaption: React.FC<{ word: string; keyword?: boolean; startFrame: number; y?: number }> = ({ word, keyword = false, startFrame, y = 1152 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 400, mass: 0.4 }, durationInFrames: 5 });
  const scale = interpolate(pop, [0, 0.6, 1], [0.9, 1.08, 1]);
  const text = word.toUpperCase();
  const maxW = W - 2 * 110 - SAFE.right / 2;
  // auto-shrink long words: approximate Inter Black width ≈ 0.68 em per glyph
  const size = Math.min(150, Math.floor(maxW / (0.68 * Math.max(3, text.length))));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: SAFE.right / 2,
          top: y - size / 2,
          textAlign: "center",
          transform: `scale(${scale})`,
          fontFamily: FONT.caption,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1,
          color: keyword ? PINK : "#ffffff",
          WebkitTextStroke: "10px #000",
          paintOrder: "stroke fill",
          textShadow: "0 8px 18px rgba(0,0,0,0.55)",
          letterSpacing: -1,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Tilted pill sticker (EDIT_SPEC move 4). */
export const Sticker: React.FC<{
  text: string;
  bg?: string;
  fg?: string;
  x: number;
  y: number;
  rot?: number;
  size?: number;
  startFrame?: number;
  font?: "title" | "caption";
}> = ({ text, bg = "#111", fg = "#fff", x, y, rot = -6, size = 96, startFrame = 0, font = "title" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - startFrame, fps, config: { damping: 9, stiffness: 300, mass: 0.5 } });
  if (frame < startFrame) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${pop})`,
        background: bg,
        color: fg,
        padding: `${size * 0.16}px ${size * 0.38}px`,
        borderRadius: size * 0.28,
        fontFamily: font === "title" ? FONT.title : FONT.caption,
        fontWeight: font === "title" ? 400 : 900,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: 1,
        whiteSpace: "nowrap",
        boxShadow: "0 14px 0 rgba(0,0,0,0.28), 0 18px 40px rgba(0,0,0,0.35)",
        border: "5px solid #fff",
      }}
    >
      {text}
    </div>
  );
};

/** Title sticker: the screenplay CAPTION line, upper-middle, inside the safe zone. */
export const TitleSticker: React.FC<{ text: string; startFrame?: number; rot?: number }> = ({ text, startFrame = 0, rot = -4 }) => (
  <Sticker text={text} x={(W - SAFE.right) / 2 + 20} y={SAFE.top + 175} rot={rot} size={76} bg="#0b0d11" startFrame={startFrame} />
);

/** Warm grade + soft vignette over the 3D (EDIT_SPEC §3: warm key, falloff to the edges). */
export const Grade: React.FC<{ warmth?: number }> = ({ warmth = 0.1 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse 85% 70% at 50% 45%, rgba(255,190,120,${warmth * 0.5}) 0%, rgba(0,0,0,0) 55%, rgba(20,8,0,0.38) 100%)`,
      mixBlendMode: "multiply",
    }}
  />
);
