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

/** B04: the hook. "WHAT IF…" with the three ingredients ticking in, then a big "?" stamp. */
export const WhatIfCard: React.FC<{ at?: number[]; q?: number }> = ({ at = [3, 9, 16], q = 26 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const rows: [string, string][] = [
    ["🦴→🔩", "TITANIUM LEGS"],
    ["⚙️", "F1 ENGINE IN YOUR HIPS"],
    ["🏁", "ONE REAL F1 RACE"],
  ];
  const qk = spring({ frame: frame - q, fps, config: { damping: 9, stiffness: 280, mass: 0.5 } });
  return (
    <div style={{ ...card, top: 740, width: 900, padding: "34px 44px 40px", background: "#fbf6ea", color: "#0b0d11", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.title, fontSize: 118, lineHeight: 1, marginBottom: 14 }}>WHAT IF…</div>
      {rows.map(([icon, text], i) => {
        if (frame < at[i]) return null;
        const p = spring({ frame: frame - at[i], fps, config: { damping: 12, stiffness: 240, mass: 0.6 } });
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, margin: "8px 0", opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
            <span style={{ fontSize: 58, width: 190, textAlign: "center" }}>{icon}</span>
            <span style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 50, lineHeight: 1.05 }}>{text}</span>
          </div>
        );
      })}
      {frame >= q && (
        <div style={{ position: "absolute", right: -40, top: -70, width: 190, height: 190, borderRadius: 95, background: PINK, border: "6px solid #fff", color: "#fff", fontFamily: FONT.title, fontSize: 150, lineHeight: "190px", textAlign: "center", transform: `rotate(12deg) scale(${qk})` }}>?</div>
      )}
    </div>
  );
};

/**
 * B06: engineer's spec sheet of the real 2026 F1 power unit (FIA 2026 PU rules: 1.6-litre 90° V6, single turbo,
 * 350 kW MGU-K, MGU-H removed, 100% sustainable fuel, roughly half the power electric). Rows land on the VO words.
 */
export const SpecCard: React.FC<{ at: [number, number, number, number, number] }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const rows: [string, string, string, boolean][] = [
    ["ICE", "1.6 L V6 · 90° · SINGLE TURBO", "#fff", false],
    ["MGU-K", "350 kW ⚡", "#FFE14A", false],
    ["MGU-H", "DELETED", PINK, true],
    ["FUEL", "100% SUSTAINABLE", "#7CF29A", false],
  ];
  const foot = spring({ frame: frame - at[4], fps, config: { damping: 10, stiffness: 260, mass: 0.5 } });
  return (
    <div style={{ ...card, top: 730, width: 930, padding: "30px 40px 34px", transform: `translate(-50%, -50%) rotate(-1.5deg) scale(${k})`, backgroundImage: "linear-gradient(rgba(120,170,255,0.09) 2px, transparent 2px), linear-gradient(90deg, rgba(120,170,255,0.09) 2px, transparent 2px)", backgroundSize: "44px 44px" }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, opacity: 0.75, marginBottom: 12 }}>2026 F1 POWER UNIT · SPEC SHEET</div>
      {rows.map(([label, val, col, struck], i) => {
        if (frame < at[i]) return null;
        const p = spring({ frame: frame - at[i], fps, config: { damping: 12, stiffness: 240, mass: 0.6 } });
        const st = interpolate(frame, [at[i] + 6, at[i] + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={label} style={{ display: "flex", alignItems: "baseline", gap: 24, borderTop: i ? "3px solid rgba(255,255,255,0.16)" : "none", padding: "12px 0", opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
            <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 38, width: 190, opacity: 0.7 }}>{label}</span>
            <span style={{ position: "relative", fontFamily: FONT.caption, fontWeight: 900, fontSize: 50, lineHeight: 1.05, color: col }}>
              {val}
              {struck && <Strike k={st} />}
            </span>
          </div>
        );
      })}
      {frame >= at[4] && (
        <div style={{ marginTop: 10, borderTop: "5px dashed rgba(255,255,255,0.5)", paddingTop: 14, fontFamily: FONT.title, fontSize: 68, color: "#FFE14A", textAlign: "center", transform: `scale(${foot})` }}>≈ 50% ELECTRIC POWER</div>
      )}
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
