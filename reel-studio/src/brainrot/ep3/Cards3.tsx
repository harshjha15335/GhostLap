import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PINK } from "../theme";

/** 2D inserts for the third reel, in the same card language as overlay/Cards.tsx and ep2/Cards2.tsx. */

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

const Strike: React.FC<{ k: number }> = ({ k }) => (
  <span style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 14, background: PINK, transform: `rotate(-8deg) scaleX(${k})`, transformOrigin: "0 50%", borderRadius: 7 }} />
);

/** "V8 ✗  V10 ✗": two engine tags pop in and get struck through one after the other. */
export const NotV8Card: React.FC<{ strikeAt?: [number, number] }> = ({ strikeAt = [8, 22] }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const tag = (label: string, at: number, i: number) => {
    const s = interpolate(frame, [at, at + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div key={label} style={{ position: "relative", display: "inline-block", margin: "0 26px", transform: `rotate(${i ? 4 : -5}deg)` }}>
        <span style={{ display: "inline-block", background: "#2a2d33", borderRadius: 22, padding: "10px 34px", fontFamily: FONT.title, fontSize: 150, lineHeight: 1, opacity: 1 - s * 0.45 }}>{label}</span>
        <Strike k={s} />
      </div>
    );
  };
  return (
    <div style={{ ...card, top: 800, width: 880, padding: "40px 30px 46px", textAlign: "center", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, marginBottom: 26, opacity: 0.75 }}>ENGINE SPEC</div>
      {tag("V8", strikeAt[0], 0)}
      {tag("V10", strikeAt[1], 1)}
    </div>
  );
};

/** The pre-restart "meal": three lines tick in, then the total. */
export const RecipeCard: React.FC<{ every?: number }> = ({ every = 9 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const rows: [string, string][] = [
    ["🥫🥫🥫", "3 × ENERGY DRINK"],
    ["🥃", "1 × RED BULL SHOT"],
    ["☕", "…IN YOUR COFFEE"],
  ];
  return (
    <div style={{ ...card, top: 790, width: 880, padding: "36px 44px 40px", background: "#fbf6ea", color: "#0b0d11", transform: `translate(-50%, -50%) rotate(2deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, opacity: 0.6, marginBottom: 18 }}>RED FLAG MENU</div>
      {rows.map(([icon, text], i) => {
        const p = spring({ frame: frame - 6 - i * every, fps, config: { damping: 12, stiffness: 240, mass: 0.6 } });
        if (frame < 6 + i * every) return null;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, margin: "10px 0", opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
            <span style={{ fontSize: 70, width: 210, textAlign: "center" }}>{icon}</span>
            <span style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 52, lineHeight: 1.05 }}>{text}</span>
          </div>
        );
      })}
      {frame >= 6 + 3 * every && (
        <div style={{ marginTop: 16, borderTop: "5px dashed #0b0d11", paddingTop: 16, fontFamily: FONT.title, fontSize: 86, color: PINK, textAlign: "center" }}>= 🚀 FULLY WIRED</div>
      )}
    </div>
  );
};

/** Career stats board: RACES 1 · WINS 1 · WORKING LEGS 0, ticking in. */
export const StatsCard: React.FC<{ every?: number }> = ({ every = 11 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const rows: [string, string, string][] = [
    ["RACES", "1", "#fff"],
    ["WINS", "1", "#FFE14A"],
    ["WORKING LEGS", "0", PINK],
  ];
  return (
    <div style={{ ...card, top: 790, width: 860, padding: "38px 48px 30px", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, opacity: 0.7, marginBottom: 14 }}>F1 CAREER · FINAL</div>
      {rows.map(([label, val, col], i) => {
        const p = spring({ frame: frame - 2 - i * every, fps, config: { damping: 10, stiffness: 260, mass: 0.5 } });
        if (frame < 2 + i * every) return null;
        return (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: i ? "3px solid rgba(255,255,255,0.18)" : "none", padding: "12px 0" }}>
            <span style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 56 }}>{label}</span>
            <span style={{ fontFamily: FONT.title, fontSize: 120, lineHeight: 1, color: col, transform: `scale(${p})`, display: "inline-block" }}>{val}</span>
          </div>
        );
      })}
    </div>
  );
};
