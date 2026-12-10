import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PINK } from "../theme";
import { card, clamp, usePop } from "../ep5/Cards5";

/** 2D inserts for the seventh reel (THE FIGHT). Real quotes carry their source on the card. */

const TEAL = "#00D7B6";
const RED = "#d6262f";
const label: React.CSSProperties = { fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, opacity: 0.75 };

/** Fight poster: the two names, VS, three rounds. */
export const PosterCard: React.FC<{ rounds: number }> = ({ rounds }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const p = spring({ frame: frame - rounds, fps, config: { damping: 9, stiffness: 300, mass: 0.5 } });
  return (
    <div style={{ ...card, top: 760, width: 900, padding: "30px 40px 36px", textAlign: "center", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={label}>TONIGHT · MAIN EVENT 🥊</div>
      <div style={{ fontFamily: FONT.title, fontSize: 112, lineHeight: 1.02, color: TEAL, marginTop: 10 }}>RUSSELL</div>
      <div style={{ fontFamily: FONT.title, fontSize: 90, lineHeight: 1, color: PINK }}>VS</div>
      <div style={{ fontFamily: FONT.title, fontSize: 112, lineHeight: 1.02, color: "#6fa2ff" }}>VERSTAPPEN</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 46, marginTop: 14, opacity: 0.85 }}>years of beef 🥩</div>
      {frame >= rounds && (
        <div style={{ display: "inline-block", marginTop: 18, background: "#FFE14A", color: "#111", borderRadius: 22, padding: "8px 34px", fontFamily: FONT.title, fontSize: 86, transform: `scale(${p}) rotate(3deg)` }}>3 ROUNDS</div>
      )}
    </div>
  );
};

/** ROUND n: bell, big number. */
export const RoundCard: React.FC<{ text: string; tilt?: number; bg?: string }> = ({ text, tilt = -3, bg = PINK }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const ring = Math.sin(frame * 1.4) * Math.max(0, 14 - frame) * 1.2;
  return (
    <div style={{ ...card, top: 800, width: 820, padding: "36px 40px 50px", textAlign: "center", background: bg, transform: `translate(-50%, -50%) rotate(${tilt}deg) scale(${k})` }}>
      <div style={{ fontSize: 200, lineHeight: 1.1, transform: `rotate(${ring}deg)` }}>🔔</div>
      <div style={{ fontFamily: FONT.title, fontSize: 170, lineHeight: 1, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

/**
 * A real quote, revealed word by word between `from` and `to` (frames), with an optional phrase that turns
 * yellow at `hlAt`. `prev` is an earlier line already on screen (shown in full, dimmed).
 */
export const QuoteCard7: React.FC<{
  quote: string;
  from: number;
  to: number;
  who: string;
  src: string;
  hl?: string;
  hlAt?: number;
  prev?: string;
  head?: string;
  color: string;
  size?: number;
  pop?: boolean;
}> = ({ quote, from, to, who, src, hl, hlAt = 0, prev, head, color, size = 70, pop = true }) => {
  const frame = useCurrentFrame();
  const kk = usePop(0);
  const k = pop ? kk : 1;
  const words = quote.split(" ");
  const n = Math.round(interpolate(frame, [from, to], [0, words.length], clamp));
  const shown = words.slice(0, n).join(" ");
  const render = (text: string) => {
    if (!hl || frame < hlAt) return text;
    const i = text.indexOf(hl);
    if (i < 0) return text;
    return (
      <>
        {text.slice(0, i)}
        <span style={{ color: "#111", background: "#FFE14A", borderRadius: 10, padding: "0 8px" }}>{hl}</span>
        {text.slice(i + hl.length)}
      </>
    );
  };
  return (
    <div style={{ ...card, top: 770, width: 940, padding: "30px 48px 30px", borderColor: color, transform: `translate(-50%, -50%) rotate(-1.5deg) scale(${k})` }}>
      {head && <div style={{ ...label, color, opacity: 1, marginBottom: 6 }}>{head}</div>}
      <div style={{ fontFamily: FONT.title, fontSize: 110, lineHeight: 0.55, color, height: 44 }}>“</div>
      {prev && <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: size * 0.78, lineHeight: 1.15, opacity: 0.5, marginBottom: 8 }}>{prev}</div>}
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: size, lineHeight: 1.18, minHeight: size * 1.18 }}>
        {render(shown)}
        <span style={{ opacity: 0 }}>{words.slice(n).join(" ")}</span>
      </div>
      <div style={{ borderTop: "3px solid rgba(255,255,255,0.18)", marginTop: 16, paddingTop: 10 }}>
        <div style={{ fontFamily: FONT.title, fontSize: 44, color }}>— {who}</div>
        <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 24, opacity: 0.7, letterSpacing: 1 }}>{src} · REAL QUOTE</div>
      </div>
    </div>
  );
};

/** George's list: five rows, each landing on its word. */
export const ListCard: React.FC<{ at: number[] }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const rows: [string, string][] = [
    ["BRAZIL", "OCON"],
    ["2021", "LEWIS"],
    ["MEXICO", "LANDO"],
    ["BUDAPEST", "LEWIS"],
    ["+ SLAMMING", "HIS WHOLE TEAM"],
  ];
  return (
    <div style={{ ...card, top: 800, width: 900, padding: "24px 50px 26px", background: "#fbf6e6", color: "#1b1b1b", border: "10px solid #c9b98a", transform: `translate(-50%, -50%) rotate(2deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.title, fontSize: 78, color: "#1b1b1b" }}>GEORGE'S LIST 📜</div>
      {rows.map(([a, b], i) => {
        if (frame < at[i]) return <div key={a} style={{ height: 78 }} />;
        const p = spring({ frame: frame - at[i], fps, config: { damping: 9, stiffness: 300, mass: 0.5 } });
        return (
          <div key={a} style={{ display: "flex", alignItems: "center", gap: 22, height: 78, borderTop: "3px solid rgba(0,0,0,0.12)", transform: `scale(${p})`, transformOrigin: "0 50%" }}>
            <span style={{ fontFamily: FONT.title, fontSize: 66, color: RED, whiteSpace: "nowrap" }}>{a}</span>
            <span style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 52, whiteSpace: "nowrap" }}>{b}</span>
          </div>
        );
      })}
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 26, opacity: 0.65, marginTop: 10 }}>AS GEORGE SAID IT · ABU DHABI, DEC 2024</div>
    </div>
  );
};

/** Self-belief meter: 100% falling to 0%. */
export const MeterCard: React.FC<{ drop: number; zero: number }> = ({ drop, zero }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const v = interpolate(frame, [drop, zero], [100, 0], { ...clamp, easing: (t) => t * t });
  const done = frame >= zero;
  const col = v > 50 ? "#7CF29A" : v > 15 ? "#FFE14A" : "#ff5a5f";
  return (
    <div style={{ ...card, top: 800, width: 860, padding: "38px 50px 48px", textAlign: "center", borderColor: done ? "#ff5a5f" : "#fff", transform: `translate(-50%, -50%) rotate(2deg) scale(${k})` }}>
      <div style={label}>GEORGE · SELF-BELIEF</div>
      <div style={{ fontFamily: FONT.title, fontSize: 220, lineHeight: 1.05, color: col }}>{Math.round(v)}%</div>
      <div style={{ height: 70, borderRadius: 35, background: "rgba(255,255,255,0.12)", border: "5px solid #fff", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${v}%`, background: col }} />
      </div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 50, marginTop: 20, opacity: done ? 1 : 0 }}>📉 bottomed out</div>
    </div>
  );
};
