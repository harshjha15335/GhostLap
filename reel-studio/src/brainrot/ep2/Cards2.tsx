import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PINK } from "../theme";

/** 2D inserts for the second reel, in the same card language as overlay/Cards.tsx (black card, white keyline, pop-in). */

const usePop = (start = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
};

const card: React.CSSProperties = {
  position: "absolute",
  left: "50%",
  borderRadius: 36,
  border: "6px solid #fff",
  boxShadow: "0 22px 0 rgba(0,0,0,0.3), 0 30px 70px rgba(0,0,0,0.45)",
  background: "#0b0d11",
  color: "#fff",
};

/** Lock-screen notifications stacking in, one every `every` frames (A02: what you missed). */
export const NotifCard: React.FC<{ items: { icon: string; text: string }[]; every?: number; start?: number }> = ({ items, every = 9, start = 2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: "50%", top: 450, width: 860, transform: "translateX(-50%) rotate(-2deg)", display: "flex", flexDirection: "column", gap: 16 }}>
      {items.map((it, i) => {
        const k = spring({ frame: frame - start - i * every, fps, config: { damping: 12, stiffness: 240, mass: 0.6 } });
        if (frame < start + i * every) return null;
        return (
          <div
            key={i}
            style={{
              transform: `translateY(${(1 - k) * -40}px) scale(${0.9 + k * 0.1})`,
              opacity: k,
              background: "rgba(246,246,246,0.96)",
              color: "#0b0d11",
              borderRadius: 34,
              padding: "16px 26px",
              display: "flex",
              alignItems: "center",
              gap: 24,
              boxShadow: "0 14px 34px rgba(0,0,0,0.35)",
              border: "4px solid #fff",
            }}
          >
            <div style={{ width: 68, height: 68, borderRadius: 18, background: "#0b0d11", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>{it.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 20, letterSpacing: 3, opacity: 0.6 }}>F1 · NOW</div>
              <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 38, lineHeight: 1.08 }}>{it.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Driver swap board: OUT name, arrow, IN name, in the team colour. */
export const SwapCard: React.FC<{ out: string; inn: string; color: string; start?: number; label?: string }> = ({ out, inn, color, start = 0, label = "DRIVER CHANGE" }) => {
  const frame = useCurrentFrame();
  const k = usePop(start);
  const flip = interpolate(frame - start, [10, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chip = (name: string, tag: string, bg: string, fg: string, strike = 0) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, width: 92, opacity: 0.75 }}>{tag}</span>
      <span style={{ position: "relative", background: bg, color: fg, borderRadius: 16, padding: "8px 26px", fontFamily: FONT.title, fontSize: 92, letterSpacing: 1 }}>
        {name}
        <span style={{ position: "absolute", left: 14, right: 14, top: "52%", height: 10, background: PINK, transform: `scaleX(${strike})`, transformOrigin: "0 50%" }} />
      </span>
    </div>
  );
  return (
    <div style={{ ...card, top: 790, width: 860, transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})`, padding: "38px 46px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT.mono, fontWeight: 700, fontSize: 32, letterSpacing: 4, marginBottom: 26 }}>
        <span style={{ width: 16, height: 46, borderRadius: 4, background: color }} />
        {label}
      </div>
      {chip(out, "OUT", "#2a2d33", "#fff", flip)}
      <div style={{ fontFamily: FONT.title, fontSize: 80, lineHeight: 1, margin: "10px 0 10px 120px", color: PINK }}>↓</div>
      {chip(inn, "IN", color, "#0b0d11")}
    </div>
  );
};

/** The big red button: a launch panel; the button presses down at `pressAt` and the panel flashes. */
export const RedButtonCard: React.FC<{ target: string; pressAt?: number; start?: number }> = ({ target, pressAt = 16, start = 0 }) => {
  const frame = useCurrentFrame();
  const k = usePop(start);
  const press = interpolate(frame - pressAt, [0, 3, 8], [0, 1, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = frame >= pressAt && Math.floor((frame - pressAt) / 4) % 2 === 0;
  return (
    <div style={{ ...card, top: 800, width: 820, transform: `translate(-50%, -50%) rotate(2deg) scale(${k})`, padding: "36px 44px 50px", background: flash ? "#2a0a0e" : "#0b0d11" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4 }}>
        <span>STRIKE PANEL</span>
        <span style={{ color: "#ffd23a" }}>TARGET: {target}</span>
      </div>
      <div style={{ position: "relative", height: 330, marginTop: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", width: 360, height: 120, top: 200, borderRadius: 60, background: "#3a3d44" }} />
        <div
          style={{
            position: "absolute",
            width: 300,
            height: 300,
            top: 10 + press * 34,
            borderRadius: "50%",
            background: "radial-gradient(circle at 38% 32%, #ff6b6b 0%, #e01b24 45%, #8e0b12 100%)",
            boxShadow: `0 ${34 - press * 30}px 0 #6d0a10, 0 0 ${flash ? 90 : 0}px rgba(255,40,40,0.8)`,
            border: "8px solid #1a1d22",
          }}
        />
      </div>
      <div style={{ textAlign: "center", fontFamily: FONT.title, fontSize: 70, marginTop: 6, letterSpacing: 2 }}>{frame >= pressAt ? "LAUNCHED 🚀" : "DO NOT PRESS"}</div>
    </div>
  );
};
