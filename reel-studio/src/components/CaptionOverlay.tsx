import React, { useEffect, useState } from "react";
import {
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { parseSrt } from "@remotion/captions";

/** one SRT cue: the caption file is already paged (3–5 words a line, at most 2 lines) */
type Cue = { startMs: number; endMs: number; lines: string[] };

const HIGHLIGHT_KEYWORDS = new Set([
  "verstappen", "russell", "bearman", "baku", "ghostlap", "ghost", "podium", "first",
  "0196", "1633", "faster", "pole",
]);

export const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [pages, setPages] = useState<Cue[] | null>(null);
  const [handle] = useState(() => delayRender("Loading SRT captions"));

  useEffect(() => {
    fetch(staticFile("captions/ghostlap-baku-reel.srt"))
      .then((res) => res.text())
      .then((text) => {
        // show each cue as written: merging nearby cues (TikTok-style pages) chained the
        // back-to-back cues into one page holding the whole script
        const { captions } = parseSrt({ input: text });
        setPages(captions.map((c) => ({ startMs: c.startMs, endMs: c.endMs, lines: c.text.trim().split(/\n+/) })));
        continueRender(handle);
      })
      .catch((err) => {
        console.error("Failed to load SRT:", err);
        setPages([]);
        continueRender(handle);
      });
  }, [handle]);

  if (!pages || pages.length === 0) {
    return null;
  }

  const currentTimeMs = (frame / fps) * 1000;
  const activePage = pages.find((p) => currentTimeMs >= p.startMs && currentTimeMs < p.endMs);

  if (!activePage) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: "58%",
        left: 64,
        right: 64,
        transform: "translateY(-50%)",
        display: "flex",
        justifyContent: "center",
        textAlign: "center",
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <div
        style={{
          fontFamily: "'Arial Narrow', 'Roboto Condensed', 'Impact', sans-serif",
          fontSize: 64,
          fontWeight: 900,
          lineHeight: 1.15,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          color: "#FFFFFF",
          WebkitTextStroke: "3px #000000",
          paintOrder: "stroke fill",
          textShadow: "0 6px 18px rgba(0,0,0,0.95)",
        }}
      >
        {activePage.lines.map((line, li) => (
          <div key={li}>
            {line.split(/(\s+)/).map((word, i) => {
              const clean = word.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
              return (
                <span key={i} style={{ color: HIGHLIGHT_KEYWORDS.has(clean) ? "#FF2E93" : "#FFFFFF" }}>
                  {word}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
