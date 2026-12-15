import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PINK } from "../theme";
import { card, clamp, usePop } from "../ep5/Cards5";

/** 2D inserts for the sixth reel (TEAM PRINCIPAL FOR A DAY). */

const label: React.CSSProperties = { fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, opacity: 0.75 };

/** Your team-principal profile: three rows landing on the words. */
export const BossCard: React.FC<{ at: [number, number, number] }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const rows: [string, string, string][] = [
    ["EXPERIENCE", "0 YEARS", "#ff5a5f"],
    ["BUDGET", "$0", "#ff5a5f"],
    ["CONTROL", "100% 😈", "#7CF29A"],
  ];
  return (
    <div style={{ ...card, top: 790, width: 860, padding: "38px 50px 44px", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={label}>NEW TEAM PRINCIPAL</div>
      <div style={{ fontFamily: FONT.title, fontSize: 110, lineHeight: 1.05, color: PINK, margin: "6px 0 14px" }}>YOU</div>
      {rows.map(([a, b, c], i) => {
        if (frame < at[i]) return <div key={a} style={{ height: 96 }} />;
        const p = spring({ frame: frame - at[i], fps, config: { damping: 9, stiffness: 300, mass: 0.5 } });
        return (
          <div key={a} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 96, borderTop: "3px solid rgba(255,255,255,0.15)" }}>
            <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 40 }}>{a}</span>
            <span style={{ fontFamily: FONT.title, fontSize: 70, color: c, transform: `scale(${p})`, display: "inline-block" }}>{b}</span>
          </div>
        );
      })}
    </div>
  );
};

/** STEP n: big number and the step's name. */
export const StepCard: React.FC<{ n: number; text: string; emoji: string }> = ({ n, text, emoji }) => {
  const k = usePop(0);
  return (
    <div style={{ ...card, top: 800, width: 820, padding: "40px 50px 50px", textAlign: "center", background: PINK, transform: `translate(-50%, -50%) rotate(${n % 2 ? -3 : 3}deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.title, fontSize: 90, color: "#0b0d11" }}>STEP {n}</div>
      <div style={{ fontSize: 190, lineHeight: 1.1 }}>{emoji}</div>
      <div style={{ fontFamily: FONT.title, fontSize: 120, lineHeight: 1 }}>{text}</div>
    </div>
  );
};

/** Pit-stop clock counting up to 47.0 s, red when it stops. */
export const StopwatchCard: React.FC<{ reach: number }> = ({ reach }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const t = interpolate(frame, [0, reach], [0, 47], clamp);
  const done = frame >= reach;
  return (
    <div style={{ ...card, top: 780, width: 800, padding: "34px 40px 44px", textAlign: "center", borderColor: done ? PINK : "#fff", transform: `translate(-50%, -50%) rotate(2deg) scale(${k})` }}>
      <div style={label}>PIT STOP · STATIONARY</div>
      <div style={{ fontFamily: FONT.title, fontSize: 250, lineHeight: 1.05, color: done ? PINK : "#fff" }}>{t.toFixed(1)}s</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 44, opacity: 0.8 }}>{done ? "fastest of the weekend (ours) 🏆" : "⏱️"}</div>
    </div>
  );
};

/** Whiteboard: 2 STOP struck out, 1 STOP scrawled in. */
export const BoardCard: React.FC<{ strike: number; write: number }> = ({ strike, write }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const s = interpolate(frame, [strike, strike + 6], [0, 100], clamp);
  const w = interpolate(frame, [write, write + 10], [0, 100], clamp);
  return (
    <div style={{ ...card, top: 800, width: 880, padding: "40px 56px 56px", background: "#fbfbf8", color: "#1b1b1b", border: "14px solid #9aa0a8", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ ...label, color: "#555", opacity: 1 }}>RACE STRATEGY</div>
      <div style={{ position: "relative", fontFamily: FONT.title, fontSize: 150, color: "#2a5bd7", lineHeight: 1.15 }}>
        2 STOP
        <div style={{ position: "absolute", left: 0, top: "52%", height: 18, width: `${s * 0.92}%`, background: "#d21f2b", borderRadius: 9, transform: "rotate(-4deg)" }} />
      </div>
      <div style={{ fontFamily: FONT.title, fontSize: 170, color: "#d21f2b", lineHeight: 1.1, transform: "rotate(-5deg)", clipPath: `inset(0 ${100 - w}% 0 0)` }}>1 STOP ✍️</div>
    </div>
  );
};
