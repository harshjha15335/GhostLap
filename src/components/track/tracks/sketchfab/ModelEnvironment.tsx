import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';
import { GLTFLoader, MeshoptDecoder } from 'three-stdlib';
import type { CircuitEnvironmentProps } from '../../CircuitEnvironment';
import { buildTrackModel } from '../../trackModel';
import { asphaltTexture, buildAsphalt, buildKerbs, buildLayout, buildLines } from '../../geometry';

export function modelUrl(slug: string, quality: 'high' | 'low'): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.endsWith('/') ? base : `${base}/`}models/circuits/${slug}/${slug}-${quality}.glb`;
}

const withMeshopt = (loader: THREE.Loader) => {
  (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder());
};

/**
 * The build packs a circuit's textures into one atlas (scripts/circuits/sketchfab/atlas.mjs): each
 * vertex carries its own texture's rectangle (`_atlasrect`) and the UVs still tile. Sample
 * rect.xy + fract(uv) * rect.zw with the un-wrapped UV's gradients so mip selection stays smooth
 * across tile seams.
 */
function patchAtlas(mat: THREE.MeshStandardMaterial) {
  if (mat.userData.atlasPatched) return;
  mat.userData.atlasPatched = true;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 _atlasrect;\nvarying vec4 vAtlasRect;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvAtlasRect = _atlasrect;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vAtlasRect;')
      .replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
          vec2 atlasUv = vAtlasRect.xy + fract( vMapUv ) * vAtlasRect.zw;
          vec4 sampledDiffuseColor = textureGrad( map, atlasUv, dFdx( vMapUv ) * vAtlasRect.zw, dFdy( vMapUv ) * vAtlasRect.zw );
          diffuseColor *= sampledDiffuseColor;
        #endif`,
      );
  };
  mat.customProgramCacheKey = () => 'ghostlap-atlas';
  mat.needsUpdate = true;
}

let ramp: THREE.DataTexture | null = null;
/** three-band light ramp shared by every cel-shaded material (nearest-filtered: crisp bands) */
function toonRamp() {
  if (!ramp) {
    ramp = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 195, 195, 195, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    ramp.minFilter = THREE.NearestFilter;
    ramp.magFilter = THREE.NearestFilter;
    ramp.generateMipmaps = false;
    ramp.needsUpdate = true;
  }
  return ramp;
}

/** Start downloading and decoding a circuit's model before the scene asks for it. */
export function preloadModel(slug: string, quality: 'high' | 'low') {
  useLoader.preload(GLTFLoader, modelUrl(slug, quality), withMeshopt);
}

/**
 * A real circuit's surroundings from a baked model (already fitted to the racing line),
 * with GhostLap's own asphalt, kerbs and lines drawn on top so the cars' lanes and the
 * track limits are exactly those of every other circuit. Suspends while the GLB loads.
 */
export default function ModelEnvironment({
  circuit,
  curve,
  quality = 'high',
  trackWidth = 3.2,
  minHalfWidth = 0.9,
  pitLane = null,
  pitSpan = 0.075,
  showSectors = false,
  shadows = false,
}: CircuitEnvironmentProps) {
  const lod = quality === 'low' ? 'low' : 'high';
  const gltf = useLoader(GLTFLoader, modelUrl(circuit.slug, lod), withMeshopt);

  const scene = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      // cartoon sites (OpenStreetMap-built, scripts/circuits/baku/build-baku.mjs <site>): cel shading
      const src = m.material as THREE.MeshStandardMaterial;
      if (src?.userData?.ghostlapToon) {
        m.material = new THREE.MeshToonMaterial({
          color: src.color,
          vertexColors: !!m.geometry.getAttribute('color'),
          gradientMap: toonRamp(),
          side: THREE.DoubleSide,
        });
        m.castShadow = shadows && lod === 'high';
        m.receiveShadow = shadows;
        return;
      }
      m.castShadow = shadows && lod === 'high';
      m.receiveShadow = shadows;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) std.map.anisotropy = lod === 'high' ? 4 : 1;
        // foliage / fences are alpha-tested cut-outs in the source
        if (std.transparent && std.alphaTest === 0) {
          std.alphaTest = 0.5;
          std.transparent = false;
        }
        std.side = THREE.DoubleSide;
        if (std.userData?.ghostlapAtlas) patchAtlas(std);
        // the build's backing sheet under the ground: always drawn behind the real ground
        if (std.name === 'underlay') {
          std.polygonOffset = true;
          std.polygonOffsetFactor = 4;
          std.polygonOffsetUnits = 8;
        }
      }
    });
    return root;
  }, [gltf, shadows, lod]);

  const pitOffset = pitLane?.offset;
  const pitWidth = pitLane?.width;
  const geos = useMemo(() => {
    const model = buildTrackModel(circuit, curve, {
      quality,
      trackWidth,
      minHalfWidth,
      pitLane: pitOffset != null && pitWidth != null ? { offset: pitOffset, width: pitWidth } : null,
      pitSpan,
    });
    const layout = buildLayout(model, quality);
    return {
      asphalt: buildAsphalt(model, layout),
      kerbs: buildKerbs(model, layout),
      lines: buildLines(model, layout, showSectors ? circuit.sectorSplits : null),
    };
  }, [circuit, curve, quality, trackWidth, minHalfWidth, pitOffset, pitWidth, pitSpan, showSectors]);

  const mats = useMemo(() => {
    const grain = asphaltTexture();
    if (grain) grain.repeat.set(1, 1);
    const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, ...p });
    return {
      grain,
      asphalt: std({ roughness: 0.78, metalness: 0.04, map: grain, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      kerbs: std({ roughness: 0.52, metalness: 0.02, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      lines: std({ roughness: 0.44, metalness: 0.02, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
    };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);
  useEffect(
    () => () => {
      mats.grain?.dispose();
      mats.asphalt.dispose();
      mats.kerbs.dispose();
      mats.lines.dispose();
    },
    [mats],
  );

  return (
    <group>
      <hemisphereLight args={['#e8f2ff', '#2d3826', quality === 'high' ? 0.55 : 0.4]} />
      <primitive object={scene} />
      <mesh geometry={geos.asphalt} material={mats.asphalt} receiveShadow={shadows} />
      <mesh geometry={geos.kerbs} material={mats.kerbs} receiveShadow={shadows} />
      <mesh geometry={geos.lines} material={mats.lines} receiveShadow={shadows} />
    </group>
  );
}
