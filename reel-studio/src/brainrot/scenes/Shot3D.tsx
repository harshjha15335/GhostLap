import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { CameraRig } from "../world/primitives";
import { Grade } from "../overlay/Overlays";
import { useFontsReady } from "../theme";

/** Local shot clock: frame within the shot, duration, progress 0..1, seconds. */
export function useShot() {
  const f = useCurrentFrame();
  const { durationInFrames: d, fps } = useVideoConfig();
  return { f, d, k: Math.min(1, f / Math.max(1, d - 1)), s: f / fps };
}

type V3 = [number, number, number];

/**
 * A 3D shot with the EDIT_SPEC camera grammar built in: the camera moves from `from` to `to`
 * over the shot (push-in), with a dutch roll. `blur` turns it into the backdrop for a card insert.
 */
export const Shot3D: React.FC<{
  from: { pos: V3; target: V3; fov?: number };
  to?: { pos: V3; target: V3; fov?: number };
  roll?: number;
  blur?: boolean;
  ease?: (t: number) => number;
  children: React.ReactNode;
}> = ({
  from,
  to,
  roll = 0,
  blur = false,
  ease = (t) => 1 - Math.pow(1 - t, 2),
  children,
}) => {
  const { k } = useShot();
  const fontsReady = useFontsReady();
  const e = ease(k);
  const b = to ?? from;
  const lerp3 = (a: V3, c: V3): V3 => [
    a[0] + (c[0] - a[0]) * e,
    a[1] + (c[1] - a[1]) * e,
    a[2] + (c[2] - a[2]) * e,
  ];
  const fov = interpolate(e, [0, 1], [from.fov ?? 45, b.fov ?? from.fov ?? 45]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill
        style={
          blur
            ? {
                filter: "blur(16px) brightness(0.62) saturate(1.1)",
                transform: "scale(1.08)",
              }
            : undefined
        }
      >
        {fontsReady && (
          <ThreeCanvas
            width={1080}
            height={1920}
            shadows
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              outputColorSpace: THREE.SRGBColorSpace,
            }}
          >
            <CameraRig
              pos={lerp3(from.pos, b.pos)}
              target={lerp3(from.target, b.target)}
              fov={fov}
              roll={roll}
            />
            {children}
          </ThreeCanvas>
        )}
      </AbsoluteFill>
      {!blur && <Grade />}
    </AbsoluteFill>
  );
};
