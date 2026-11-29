import * as THREE from 'three';

/**
 * "Ironbow" infrared palette (black → indigo → magenta → red → orange → yellow → white), the
 * look of a thermal camera. One definition shared by the GLSL (scene materials), the CPU
 * (tyre colours) and the HUD (CSS gradient), so they always agree.
 */
export const IRONBOW: [number, string][] = [
  [0.0, '#05010C'],
  [0.12, '#1A0A4A'],
  [0.28, '#5B0C86'],
  [0.45, '#B4126E'],
  [0.6, '#F0401E'],
  [0.74, '#FF8A00'],
  [0.88, '#FFD72E'],
  [1.0, '#FFFBEA'],
];

const STOPS = IRONBOW.map(([x, c]) => ({ x, c: new THREE.Color(c) }));

export function ironbow(heat: number, out = new THREE.Color()): THREE.Color {
  const h = Math.min(1, Math.max(0, heat));
  for (let i = 1; i < STOPS.length; i++) {
    if (h <= STOPS[i].x) {
      const k = (h - STOPS[i - 1].x) / (STOPS[i].x - STOPS[i - 1].x);
      return out.copy(STOPS[i - 1].c).lerp(STOPS[i].c, k);
    }
  }
  return out.copy(STOPS[STOPS.length - 1].c);
}

/** CSS linear-gradient stops for the HUD scale bar */
export function ironbowCss(direction = 'to top'): string {
  return `linear-gradient(${direction}, ${IRONBOW.map(([x, c]) => `${c} ${Math.round(x * 100)}%`).join(', ')})`;
}

/** absolute temperature scale of the thermal view (°C at heat 0 and 1) */
export const T_MIN = 30;
export const T_MAX = 140;
export const heatOfTemp = (T: number) => (T - T_MIN) / (T_MAX - T_MIN);

/** palette colour as raw sRGB components (no colour-management conversion) */
const srgb = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
};

/**
 * GLSL: vec3 ironbow(float h) in sRGB. The thermal twins write it as the very last step of the
 * fragment shader (after the renderer's colour-space conversion), so it must already be sRGB.
 */
export const IRONBOW_GLSL = /* glsl */ `
vec3 ironbow(float h) {
  h = clamp(h, 0.0, 1.0);
  ${STOPS.slice(1)
    .map((s, i) => {
      const a = srgb(IRONBOW[i][1]);
      const b = srgb(IRONBOW[i + 1][1]);
      const x0 = IRONBOW[i][0].toFixed(3);
      const x1 = s.x.toFixed(3);
      return `if (h <= ${x1}) return mix(vec3(${a.r.toFixed(4)}, ${a.g.toFixed(4)}, ${a.b.toFixed(4)}), vec3(${b.r.toFixed(4)}, ${b.g.toFixed(4)}, ${b.b.toFixed(4)}), (h - ${x0}) / (${x1} - ${x0}));`;
    })
    .join('\n  ')}
  return vec3(1.0);
}`;
