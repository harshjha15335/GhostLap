import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PINK } from "../theme";

/** 2D inserts for reels 5–6, in the same card language as overlay/Cards.tsx and ep4/Cards4.tsx. */

export const usePop = (start = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
};
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const card: React.CSSProperties = {
  position: "absolute",
  left: "50%",
  borderRadius: 36,
  border: "6px solid #fff",
  boxShadow: "0 22px 0 rgba(0,0,0,0.3), 0 30px 70px rgba(0,0,0,0.45)",
  background: "#0b0d11",
  color: "#fff",
};
const label: React.CSSProperties = { fontFamily: FONT.mono, fontWeight: 800, fontSize: 30, letterSpacing: 4, opacity: 0.75 };

/** Job board: five listings, each stamped HIRED in turn. */
export const JobBoardCard: React.FC<{ every?: number; first?: number }> = ({ every = 9, first = 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  const jobs = ["🛵 DELIVERY RIDER", "🚗 DRIVING INSTRUCTOR", "💻 IT SUPPORT", "⚖️ LAWYER", "🔑 CAR PARK VALET"];
  return (
    <div style={{ ...card, top: 790, width: 880, padding: "36px 48px 40px", background: "#f6f1e4", color: "#1b1b1b", transform: `translate(-50%, -50%) rotate(-2deg) scale(${k})` }}>
      <div style={{ ...label, opacity: 0.6 }}>JOB CENTRE · OFF-SEASON</div>
      {jobs.map((j, i) => {
        const at = first + i * every;
        const p = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 300, mass: 0.5 } });
        return (
          <div key={j} style={{ position: "relative", display: "flex", alignItems: "center", height: 104, borderBottom: "3px dashed rgba(0,0,0,0.2)" }}>
            <span style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 50 }}>{j}</span>
            {frame >= at && (
              <span style={{ position: "absolute", right: 0, border: "7px solid #1f9d55", color: "#1f9d55", borderRadius: 12, padding: "0 14px", fontFamily: FONT.title, fontSize: 52, transform: `rotate(-10deg) scale(${p})` }}>HIRED</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Delivery timer: counts to 07:00, then (at `flip`) the pizza lands upside down. */
export const PizzaCard: React.FC<{ reach?: number; flip?: number; cont?: boolean }> = ({ reach = 26, flip, cont }) => {
  const frame = useCurrentFrame();
  const pop = usePop(0);
  const k = cont ? 1 : pop;
  const secs = cont ? 420 : Math.round(interpolate(frame, [2, reach], [0, 420], clamp));
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  const turned = flip != null ? interpolate(frame, [flip, flip + 8], [0, 180], clamp) : 0;
  return (
    <div style={{ ...card, top: 780, width: 760, padding: "34px 40px 46px", textAlign: "center", transform: `translate(-50%, -50%) rotate(2deg) scale(${k})` }}>
      <div style={label}>DELIVERY TIME</div>
      <div style={{ fontFamily: FONT.title, fontSize: 200, lineHeight: 1.05, color: cont || frame >= reach ? "#7CF29A" : "#fff" }}>
        {mm}:{ss}
      </div>
      <div style={{ fontSize: 210, lineHeight: 1, display: "inline-block", transform: `rotate(${turned}deg)` }}>🍕</div>
      {flip != null && frame >= flip + 6 && <div style={{ fontFamily: FONT.title, fontSize: 64, color: PINK, marginTop: 10 }}>CHEESE SIDE DOWN</div>}
    </div>
  );
};

/** Driving test result sheet: FAIL, reason added later. */
export const ExamCard: React.FC<{ reason?: number }> = ({ reason }) => {
  const frame = useCurrentFrame();
  const k = usePop(0);
  const slam = interpolate(frame - 8, [0, 5, 8], [2.6, 0.92, 1], clamp);
  return (
    <div style={{ ...card, top: 790, width: 840, padding: "40px 54px 48px", background: "#f6f1e4", color: "#1b1b1b", transform: `translate(-50%, -50%) rotate(-1.5deg) scale(${k})` }}>
      <div style={{ ...label, opacity: 0.6 }}>DRIVING TEST · RESULT</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 44, marginTop: 14 }}>Instructor: F. Alonso</div>
      <div style={{ fontFamily: FONT.caption, fontWeight: 700, fontSize: 38, opacity: 0.7 }}>Kerbs hit: all of them</div>
      {frame >= 8 && <div style={{ fontFamily: FONT.title, fontSize: 170, lineHeight: 1.1, color: "#d6262f", transform: `rotate(-6deg) scale(${slam})`, display: "inline-block" }}>FAIL ❌</div>}
      {reason != null && frame >= reason && (
        <div style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 46, background: "#FFE14A", padding: "8px 18px", borderRadius: 12, display: "inline-block", marginTop: 8 }}>Reason: the car 🤷</div>
      )}
    </div>
  );
};

/** IT ticket: progress bar to 99%, then (at `crash`) a blue crash screen. */
export const LaptopCard: React.FC<{ reach?: number; crash?: number; cont?: boolean }> = ({ reach = 40, crash, cont }) => {
  const frame = useCurrentFrame();
  const pop = usePop(0);
  const k = cont ? 1 : pop;
  const pct = cont ? 99 : Math.round(interpolate(frame, [3, reach], [0, 99], { ...clamp, easing: (t) => 1 - (1 - t) * (1 - t) }));
  const dead = crash != null && frame >= crash;
  const shake = dead && frame - crash < 8 ? Math.sin(frame * 9) * 10 : 0;
  return (
    <div style={{ ...card, top: 790, width: 900, minHeight: 600, padding: 0, overflow: "hidden", border: "16px solid #2a2d33", background: dead ? "#1f5fd6" : "#0f1218", transform: `translate(calc(-50% + ${shake}px), -50%) rotate(-2deg) scale(${k})` }}>
      {!dead ? (
        <div style={{ padding: "50px 56px 40px" }}>
          <div style={label}>IT HELPDESK · TICKET #16</div>
          <div style={{ fontFamily: FONT.title, fontSize: 84, margin: "24px 0 30px", whiteSpace: "nowrap" }}>RUNNING PERFECTLY ✓</div>
          <div style={{ height: 64, borderRadius: 32, background: "#2a2d33", overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: "#ED1131" }} />
          </div>
          <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 56, marginTop: 18 }}>{pct}%</div>
        </div>
      ) : (
        <div style={{ padding: "70px 60px", color: "#fff" }}>
          <div style={{ fontFamily: FONT.caption, fontSize: 170, lineHeight: 1 }}>:(</div>
          <div style={{ fontFamily: FONT.title, fontSize: 92, marginTop: 30 }}>IT CRASHED.</div>
          <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 36, opacity: 0.85, marginTop: 10 }}>at 99% · again · every time</div>
        </div>
      )}
    </div>
  );
};

/** Case files: every case, the same argument, stamped one after another. */
export const CourtCard: React.FC<{ every?: number }> = ({ every = 7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0);
  return (
    <div style={{ ...card, top: 790, width: 880, padding: "36px 50px 44px", background: "#f6f1e4", color: "#1b1b1b", transform: `translate(-50%, -50%) rotate(1.5deg) scale(${k})` }}>
      <div style={{ ...label, opacity: 0.6 }}>G. RUSSELL · COUNSEL</div>
      {[1, 2, 3, 4].map((n, i) => {
        const at = 4 + i * every;
        const p = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 300, mass: 0.5 } });
        return (
          <div key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 106, borderBottom: "3px dashed rgba(0,0,0,0.2)" }}>
            <span style={{ fontFamily: FONT.caption, fontWeight: 900, fontSize: 44 }}>CASE #{n}</span>
            {frame >= at && <span style={{ fontFamily: FONT.title, fontSize: 56, color: "#d6262f", transform: `scale(${p}) rotate(-4deg)`, display: "inline-block" }}>GIVE IT BACK</span>}
          </div>
        );
      })}
    </div>
  );
};
