import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PINK } from "../theme";

/**
 * Clean typographic inserts for Part 1 (EDIT_SPEC move 4: a card pops over the blurred shot).
 * Radio lines are obviously jokes (bible rule 3). Swears appear only as [BLEEP].
 */

const usePop = (start = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
};

const cardBase: React.CSSProperties = {
  position: "absolute",
  left: "50%",
  borderRadius: 36,
  border: "6px solid #fff",
  boxShadow: "0 22px 0 rgba(0,0,0,0.3), 0 30px 70px rgba(0,0,0,0.45)",
};

/** Team radio card: black, spiking waveform, team-colour number chip, the line. */
export const RadioCard: React.FC<{ number: number; color: string; line: React.ReactNode; start?: number; y?: number }> = ({ number, color, line, start = 0, y = 760 }) => {
  const frame = useCurrentFrame();
  const k = usePop(start);
  const bars = 34;
  return (
    <div style={{ ...cardBase, top: y, width: 860, transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})`, background: "#0b0d11", padding: "38px 44px", color: "#fff" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT.mono, fontWeight: 700, fontSize: 34, letterSpacing: 4, opacity: 0.85 }}>
        <span style={{ background: color, color: "#0b0d11", borderRadius: 12, padding: "4px 16px", fontFamily: FONT.title, fontSize: 48, letterSpacing: 1 }}>#{number}</span>
        TEAM RADIO
        <span style={{ marginLeft: "auto", width: 18, height: 18, borderRadius: 9, background: "#ff3b30", opacity: Math.floor(frame / 8) % 2 ? 1 : 0.3 }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, height: 120, margin: "26px 0" }}>
        {Array.from({ length: bars }).map((_, i) => {
          const h = 14 + Math.abs(Math.sin(frame * 0.55 + i * 1.7) * Math.cos(frame * 0.21 + i * 0.6)) * 104;
          return <div key={i} style={{ width: 16, height: h, borderRadius: 8, background: i % 5 === 0 ? PINK : "#fff" }} />;
        })}
      </div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 62, lineHeight: 1.12 }}>{line}</div>
    </div>
  );
};

/** A bleep token inside a radio line. */
export const Bleep: React.FC = () => (
  <span style={{ background: PINK, color: "#0b0d11", borderRadius: 10, padding: "0 12px", fontFamily: FONT.mono, fontWeight: 800, fontSize: "0.8em" }}>[BLEEP]</span>
);

/** Rubber stamp slamming onto paper. */
export const StampCard: React.FC<{ lines: string[]; start?: number; color?: string; y?: number; paper?: React.ReactNode; size?: number }> = ({ lines, start = 0, color = "#d6262f", y = 820, paper, size = 130 }) => {
  const frame = useCurrentFrame();
  const slam = interpolate(frame - start, [0, 5, 8], [2.6, 0.92, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = frame - start >= 5 && frame - start < 10 ? Math.sin((frame - start) * 9) * 8 : 0;
  return (
    <div style={{ ...cardBase, top: y, width: 820, height: 620, transform: `translate(calc(-50% + ${shake}px), -50%) rotate(1.5deg)`, background: "#f6f1e4", overflow: "hidden" }}>
      {paper}
      {frame >= start && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "52%",
            transform: `translate(-50%, -50%) rotate(-11deg) scale(${slam})`,
            border: `14px solid ${color}`,
            borderRadius: 26,
            padding: "18px 40px",
            color,
            fontFamily: FONT.title,
            fontSize: size,
            lineHeight: 1,
            textAlign: "center",
            opacity: 0.92,
            mixBlendMode: "multiply",
          }}
        >
          {lines.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
      )}
    </div>
  );
};

/** Ruled paper lines for the stewards' sheet. */
export const PaperLines: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ position: "absolute", inset: 0, padding: "46px 56px", fontFamily: FONT.mono, color: "#3a3a3a" }}>
    <div style={{ fontWeight: 800, fontSize: 36, letterSpacing: 6 }}>{title}</div>
    {Array.from({ length: 9 }).map((_, i) => (
      <div key={i} style={{ height: 2, background: "#c9c2b0", margin: "44px 0 0", width: `${70 + ((i * 37) % 30)}%` }} />
    ))}
  </div>
);

/** The squiggly MADRID blueprint for S23b. */
export const MadridBlueprint: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#1f4fa8" }}>
    <svg viewBox="0 0 820 620" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="820" height="620" fill="url(#grid)" />
      <path
        d="M150 470 C 120 360, 230 330, 210 250 S 330 120, 400 190 S 470 330, 540 250 S 700 160, 690 300 S 560 420, 620 470 S 420 560, 330 500 S 190 560, 150 470 Z"
        fill="none"
        stroke="#fff"
        strokeWidth="14"
        strokeLinejoin="round"
      />
      <text x="410" y="90" fill="#fff" fontSize="64" textAnchor="middle" style={{ fontFamily: FONT.title, letterSpacing: 6 }}>
        MADRID
      </text>
    </svg>
  </div>
);

/** Whiteboard: "PLAN A: NO" / "PLAN B: ALSO NO", red marker. */
export const Whiteboard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const frame = useCurrentFrame();
  const k = usePop(start);
  const reveal = (from: number) => interpolate(frame - start, [from, from + 10], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line = (txt: string, from: number) => (
    <div style={{ position: "relative", fontFamily: FONT.title, fontSize: 120, color: "#d21f2b", lineHeight: 1.15, clipPath: `inset(0 ${100 - reveal(from)}% 0 0)` }}>{txt}</div>
  );
  return (
    <div style={{ ...cardBase, top: 820, width: 900, transform: `translate(-50%, -50%) rotate(-3deg) scale(${k})`, background: "#fbfbf8", border: "14px solid #9aa0a8", padding: "50px 60px 70px" }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: "#555", marginBottom: 18 }}>STRATEGY · RACE</div>
      {line("PLAN A: NO", 4)}
      {line("PLAN B: ALSO NO", 16)}
    </div>
  );
};

export interface TowerRow {
  pos: string;
  code: string;
  color: string;
  gap: string;
  highlight?: boolean;
}

/** Timing tower (JetBrains Mono numbers, team-colour chips). */
export const TimingTowerCard: React.FC<{ rows: TowerRow[]; title?: string; start?: number; y?: number; flipAt?: number }> = ({ rows, title = "TIMING", start = 0, y = 800, flipAt }) => {
  const frame = useCurrentFrame();
  const k = usePop(start);
  return (
    <div style={{ ...cardBase, top: y, width: 720, transform: `translate(-50%, -50%) rotate(2deg) scale(${k})`, background: "rgba(11,13,17,0.94)", padding: "26px 0 18px", color: "#fff" }}>
      <div style={{ fontFamily: FONT.title, fontSize: 58, padding: "0 36px 14px", letterSpacing: 2 }}>{title}</div>
      {rows.map((r, i) => {
        const flip = flipAt != null ? interpolate(frame - flipAt - i * 2, [0, 6], [90, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
        return (
          <div
            key={r.code + i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              padding: "12px 36px",
              background: r.highlight ? "rgba(255,46,147,0.28)" : i % 2 ? "rgba(255,255,255,0.04)" : "transparent",
              transform: `rotateX(${flip}deg)`,
              fontFamily: FONT.mono,
              fontWeight: 700,
              fontSize: 50,
            }}
          >
            <span style={{ width: 70, textAlign: "right", opacity: 0.8 }}>{r.pos}</span>
            <span style={{ width: 14, height: 52, borderRadius: 4, background: r.color }} />
            <span style={{ width: 160 }}>{r.code}</span>
            <span style={{ marginLeft: "auto", opacity: 0.9 }}>{r.gap}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Russell's good-luck streak (sarcastic): a meter stuck at zero. */
export const LuckCard: React.FC<{ number: number; color: string; start?: number }> = ({ number, color, start = 0 }) => {
  const frame = useCurrentFrame();
  const k = usePop(start);
  const fill = interpolate(frame - start, [4, 18, 30], [0, 34, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ ...cardBase, top: 800, width: 860, transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})`, background: "#0b0d11", padding: "40px 46px", color: "#fff" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT.mono, fontWeight: 700, fontSize: 34, letterSpacing: 4, opacity: 0.9 }}>
        <span style={{ background: color, color: "#0b0d11", borderRadius: 12, padding: "4px 16px", fontFamily: FONT.title, fontSize: 48, letterSpacing: 1 }}>#{number}</span>
        GOOD-LUCK STREAK
      </div>
      <div style={{ marginTop: 34, height: 64, borderRadius: 32, background: "#22252b", border: "4px solid #fff", overflow: "hidden" }}>
        <div style={{ width: `${fill}%`, height: "100%", background: PINK }} />
      </div>
      <div style={{ marginTop: 26, display: "flex", justifyContent: "space-between", fontFamily: FONT.caption, fontWeight: 900, fontSize: 56 }}>
        <span>STILL GOING 📉</span>
        <span style={{ color: PINK }}>0%</span>
      </div>
    </div>
  );
};
