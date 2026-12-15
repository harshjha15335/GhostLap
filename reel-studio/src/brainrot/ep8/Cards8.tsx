import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../theme";
import { card, clamp, usePop } from "../ep5/Cards5";

/**
 * 2D inserts for the eighth reel (WHO REPLACES VASSEUR?). Only the news card is real (Ferrari's statement,
 * 14 Dec 2026); everything after it is made up and the cards say so where it could be mistaken for real.
 */

const FER = "#ED1131";
const label: React.CSSProperties = { fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, opacity: 0.75 };
const usePopAt = (at: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 300, mass: 0.5 } });
};

/** The real news: Vasseur resigns. */
export const NewsCard: React.FC<{ stamp: number }> = ({ stamp }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const p = usePopAt(stamp);
  return (
    <div style={{ ...card, top: 780, width: 920, padding: "30px 46px 34px", borderColor: FER, transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ display: "inline-block", background: FER, borderRadius: 14, padding: "4px 22px", fontFamily: FONT.title, fontSize: 56 }}>🚨 BREAKING</div>
      <div style={{ fontFamily: FONT.title, fontSize: 120, lineHeight: 1.02, marginTop: 16 }}>FRED VASSEUR</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 56, lineHeight: 1.15, marginTop: 6 }}>resigns as Ferrari team principal</div>
      {frame >= stamp && (
        <div style={{ display: "inline-block", marginTop: 18, border: `7px solid #FFE14A`, color: "#FFE14A", borderRadius: 14, padding: "2px 20px", fontFamily: FONT.title, fontSize: 60, transform: `rotate(-4deg) scale(${p})` }}>
          EFFECTIVE IMMEDIATELY
        </div>
      )}
      <div style={{ borderTop: "3px solid rgba(255,255,255,0.18)", marginTop: 20, paddingTop: 10, fontFamily: FONT.mono, fontWeight: 800, fontSize: 26, opacity: 0.75, letterSpacing: 1 }}>
        FERRARI STATEMENT · 14 DEC 2026 · REAL NEWS
      </div>
    </div>
  );
};

/** Candidate n: the name in team colour and one true line about them. */
export const CandidateCard: React.FC<{ n: number; first: string; last: string; sub: string; color: string }> = ({ n, first, last, sub, color }) => {
  const k = usePop(0);
  return (
    <div style={{ ...card, top: 790, width: 900, padding: "30px 46px 38px", textAlign: "center", borderColor: color, transform: `translate(-50%, -50%) rotate(${n % 2 ? -3 : 3}deg) scale(${k})` }}>
      <div style={label}>CANDIDATE #{n} · FERRARI TEAM PRINCIPAL?</div>
      <div style={{ fontFamily: FONT.title, fontSize: 84, lineHeight: 1.05, marginTop: 12, opacity: 0.9 }}>{first}</div>
      <div style={{ fontFamily: FONT.title, fontSize: 150, lineHeight: 1, color, whiteSpace: "nowrap" }}>{last}</div>
      <div style={{ display: "inline-block", marginTop: 18, background: "rgba(255,255,255,0.1)", borderRadius: 18, padding: "6px 26px", fontFamily: FONT.mono, fontWeight: 800, fontSize: 40, letterSpacing: 2 }}>{sub}</div>
    </div>
  );
};

/** Driver contract: blank, then (from `at`) the fields fill in: driver, length, age at the end. */
export const ContractCard8: React.FC<{ at: [number, number, number]; sign?: number; cont?: boolean }> = ({ at, sign = 1e9, cont }) => {
  const frame = useCurrentFrame();
  const pop = usePop(0);
  const k = cont ? 1 : pop;
  const rows: [string, string][] = [
    ["DRIVER", "FERNANDO ALONSO"],
    ["LENGTH", "10 YEARS"],
    ["AGE AT THE END", "55 👴"],
  ];
  const ink = interpolate(frame, [sign, sign + 18], [0, 100], clamp);
  return (
    <div style={{ ...card, top: 770, width: 900, padding: "26px 50px 30px", background: "#fbf6e6", color: "#1b1b1b", border: "10px solid #c9b98a", transform: `translate(-50%, -50%) rotate(2deg) scale(${k})` }}>
      <div style={{ ...label, color: FER, opacity: 1 }}>FERRARI · DRIVER CONTRACT</div>
      {rows.map(([a, b], i) => {
        const on = frame >= at[i];
        const p = spring({ frame: frame - at[i], fps: 30, config: { damping: 9, stiffness: 300, mass: 0.5 } });
        return (
          <div key={a} style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: 124, borderBottom: "3px dashed rgba(0,0,0,0.25)" }}>
            <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 28, opacity: 0.6 }}>{a}</span>
            <span style={{ fontFamily: FONT.title, fontSize: 70, lineHeight: 1.0, marginTop: 6, color: on ? "#1b1b1b" : "transparent", transform: `scale(${on ? p : 0})`, transformOrigin: "0 50%", display: "inline-block", whiteSpace: "nowrap" }}>
              {b}
            </span>
          </div>
        );
      })}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 20, marginTop: 18 }}>
        <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 28, opacity: 0.6 }}>SIGNED</span>
        <span style={{ flex: 1, borderBottom: "4px solid #1b1b1b", fontFamily: "cursive", fontStyle: "italic", fontWeight: 700, fontSize: 64, color: "#1d3fb0", lineHeight: 1.1, clipPath: `inset(0 ${100 - ink}% 0 0)` }}>
          Fernando A. ✍️
        </span>
      </div>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 24, opacity: 0.55, marginTop: 12 }}>TEAM PRINCIPAL: FERNANDO ALONSO 🤝</div>
    </div>
  );
};

/** Charles's job list: two ticks, then the old radio line struck out. */
export const ControlCard: React.FC<{ at: [number, number, number]; strike: number }> = ({ at, strike }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const s = interpolate(frame, [strike, strike + 8], [0, 100], clamp);
  const rows: [string, string][] = [
    ["🔧", "CAR DEVELOPMENT"],
    ["🧠", "STRATEGY"],
    ["📻", "“WE ARE CHECKING”"],
  ];
  return (
    <div style={{ ...card, top: 790, width: 900, padding: "30px 46px 36px", borderColor: FER, transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={label}>CHARLES IS IN CHARGE OF</div>
      {rows.map(([e, t], i) => {
        if (frame < at[i]) return <div key={t} style={{ height: 112 }} />;
        const p = spring({ frame: frame - at[i], fps: 30, config: { damping: 9, stiffness: 300, mass: 0.5 } });
        const last = i === 2;
        return (
          <div key={t} style={{ position: "relative", display: "flex", alignItems: "center", gap: 20, height: 112, borderTop: "3px solid rgba(255,255,255,0.15)", transform: `scale(${p})`, transformOrigin: "0 50%" }}>
            <span style={{ fontSize: 64 }}>{e}</span>
            <span style={{ position: "relative", fontFamily: FONT.title, fontSize: 70, whiteSpace: "nowrap", opacity: last ? 0.8 : 1 }}>
              {t}
              {last && <span style={{ position: "absolute", left: -6, top: "50%", height: 14, width: `${s * 1.04}%`, background: "#ff5a5f", borderRadius: 7, transform: "rotate(-3deg)" }} />}
            </span>
            <span style={{ marginLeft: "auto", fontSize: 64 }}>{last ? (frame >= strike + 8 ? "❌" : "") : "✅"}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Win counter: 1 → 5 trophies, landing every `every` frames from `first`. */
export const WinsCard: React.FC<{ first: number; every: number }> = ({ first, every }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const n = Math.max(0, Math.min(5, Math.floor((frame - first) / every) + 1));
  return (
    <div style={{ ...card, top: 700, width: 860, padding: "22px 36px 26px", textAlign: "center", borderColor: FER, transform: `translate(-50%, -50%) rotate(2deg) scale(${k})` }}>
      <div style={label}>FERRARI · RUSSELL ERA</div>
      <div style={{ fontSize: 104, lineHeight: 1.15, letterSpacing: 6, minHeight: 120 }}>{"🏆".repeat(n)}</div>
      <div style={{ fontFamily: FONT.title, fontSize: 92, lineHeight: 1, color: "#FFE14A" }}>{n} WIN{n === 1 ? "" : "S"} IN A ROW</div>
    </div>
  );
};

/** Boarding pass to the wrong country (Austria instead of Australia). */
export const BoardingCard: React.FC<{ show: number; stamp: number }> = ({ show, stamp }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const p = usePopAt(stamp);
  const q = usePopAt(show);
  return (
    <div style={{ ...card, top: 790, width: 920, padding: 0, overflow: "visible", background: "#f7f7f2", color: "#1b1b1b", border: "6px solid #fff", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ background: FER, color: "#fff", borderRadius: "28px 28px 0 0", padding: "16px 40px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: FONT.title, fontSize: 56 }}>✈️ BOARDING PASS</span>
        <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 28 }}>TEAM CHARTER</span>
      </div>
      <div style={{ padding: "22px 40px 30px" }}>
        <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 28, opacity: 0.6 }}>RACE THIS WEEKEND</div>
        <div style={{ fontFamily: FONT.title, fontSize: 84, lineHeight: 1.05 }}>AUSTRALIA 🦘</div>
        <div style={{ height: 3, background: "rgba(0,0,0,0.15)", margin: "16px 0" }} />
        <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 28, opacity: 0.6 }}>FLIGHT TO</div>
        <div style={{ fontFamily: FONT.title, fontSize: 110, lineHeight: 1.05, color: FER, transform: `scale(${frame >= show ? q : 0})`, transformOrigin: "0 50%" }}>AUSTRIA 🏔️</div>
      </div>
      {frame >= stamp && (
        <div style={{ position: "absolute", right: 30, bottom: 40, border: "8px solid #d21f2b", color: "#d21f2b", borderRadius: 14, padding: "2px 18px", fontFamily: FONT.title, fontSize: 62, background: "rgba(247,247,242,0.85)", transform: `rotate(-12deg) scale(${p})` }}>
          WRONG COUNTRY
        </div>
      )}
    </div>
  );
};

/** Results under Max: DNF DNF, race after race. */
export const DNFCard: React.FC<{ first: number; every: number; stamp: number }> = ({ first, every, stamp }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const p = usePopAt(stamp);
  const rows = [1, 2, 3, 4, 5];
  return (
    <div style={{ ...card, top: 790, width: 880, padding: "26px 44px 30px", borderColor: FER, transform: `translate(-50%, -50%) rotate(2deg) scale(${k})` }}>
      <div style={label}>FERRARI RESULTS · MAX ERA</div>
      {rows.map((r, i) => {
        const on = frame >= first + i * every;
        return (
          <div key={r} style={{ display: "flex", alignItems: "center", height: 84, borderTop: "3px solid rgba(255,255,255,0.14)", opacity: on ? 1 : 0 }}>
            <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 38, width: 230 }}>RACE {r}</span>
            <span style={{ fontFamily: FONT.title, fontSize: 64, color: "#ff5a5f", marginRight: 34 }}>DNF</span>
            <span style={{ fontFamily: FONT.title, fontSize: 64, color: "#ff5a5f" }}>DNF</span>
            <span style={{ marginLeft: "auto", fontSize: 52 }}>💥</span>
          </div>
        );
      })}
      {frame >= stamp && (
        <div style={{ position: "absolute", left: "50%", top: "56%", transform: `translate(-50%, -50%) rotate(-10deg) scale(${p})`, background: "#FFE14A", color: "#111", borderRadius: 22, padding: "6px 30px", fontFamily: FONT.title, fontSize: 104, whiteSpace: "nowrap", boxShadow: "0 12px 0 rgba(0,0,0,0.3)" }}>
          DOUBLE DNF
        </div>
      )}
    </div>
  );
};

/** Two radio lines: the pit wall, then Max. Made up, and labelled so. */
export const RadioDuo: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const type = (text: string, [s, e]: [number, number]) => {
    const words = text.split(" ");
    const n = Math.round(interpolate(frame, [s, e], [0, words.length], clamp));
    return (
      <>
        {words.slice(0, n).join(" ")}
        <span style={{ opacity: 0 }}> {words.slice(n).join(" ")}</span>
      </>
    );
  };
  const bubble = (who: string, color: string, text: string, span: [number, number], tilt: number) => (
    <div style={{ background: "rgba(255,255,255,0.07)", borderLeft: `14px solid ${color}`, borderRadius: 22, padding: "16px 26px 20px", marginTop: 18, transform: `rotate(${tilt}deg)`, opacity: frame >= span[0] - 2 ? 1 : 0 }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, color, letterSpacing: 2 }}>📻 {who}</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 62, lineHeight: 1.15 }}>{type(text, span)}</div>
    </div>
  );
  return (
    <div style={{ ...card, top: 790, width: 940, padding: "26px 40px 30px", transform: `translate(-50%, -50%) rotate(-1.5deg) scale(${k})` }}>
      <div style={label}>TEAM RADIO · MADE UP</div>
      {bubble("FERRARI PIT WALL", FER, "Max, both cars are out!", a, -1)}
      {bubble("MAX · LE MANS, 3 AM", "#6fa2ff", "Copy. Call me after my stint.", b, 1)}
    </div>
  );
};

/** Strategy whiteboard: plans A–F struck out one by one, then the real fix scrawled in. */
export const StrategyBoard: React.FC<{ first: number; every: number; write: number }> = ({ first, every, write }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const w = interpolate(frame, [write, write + 12], [0, 100], clamp);
  const plans = ["A", "B", "C", "D", "E", "F"];
  return (
    <div style={{ ...card, top: 790, width: 900, padding: "30px 46px 40px", background: "#fbfbf8", color: "#1b1b1b", border: "14px solid #9aa0a8", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ ...label, color: "#555", opacity: 1 }}>FERRARI · RACE STRATEGY</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", rowGap: 6, marginTop: 10 }}>
        {plans.map((p, i) => {
          const s = interpolate(frame, [first + i * every, first + i * every + 4], [0, 100], clamp);
          return (
            <div key={p} style={{ position: "relative", fontFamily: FONT.title, fontSize: 92, color: "#2a5bd7", lineHeight: 1.15 }}>
              PLAN {p}
              <div style={{ position: "absolute", left: -4, top: "50%", height: 14, width: `${s * 0.95}%`, background: "#d21f2b", borderRadius: 7, transform: `rotate(${i % 2 ? 4 : -5}deg)` }} />
            </div>
          );
        })}
      </div>
      <div style={{ fontFamily: FONT.title, fontSize: 112, color: "#d21f2b", lineHeight: 1.1, marginTop: 14, transform: "rotate(-3deg)", clipPath: `inset(0 ${100 - w}% 0 0)`, whiteSpace: "nowrap" }}>FIX THE STRATEGY ✍️</div>
    </div>
  );
};

