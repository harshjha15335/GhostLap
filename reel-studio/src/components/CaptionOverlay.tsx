import React, { useEffect, useState } from "react";
import {
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { parseSrt, createTikTokStyleCaptions, TikTokPage } from "@remotion/captions";

const HIGHLIGHT_KEYWORDS = new Set([
  "verstappen",
  "russell",
  "hadjar",
  "bearman",
  "baku",
  "p1",
  "p2",
  "p3",
  "ghost",
  "safety",
  "car",
  "ghostlap",
  "sixteen",
  "one",
  "nine",
  "six",
  "thirty-six",
  "thirty-one",
  "twenty-eight",
  "fifty-one",
  "seven",
]);

export const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [pages, setPages] = useState<TikTokPage[] | null>(null);
  const [handle] = useState(() => delayRender("Loading SRT captions"));

  useEffect(() => {
    fetch(staticFile("captions/ghostlap-baku-reel.srt"))
      .then((res) => res.text())
      .then((text) => {
        const { captions } = parseSrt({ input: text });
        const { pages: tikTokPages } = createTikTokStyleCaptions({
          captions,
          combineTokensWithinMilliseconds: 1800,
        });
        setPages(tikTokPages);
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
  const activePage = pages.find(
    (p) =>
      currentTimeMs >= p.startMs &&
      currentTimeMs < p.startMs + p.durationMs
  );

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
        {activePage.tokens.map((token, i) => {
          const clean = token.text.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
          const isHighlight = HIGHLIGHT_KEYWORDS.has(clean);
          return (
            <span
              key={`${token.fromMs}-${i}`}
              style={{
                color: isHighlight ? "#FF2E93" : "#FFFFFF",
              }}
            >
              {token.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
