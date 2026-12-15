import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile } from "remotion";
import { useShot } from "./Shot3D";
import { FONT } from "../theme";

/**
 * Part 2 shot: the REAL website recording (public/brainrot/demo/Dxx.mp4, desktop 1440×900 page
 * captured at 2160×1350) shown in a clean browser frame over a blurred copy of itself, showing the
 * whole page (no crop; revision 3). Nothing in the recording is edited.
 */

export interface Focus {
  /** focus rect in page CSS px (1440×900 page) */
  x: number;
  y: number;
  w: number;
}

const PAGE_W = 1440;
const PAGE_H = 900;
const CHROME_H = 64; // browser top bar, in page px
const FRAME_W = 1040; // browser window width on the 1080 canvas at zoom 1

export const DemoShot: React.FC<{ id: string; route: string; focus?: Focus; trimStart?: number; rate?: number }> = ({ id, route, focus, trimStart = 0, rate = 1 }) => {
  const { k } = useShot();
  const src = staticFile(`brainrot/demo/${id}.mp4`);
  // whole window always visible (owner: "the whole screen isn't fitting"): fit 1040 px wide, then only a gentle 3 % push
  // about the page centre. `focus` is kept in the props for reference but no longer crops the page.
  void focus;
  const base = FRAME_W / PAGE_W;
  const e = Easing.inOut(Easing.cubic)(interpolate(k, [0.05, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const scale = base * (1 + 0.03 * e);
  const fx = PAGE_W / 2;
  const fy = (PAGE_H - CHROME_H) / 2;
  const url = `ghostlap.embarko.app/#${route}`;
  return (
    <AbsoluteFill style={{ background: "#0b0d11", overflow: "hidden" }}>
      {/* blurred backdrop: the same footage, cover-scaled */}
      <AbsoluteFill style={{ filter: "blur(28px) brightness(0.55) saturate(1.2)", transform: "scale(1.15)" }}>
        <OffthreadVideo src={src} startFrom={trimStart} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* browser window, scaled about the centre of interest, centred at y≈850 (below the title sticker), captions sit below it */}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 850,
          width: PAGE_W,
          height: PAGE_H + CHROME_H,
          transform: `translate(${-fx * scale}px, ${-(fy + CHROME_H) * scale}px) scale(${scale})`,
          transformOrigin: "0 0",
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 30px 90px rgba(0,0,0,0.6)",
          border: "3px solid rgba(255,255,255,0.85)",
          background: "#fff",
        }}
      >
        <div style={{ height: CHROME_H, background: "#ece7dc", display: "flex", alignItems: "center", gap: 14, padding: "0 22px", borderBottom: "2px solid #d5cfc2" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
          ))}
          <div style={{ marginLeft: 26, flex: 1, height: 38, borderRadius: 19, background: "#fff", display: "flex", alignItems: "center", padding: "0 20px", fontFamily: FONT.mono, fontSize: 22, color: "#333" }}>
            🔒 {url}
          </div>
        </div>
        <OffthreadVideo src={src} startFrom={trimStart} playbackRate={rate} muted style={{ width: PAGE_W, height: PAGE_H, display: "block" }} />
      </div>
    </AbsoluteFill>
  );
};
