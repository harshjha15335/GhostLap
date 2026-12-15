import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PINK } from "../theme";
import { rand } from "../world/primitives";

/** 2D inserts for the fourth reel, in the same card language as overlay/Cards.tsx and ep3/Cards3.tsx. */

const usePop = (start = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const card: React.CSSProperties = {
  position: "absolute",
  left: "50%",
  borderRadius: 36,
  border: "6px solid #fff",
  boxShadow: "0 22px 0 rgba(0,0,0,0.3), 0 30px 70px rgba(0,0,0,0.45)",
  background: "#0b0d11",
  color: "#fff",
};

/** Speed streaks over a shot (deterministic per frame). */
export const SpeedLines: React.FC<{ k?: number }> = ({ k = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 22 }).map((_, i) => {
        const y = 120 + rand(i + 3) * 1680;
        const len = 220 + rand(i + 7) * 420;
        const x = ((rand(i + 11) * 1400 - frame * (60 + rand(i) * 50)) % 1500) + 1300;
        return <div key={i} style={{ position: "absolute", left: x - len, top: y, width: len, height: 6 + rand(i + 2) * 6, borderRadius: 6, background: "#fff", opacity: 0.55 * k }} />;
      })}
    </AbsoluteFill>
  );
};

/** BRAKE / THROTTLE: the shoe heads for the brake, swerves, and floors the throttle at `press`. */
export const PedalCard: React.FC<{ swerve: number; press: number }> = ({ swerve, press }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const x = interpolate(frame, [0, swerve - 4, swerve + 6], [-60, 0, 330], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const down = interpolate(frame, [press - 3, press], [0, 1], clamp);
  const pedal = (label: string, on: boolean, col: string) => (
    <div style={{ width: 300, height: 380, borderRadius: 30, background: on ? col : "#2a2d33", border: "6px solid #fff", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 26, transform: `translateY(${on ? down * 26 : 0}px)` }}>
      <span style={{ fontFamily: FONT.title, fontSize: 62, color: "#fff" }}>{label}</span>
    </div>
  );
  return (
    <div style={{ ...card, top: 800, width: 900, padding: "40px 60px 60px", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, opacity: 0.75, marginBottom: 30 }}>PIT ENTRY · PEDALS</div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between" }}>
        {pedal("BRAKE", false, "#e0141e")}
        {pedal("THROTTLE", down > 0, "#2fbf3a")}
        <div style={{ position: "absolute", left: 120 + x, top: -110 + down * 120, fontSize: 170, transform: "rotate(-30deg)" }}>👟</div>
      </div>
    </div>
  );
};

/** Digital speedometer counting up to `to` km/h; red and shaking at the end. */
export const SpeedoCard: React.FC<{ to: number; reach: number }> = ({ to, reach }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const v = Math.round(interpolate(frame, [4, reach], [0, to], { ...clamp, easing: (t) => t * t }));
  const hot = frame >= reach;
  const shake = hot ? Math.sin(frame * 7) * 8 : 0;
  return (
    <div style={{ ...card, top: 760, width: 760, padding: "34px 40px 40px", textAlign: "center", transform: `translate(calc(-50% + ${shake}px), -50%) rotate(2deg) scale(${k})`, borderColor: hot ? PINK : "#fff" }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, opacity: 0.75 }}>SPEED</div>
      <div style={{ fontFamily: FONT.title, fontSize: 260, lineHeight: 1, color: hot ? PINK : "#fff" }}>{v}</div>
      <div style={{ fontFamily: FONT.title, fontSize: 70 }}>KM/H {hot ? "⚠️" : ""}</div>
    </div>
  );
};

/** A season of quali results, every tile stamped Q3, landing in three waves. */
export const Q3Card: React.FC<{ waves: [number, number, number] }> = ({ waves }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  return (
    <div style={{ ...card, top: 790, width: 900, padding: "34px 40px 40px", background: "#0f3d2e", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, opacity: 0.8, marginBottom: 22 }}>KIMI · QUALIFYING · ASTON MARTIN</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const at = waves[Math.floor(i / 3)] + (i % 3) * 3;
          const p = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 300, mass: 0.5 } });
          return (
            <div key={i} style={{ height: 150, borderRadius: 22, background: "#0b0d11", border: "4px solid rgba(255,255,255,0.4)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 24, opacity: 0.6 }}>RACE {i + 1}</span>
              {frame >= at && <span style={{ fontFamily: FONT.title, fontSize: 76, color: "#7CF29A", transform: `scale(${p}) rotate(-8deg)`, display: "inline-block" }}>Q3 ✓</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Driver contract: the term reads 2027–2037, a signature scribbles in, then the SIGNED stamp. */
export const ContractCard: React.FC<{ sign: number; stamp: number }> = ({ sign, stamp }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const ink = interpolate(frame, [sign, sign + 22], [1, 0], clamp);
  const slam = interpolate(frame - stamp, [0, 5, 8], [2.6, 0.92, 1], clamp);
  return (
    <div style={{ ...card, top: 800, width: 860, padding: "44px 56px 50px", background: "#f6f1e4", color: "#1b1b1b", transform: `translate(-50%, -50%) rotate(1.5deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 32, letterSpacing: 5 }}>DRIVER CONTRACT</div>
      <div style={{ fontFamily: FONT.title, fontSize: 92, lineHeight: 1.05, margin: "18px 0 6px" }}>F. ALONSO</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 48 }}>TERM: 2027 → 2037</div>
      <div style={{ fontFamily: FONT.mono, fontSize: 26, opacity: 0.6, marginTop: 6 }}>(another decade. minimum.)</div>
      <svg viewBox="0 0 600 140" style={{ width: 600, height: 140, marginTop: 20 }}>
        <path d="M10 100 C 60 20, 90 130, 140 70 S 220 20, 250 90 S 330 120, 360 50 S 450 30, 480 95 S 560 80, 590 40" fill="none" stroke="#1d3fa8" strokeWidth="7" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={ink} />
      </svg>
      <div style={{ height: 3, background: "#3a3a3a", width: 600 }} />
      {frame >= stamp && (
        <div style={{ position: "absolute", right: 40, top: 120, border: "12px solid #d6262f", color: "#d6262f", borderRadius: 18, padding: "6px 26px", fontFamily: FONT.title, fontSize: 96, transform: `rotate(-12deg) scale(${slam})` }}>SIGNED</div>
      )}
    </div>
  );
};

/** Outgoing call screen: DAD, ringing. */
export const PhoneCallCard: React.FC = () => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const ring = 1 + Math.abs(Math.sin(frame * 0.35)) * 0.08;
  return (
    <div style={{ ...card, top: 800, width: 560, height: 900, borderRadius: 70, border: "14px solid #1c1f24", background: "linear-gradient(#1b2a44, #0b0d11)", transform: `translate(-50%, -50%) rotate(-3deg) scale(${k})`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 110 }}>
      <div style={{ fontFamily: FONT.caption, fontWeight: 700, fontSize: 34, opacity: 0.7 }}>calling…</div>
      <div style={{ width: 230, height: 230, borderRadius: 115, background: "#2a3b5a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 140, margin: "40px 0 24px", transform: `scale(${ring})` }}>👨‍💼</div>
      <div style={{ fontFamily: FONT.title, fontSize: 120, lineHeight: 1 }}>DAD</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 700, fontSize: 32, opacity: 0.7, marginTop: 12 }}>mobile · favourite ⭐</div>
      <div style={{ marginTop: "auto", marginBottom: 90, width: 140, height: 140, borderRadius: 70, background: "#e0141e", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70 }}>📞</div>
    </div>
  );
};

/** The quote, two lines landing on the words; attribution makes clear nobody actually said it. */
export const QuoteCard: React.FC<{ l1: number; l2: number }> = ({ l1, l2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const line = (txt: string, at: number, col: string) => {
    if (frame < at) return null;
    const p = spring({ frame: frame - at, fps, config: { damping: 10, stiffness: 260, mass: 0.5 } });
    return <div style={{ fontFamily: FONT.title, fontSize: 112, lineHeight: 1.05, color: col, transform: `scale(${p})`, transformOrigin: "0 50%" }}>{txt}</div>;
  };
  return (
    <div style={{ ...card, top: 790, width: 900, padding: "46px 56px 44px", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ fontFamily: FONT.title, fontSize: 160, lineHeight: 0.6, color: PINK, height: 70 }}>“</div>
      {line("IT'S NOT THE CAR.", l1, "#fff")}
      {line("IT'S THE DRIVER.", l2, "#FFE14A")}
      <div style={{ fontFamily: FONT.caption, fontWeight: 700, fontSize: 34, opacity: 0.7, marginTop: 22 }}>— what Dom Toretto would say 🚗💪</div>
    </div>
  );
};
