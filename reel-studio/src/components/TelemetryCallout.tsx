import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface TelemetryCalloutProps {
  /** Primary bold condensed headline, e.g. "VER · P2 · +0.196s" */
  title: string;
  /** Optional secondary line, e.g. "GHOST: P1 · −16.33s" */
  subtitle?: string;
  /** Frame offset when this callout enters */
  startFrame?: number;
  /** Accent color for the animated bottom underline bar */
  accentColor?: string;
}

export const TelemetryCallout: React.FC<TelemetryCalloutProps> = ({
  title,
  subtitle,
  startFrame = 0,
  accentColor = "#FF2E93",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - startFrame);

  const slideIn = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.7 },
  });

  const underlineProgress = interpolate(localFrame, [0, 12], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = interpolate(localFrame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 110,
        left: 56,
        right: 300, // keep clear of the sector map (top right)
        opacity,
        transform: `translateX(${(1 - slideIn) * -36}px)`,
        fontFamily: "'Arial Narrow', 'Roboto Condensed', 'Impact', sans-serif",
        textTransform: "uppercase",
        pointerEvents: "none",
        zIndex: 20,
      }}
    >
      <div
        style={{
          background: "rgba(10, 12, 18, 0.82)",
          backdropFilter: "blur(8px)",
          padding: "16px 26px 14px 22px",
          borderLeft: `6px solid ${accentColor}`,
          boxShadow: "0 12px 32px rgba(0,0,0,0.55)",
        }}
      >
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 54,
            fontWeight: 900,
            letterSpacing: "0.04em",
            lineHeight: 1.05,
            textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              color: "#00F0FF",
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: "0.08em",
              marginTop: 6,
            }}
          >
            {subtitle}
          </div>
        )}
        <div
          style={{
            marginTop: 10,
            height: 5,
            width: `${underlineProgress}%`,
            background: accentColor,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
      </div>
    </div>
  );
};
