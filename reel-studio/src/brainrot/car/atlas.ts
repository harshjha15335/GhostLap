// Atlas layout + atlasUV ported read-only from src/components/three/liveries.ts (GhostLap app).
export type AtlasRegionId =
  | 'bodySideR'
  | 'bodySideL'
  | 'noseTop'
  | 'frontWing'
  | 'frontEndplateR'
  | 'frontEndplateL'
  | 'sidepodR'
  | 'sidepodL'
  | 'sidepodTopR'
  | 'sidepodTopL'
  | 'rearWing'
  | 'rearEndplateR'
  | 'rearEndplateL'
  | 'halo'
  | 'underside';

type Axis = 'x' | 'y' | 'z';
export interface AtlasRegion {
  /** [x, y, w, h] in normalised canvas coordinates: origin TOP-LEFT, x right, y down (0..1) */
  rect: [number, number, number, number];
  /** car-space axis mapped across the rect: value `from` at the left edge → `to` at the right edge */
  u: { axis: Axis; from: number; to: number };
  /** car-space axis mapped down the rect: value `from` at the top edge → `to` at the bottom edge */
  v: { axis: Axis; from: number; to: number };
  /** what is painted there by default */
  role: 'body' | 'accent' | 'secondary' | 'carbon';
  description: string;
}

/**
 * UV atlas used by every F1Car body surface. Designed for a 1024×512 texture (2:1; 512×256
 * also works). Rect aspect ratios roughly match the world size of each surface, so logos
 * drawn undistorted into a rect appear undistorted on the car. Side regions are oriented so
 * text reads correctly when seen from that side; top regions read with the nose to the left
 * (noseTop) or seen from behind the car (wings). Textures must use three's default
 * `flipY = true` (TextureLoader / CanvasTexture) and `colorSpace = SRGBColorSpace`.
 */
const px = (x: number, y: number, w: number, h: number): [number, number, number, number] => [x / 1024, y / 512, w / 1024, h / 512];
export const LIVERY_ATLAS: { width: number; height: number; regions: Record<AtlasRegionId, AtlasRegion> } = {
  width: 1024,
  height: 512,
  regions: {
    bodySideR: { rect: px(0, 0, 508, 112), u: { axis: 'z', from: 2.9, to: -2.1 }, v: { axis: 'y', from: 1.08, to: 0.05 }, role: 'body', description: 'Right flank of nose, monocoque, airbox & engine cover (seen from the right: nose at left)' },
    bodySideL: { rect: px(516, 0, 508, 112), u: { axis: 'z', from: -2.1, to: 2.9 }, v: { axis: 'y', from: 1.08, to: 0.05 }, role: 'body', description: 'Left flank of nose, monocoque, airbox & engine cover (seen from the left: nose at right)' },
    noseTop: { rect: px(0, 116, 512, 72), u: { axis: 'z', from: 2.9, to: -2.1 }, v: { axis: 'x', from: 0.34, to: -0.34 }, role: 'body', description: 'Top of nose, cockpit surround, airbox & engine cover (nose at left, car left side at top)' },
    frontWing: { rect: px(512, 116, 384, 116), u: { axis: 'x', from: 0.96, to: -0.96 }, v: { axis: 'z', from: 2.94, to: 2.34 }, role: 'accent', description: 'Front wing upper surfaces (mainplane + flaps), seen from above/behind' },
    halo: { rect: px(904, 116, 48, 48), u: { axis: 'x', from: 0.3, to: -0.3 }, v: { axis: 'z', from: 0.95, to: -0.2 }, role: 'accent', description: 'Halo (sampled at the rect centre: flat colour)' },
    underside: { rect: px(960, 116, 48, 48), u: { axis: 'x', from: 1, to: -1 }, v: { axis: 'z', from: 3, to: -3 }, role: 'carbon', description: 'Downward-facing body surfaces (flat colour)' },
    sidepodR: { rect: px(0, 236, 256, 64), u: { axis: 'z', from: 0.66, to: -1.6 }, v: { axis: 'y', from: 0.62, to: 0.08 }, role: 'body', description: 'Right sidepod flank (seen from the right: front at left)' },
    sidepodL: { rect: px(260, 236, 256, 64), u: { axis: 'z', from: -1.6, to: 0.66 }, v: { axis: 'y', from: 0.62, to: 0.08 }, role: 'body', description: 'Left sidepod flank (seen from the left: front at right)' },
    sidepodTopR: { rect: px(0, 304, 256, 72), u: { axis: 'z', from: 0.66, to: -1.6 }, v: { axis: 'x', from: 0.12, to: 0.76 }, role: 'body', description: 'Right sidepod top / waterslide (front at left, outboard edge at bottom)' },
    sidepodTopL: { rect: px(260, 304, 256, 72), u: { axis: 'z', from: 0.66, to: -1.6 }, v: { axis: 'x', from: -0.76, to: -0.12 }, role: 'body', description: 'Left sidepod top / waterslide (front at left, outboard edge at top)' },
    rearWing: { rect: px(520, 236, 256, 124), u: { axis: 'x', from: 0.53, to: -0.53 }, v: { axis: 'z', from: -1.98, to: -2.5 }, role: 'accent', description: 'Rear wing mainplane + flap upper surfaces (as seen from behind the car)' },
    rearEndplateR: { rect: px(780, 236, 116, 148), u: { axis: 'z', from: -1.94, to: -2.52 }, v: { axis: 'y', from: 1.22, to: 0.56 }, role: 'body', description: 'Right rear-wing endplate (seen from the right)' },
    rearEndplateL: { rect: px(900, 236, 116, 148), u: { axis: 'z', from: -2.52, to: -1.94 }, v: { axis: 'y', from: 1.22, to: 0.56 }, role: 'body', description: 'Left rear-wing endplate (seen from the left)' },
    frontEndplateR: { rect: px(0, 380, 128, 92), u: { axis: 'z', from: 2.95, to: 2.33 }, v: { axis: 'y', from: 0.46, to: 0.02 }, role: 'secondary', description: 'Right front-wing endplate (seen from the right)' },
    frontEndplateL: { rect: px(132, 380, 128, 92), u: { axis: 'z', from: 2.33, to: 2.95 }, v: { axis: 'y', from: 0.46, to: 0.02 }, role: 'secondary', description: 'Left front-wing endplate (seen from the left)' },
  },
};

export function atlasUV(id: AtlasRegionId, x: number, y: number, z: number, out: [number, number]) {
  const r = LIVERY_ATLAS.regions[id];
  const val = (a: Axis) => (a === 'x' ? x : a === 'y' ? y : z);
  const t = (m: AtlasRegion['u']) => Math.min(1, Math.max(0, (val(m.axis) - m.from) / (m.to - m.from)));
  const fill = id === 'halo' || id === 'underside';
  const tu = fill ? 0.5 : t(r.u);
  const tv = fill ? 0.5 : t(r.v);
  out[0] = r.rect[0] + r.rect[2] * tu;
  out[1] = 1 - (r.rect[1] + r.rect[3] * tv);
  return out;
}
