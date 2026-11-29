import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { F1CarModel } from "../components/F1CarModel";
import { TelemetryCallout } from "../components/TelemetryCallout";
import { BakuSectorMap } from "../components/BakuSectorMap";
import { CaptionOverlay } from "../components/CaptionOverlay";

// Flip to true once reel-studio/public/audio/voiceover.wav is added
const HAS_VOICEOVER = false;

const MERCEDES_COLOR = "#00D2BE";
const REDBULL_COLOR = "#1E41FF";
const HAAS_COLOR = "#E6002B";

/**
 * The canvas only reads its `camera` prop when it mounts, so the per-beat camera moves need to
 * be applied explicitly on every frame (Remotion renders each frame through React).
 */
const CameraRig: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(position[0], position[1], position[2]);
  camera.lookAt(0, 0, -0.5);
  camera.updateMatrixWorld();
  return null;
};

export const BakuMainScene: React.FC = () => {
  const { fps, width, height } = useVideoConfig();
  // The beat sheet below is written in 60 fps frame units (6720 = 1:52). The composition can
  // render at any rate (30 fps on CI): convert the real frame to that timebase once here.
  const BEAT_FPS = 60;
  const frame = useCurrentFrame() * (BEAT_FPS / fps);
  const toFrames = (f60: number) => Math.round((f60 * fps) / BEAT_FPS);

  // Timeline beat helpers (60fps units, 6720 = 1:52)
  const isOpeningPov = frame < 480;
  const isTitleAndField = frame >= 480 && frame < 2160;
  const isSafetyCarAndPit = frame >= 2160 && frame < 3090;
  const isFreezeCut = frame >= 3090 && frame < 3120;
  const isWhatIfSim = frame >= 3120 && frame < 5280; // 0:52–1:28 (both ghost scenarios)
  const isStatsAndExplode = frame >= 5280 && frame < 6480; // 1:28–1:48
  const isOutroLoop = frame >= 6480; // 1:48 loop line

  // Lap progression (1..51)
  const currentLap = Math.min(
    51,
    Math.max(1, Math.floor(interpolate(frame, [0, 6720], [1, 51])))
  );

  // Exploded car spring (1:40–1:44 = frames 6000–6240, "exploded part by part")
  const explodeIn = spring({
    frame: Math.max(0, frame - 6000),
    fps: BEAT_FPS,
    config: { damping: 14, stiffness: 120 },
  });
  const explodeOut = spring({
    frame: Math.max(0, frame - 6180),
    fps: BEAT_FPS,
    config: { damping: 14, stiffness: 160 },
  });
  const explodeProgress =
    frame >= 6000 && frame <= 6240
      ? Math.max(0, explodeIn - explodeOut)
      : 0;

  // Ghost overtake progress (0:04–0:08 = frames 240–480)
  const ghostPassZ = interpolate(frame, [240, 480], [2.5, -5.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Camera rig per beat
  let camPos: [number, number, number] = [0, 2.2, 6.5];
  if (isOpeningPov || isOutroLoop) {
    camPos = [0, 1.55, 5.2];
  } else if (isTitleAndField) {
    camPos = [0, 14, 0.1];
  } else if (isSafetyCarAndPit) {
    const whip = Math.sin((frame - 2160) * 0.08) * 6;
    camPos = [whip, 4.5, 7.5];
  } else if (isWhatIfSim) {
    camPos = [3.8, 2.6, 5.8];
  } else if (isStatsAndExplode) {
    const orbitAngle = (frame - 6000) * 0.025;
    camPos = [Math.sin(orbitAngle) * 6.5, 2.8, Math.cos(orbitAngle) * 6.5];
  }

  // Telemetry callout state
  let calloutTitle = "VER · P2 · +0.196s";
  let calloutSub: string | undefined = frame >= 240 ? "GHOST: P1 · −16.33s · GHOSTLAP SIMULATION" : undefined;
  let calloutStart = 0;

  if (isTitleAndField) {
    calloutTitle = frame < 960 ? "REWRITE THE RACE" : "RUS P1 · VER P2 · HAD P3";
    calloutSub = frame < 960 ? "BAKU · 51 LAPS" : "22 CARS · REAL TIMING DATA";
    calloutStart = 480;
  } else if (isSafetyCarAndPit) {
    calloutTitle = frame < 2640 ? "SC LAPS 31–38" : "PIT 31 · PIT 36";
    calloutSub = frame < 2640 ? "7 DNFS · FIELD BUNCHED" : "13 LAPS TO GO AFTER THE RESTART";
    calloutStart = 2160;
  } else if (isWhatIfSim) {
    const isBearman = frame >= 4560; // 1:16, when the voiceover turns to Bearman
    calloutTitle = isBearman ? "P9 → P3 · −28.73s" : "P2 → P1 · −16.33s";
    calloutSub = isBearman ? "BEA · ONE-STOP GAMBLE · GHOSTLAP SIMULATION" : "VER · STOP 2 REMOVED · GHOSTLAP SIMULATION";
    calloutStart = isBearman ? 4560 : 3120;
  } else if (isStatsAndExplode) {
    calloutTitle = frame < 6000 ? "DRIVERS · 2026" : "GHOSTLAP · LINK IN BIO";
    calloutSub = frame < 6000 ? "FULL SEASON STATS" : "EXPLODED 3D INSPECTION";
    calloutStart = 5280;
  } else if (isOutroLoop) {
    calloutTitle = "VER · P2 · +0.196s";
    calloutSub = "UNOFFICIAL FAN PROJECT · NOT AFFILIATED WITH F1";
    calloutStart = 6480;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090E" }}>
      {HAS_VOICEOVER && <Audio src={staticFile("audio/voiceover.wav")} />}

      {/* 3D Scene */}
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: camPos, fov: 48 }}
      >
        <CameraRig position={camPos} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[10, 18, 10]} intensity={1.8} />
        <pointLight position={[-6, 4, -4]} color="#00F0FF" intensity={2.2} />
        <pointLight position={[6, 4, 4]} color="#FF2E93" intensity={1.8} />

        {/* Track surface grid */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <planeGeometry args={[80, 120]} />
          <meshStandardMaterial color="#11141C" roughness={0.85} />
        </mesh>

        {/* Lead Car: #63 Russell (Mercedes) */}
        {!isStatsAndExplode && (
          <F1CarModel
            liveryColor={MERCEDES_COLOR}
            position={[0.8, 0, -3.2]}
            scale={0.95}
          />
        )}

        {/* Chasing Car: #3 Verstappen (Red Bull) */}
        <F1CarModel
          liveryColor={REDBULL_COLOR}
          explodeProgress={explodeProgress}
          position={[isStatsAndExplode ? 0 : -0.6, 0, isStatsAndExplode ? 0 : 1.2]}
          scale={0.95}
        />

        {/* X-Ray Ghost Red Bull overtaking at 0:04 & What-If sim */}
        {(frame >= 240 && frame < 480) || isWhatIfSim ? (
          <F1CarModel
            ghostMode
            position={[
              -0.6,
              0,
              isWhatIfSim ? -4.2 : ghostPassZ,
            ]}
            scale={0.95}
          />
        ) : null}

        {/* #87 Bearman (Haas) during One-Stop Gamble */}
        {isWhatIfSim && frame >= 4560 && (
          <F1CarModel
            liveryColor={HAAS_COLOR}
            ghostMode
            position={[1.8, 0, -1.8]}
            scale={0.95}
          />
        )}
      </ThreeCanvas>

      {/* 0.5s Freeze / Glitch Cut (0:51.5–0:52.0) */}
      {isFreezeCut && (
        <AbsoluteFill
          style={{
            backgroundColor: "rgba(255, 46, 147, 0.22)",
            backdropFilter: "contrast(1.6) saturate(1.8)",
            zIndex: 40,
          }}
        />
      )}

      {/* wilfratf1-style Top-Left Telemetry Callout */}
      <TelemetryCallout
        title={calloutTitle}
        subtitle={calloutSub}
        startFrame={toFrames(calloutStart)}
      />

      {/* Baku Sector Map */}
      <BakuSectorMap
        currentLap={currentLap}
        safetyCarActive={isSafetyCarAndPit}
        showDnfs={isTitleAndField || isSafetyCarAndPit}
        activeSector={((Math.floor(frame / 45) % 20) + 1)}
      />

      {/* Middle Reels-Safe Captions */}
      <CaptionOverlay />
    </AbsoluteFill>
  );
};
