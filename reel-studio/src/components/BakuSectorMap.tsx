import React from "react";

export interface BakuSectorMapProps {
  /** Current active lap (1..51) */
  currentLap: number;
  /** Highlight Safety Car laps (31..38) */
  safetyCarActive?: boolean;
  /** Show the 7 DNF wall markers */
  showDnfs?: boolean;
  /** Active sector (1..20) */
  activeSector?: number;
}

const BAKU_PATH =
  "M 70,220 L 210,220 L 235,195 L 235,140 L 195,120 L 185,75 L 130,55 L 95,85 L 65,95 L 55,155 Z";

const DNF_MARKERS = [
  { x: 210, y: 220, label: "T1" },
  { x: 235, y: 170, label: "T3" },
  { x: 195, y: 120, label: "T6" },
  { x: 165, y: 65, label: "T8" },
  { x: 115, y: 68, label: "T12" },
  { x: 65, y: 110, label: "T15" },
  { x: 62, y: 180, label: "T19" },
];

export const BakuSectorMap: React.FC<BakuSectorMapProps> = ({
  currentLap,
  safetyCarActive = false,
  showDnfs = false,
  activeSector = 1,
}) => {
  const isSc = safetyCarActive || (currentLap >= 31 && currentLap <= 38);

  return (
    <div
      style={{
        position: "absolute",
        top: 110,
        right: 48,
        width: 280,
        padding: 16,
        background: "rgba(10, 12, 18, 0.82)",
        border: `2px solid ${isSc ? "#FFD600" : "rgba(255,255,255,0.16)"}`,
        borderRadius: 12,
        fontFamily: "'Arial Narrow', 'Roboto Condensed', sans-serif",
        zIndex: 20,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <span
          style={{
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "0.08em",
          }}
        >
          BAKU · S{activeSector}/20
        </span>
        <span
          style={{
            color: isSc ? "#FFD600" : "#00F0FF",
            fontSize: 20,
            fontWeight: 900,
          }}
        >
          {isSc ? "SC L31–38" : `LAP ${currentLap}/51`}
        </span>
      </div>

      <svg viewBox="0 0 290 260" style={{ width: "100%", height: "auto" }}>
        <path
          d={BAKU_PATH}
          fill="none"
          stroke={isSc ? "#FFD600" : "#00F0FF"}
          strokeWidth={isSc ? 7 : 5}
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={0.9}
        />
        {showDnfs &&
          DNF_MARKERS.map((m, i) => (
            <g key={i} transform={`translate(${m.x}, ${m.y})`}>
              <circle r={8} fill="#FF2E93" opacity={0.9} />
              <text
                x={12}
                y={5}
                fill="#FFFFFF"
                fontSize={13}
                fontWeight={800}
              >
                ✕
              </text>
            </g>
          ))}
      </svg>
    </div>
  );
};
