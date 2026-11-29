import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { STREET, type CircuitEnvironmentProps } from '../../CircuitEnvironment';
import { buildTrackModel, seedFrom } from '../../trackModel';
import {
  buildAsphalt,
  buildBarriers,
  buildingGeometry,
  buildKerbs,
  buildLayout,
  buildLines,
  buildStructures,
  buildTerrain,
  buildVerges,
  scatterProps,
} from '../../geometry';

/**
 * Cartoon-style circuit scenery: the same procedural layout as the generic environment
 * (terrain following the track's relief, run-off, kerbs, barriers, pit building, grandstands,
 * scattered trees), drawn as a bright toy diorama — saturated flat colours, cel shading,
 * chunky round low-poly trees. Original art; no third-party models.
 */

/** Saturated, lighter vertex colours; the cel shading supplies the contrast. */
function toonify(geo: THREE.BufferGeometry, sat = 1.55, light = 1.12): THREE.BufferGeometry {
  const col = geo.getAttribute('color') as THREE.BufferAttribute | undefined;
  if (!col) return geo;
  const c = new THREE.Color();
  const hsl = { h: 0, s: 0, l: 0 };
  for (let i = 0; i < col.count; i++) {
    c.setRGB(col.getX(i), col.getY(i), col.getZ(i));
    c.getHSL(hsl);
    c.setHSL(hsl.h, Math.min(1, hsl.s * sat + 0.06), Math.min(0.82, hsl.l * light + 0.04));
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
  return geo;
}

/** Terrain: snap greens to a bright lawn palette (darker in hollows, lighter on crests). */
function lawn(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const col = geo.getAttribute('color') as THREE.BufferAttribute | undefined;
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  if (!col) return geo;
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    lo = Math.min(lo, pos.getY(i));
    hi = Math.max(hi, pos.getY(i));
  }
  const base = new THREE.Color('#5cbf3a');
  const crest = new THREE.Color('#8fdc4f');
  const c = new THREE.Color();
  const hsl = { h: 0, s: 0, l: 0 };
  for (let i = 0; i < col.count; i++) {
    c.setRGB(col.getX(i), col.getY(i), col.getZ(i));
    c.getHSL(hsl);
    // only the green family becomes lawn; paved / sandy areas keep their (brightened) colour
    if (hsl.h > 0.15 && hsl.h < 0.45) {
      const t = hi > lo ? (pos.getY(i) - lo) / (hi - lo) : 0.5;
      c.copy(base).lerp(crest, Math.min(1, t * 1.4));
    } else {
      c.setHSL(hsl.h, Math.min(1, hsl.s * 1.4 + 0.05), Math.min(0.85, hsl.l * 1.15 + 0.05));
    }
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
  return geo;
}

function painted(g: THREE.BufferGeometry, color: string): THREE.BufferGeometry {
  const n = g.getAttribute('position').count;
  const c = new THREE.Color(color);
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (g.getAttribute('uv')) g.deleteAttribute('uv');
  return g;
}

function concat(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const flat = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  const total = flat.reduce((s, p) => s + p.getAttribute('position').count, 0);
  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 3);
  let o = 0;
  for (const p of flat) {
    pos.set(p.getAttribute('position').array as Float32Array, o * 3);
    col.set(p.getAttribute('color').array as Float32Array, o * 3);
    o += p.getAttribute('position').count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeVertexNormals();
  parts.forEach((p) => p.dispose());
  flat.forEach((p) => p.dispose());
  return out;
}

/** Round, chunky low-poly tree: three faceted blobs on a short trunk (unit height, base at 0). */
function cartoonTreeCanopy(): THREE.BufferGeometry {
  return concat([
    painted(new THREE.IcosahedronGeometry(0.36, 0).translate(0, 0.62, 0), '#ffffff'),
    painted(new THREE.IcosahedronGeometry(0.27, 0).translate(0.2, 0.5, 0.08), '#f2f2f2'),
    painted(new THREE.IcosahedronGeometry(0.25, 0).translate(-0.17, 0.52, -0.1), '#f7f7f7'),
  ]);
}
function cartoonTreeTrunk(): THREE.BufferGeometry {
  return concat([painted(new THREE.CylinderGeometry(0.06, 0.09, 0.4, 6).translate(0, 0.2, 0), '#8a5a35')]);
}

const TREE_GREENS = ['#3fae3a', '#56c13d', '#2e9a45', '#7acb3c', '#46b55a'].map((c) => new THREE.Color(c));
const BUILDING_PASTELS = ['#ffd166', '#ef8a62', '#f4f1de', '#9ad1d4', '#f6bd60', '#e07a5f', '#ffffff'].map((c) => new THREE.Color(c));

/** Three-band ramp for MeshToonMaterial (nearest-filtered so the bands stay crisp). */
function toonRamp(): THREE.DataTexture {
  const d = new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

export default function CartoonEnvironment({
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
  const pitOffset = pitLane?.offset;
  const pitWidth = pitLane?.width;
  const built = useMemo(() => {
    const seed = seedFrom(circuit.slug);
    const urban = STREET.has(circuit.slug);
    const model = buildTrackModel(circuit, curve, {
      quality,
      trackWidth,
      minHalfWidth,
      pitLane: pitOffset != null && pitWidth != null ? { offset: pitOffset, width: pitWidth } : null,
      pitSpan,
    });
    const layout = buildLayout(model, quality);
    const terrain = buildTerrain(model, layout, { quality, seed, urban });
    const structures = buildStructures(model, layout, quality, seed);
    const props = scatterProps(model, layout, terrain, { quality, seed, urban });
    const geos = {
      terrain: lawn(terrain.geometry),
      verges: toonify(buildVerges(model, layout, seed), 1.7, 1.2),
      asphalt: buildAsphalt(model, layout),
      kerbs: toonify(buildKerbs(model, layout), 1.3, 1.05),
      lines: buildLines(model, layout, showSectors ? circuit.sectorSplits : null),
      barriers: toonify(buildBarriers(model, layout, terrain)),
      structures: toonify(structures.geometry, 1.8, 1.15),
    };
    return { model, geos, props };
  }, [circuit, curve, quality, trackWidth, minHalfWidth, pitOffset, pitWidth, pitSpan, showSectors]);

  const mats = useMemo(() => {
    const ramp = toonRamp();
    const toon = (p: THREE.MeshToonMaterialParameters = {}) => new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, ...p });
    return {
      ramp,
      terrain: toon(),
      verges: toon({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
      // flat, slightly blue-grey asphalt, like a toy track
      asphalt: toon({ color: '#9aa3b5', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      kerbs: toon({ polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      lines: toon({ polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
      walls: toon({ side: THREE.DoubleSide }),
      canopy: toon(),
      trunk: toon(),
      buildings: toon(),
    };
  }, []);

  const instanced = useMemo(() => {
    const trees = built.props.trees;
    const make = (geo: THREE.BufferGeometry, mat: THREE.Material, matrices: THREE.Matrix4[], colors?: THREE.Color[]) => {
      const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, matrices.length));
      matrices.forEach((mx, i) => mesh.setMatrixAt(i, mx));
      colors?.forEach((c, i) => mesh.setColorAt(i, c));
      mesh.count = matrices.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.castShadow = shadows;
      mesh.receiveShadow = shadows;
      return mesh;
    };
    // the generic trees are tall cones; ours are round, so squash them a little
    const squash = new THREE.Matrix4().makeScale(1.25, 0.95, 1.25);
    const treeMx = trees.matrices.map((m) => m.clone().multiply(squash));
    const greens = trees.matrices.map((_, i) => TREE_GREENS[(i * 7 + 3) % TREE_GREENS.length]);
    const b = built.props.buildings;
    const pastels = b.matrices.map((_, i) => BUILDING_PASTELS[(i * 5 + 1) % BUILDING_PASTELS.length]);
    return {
      canopy: make(cartoonTreeCanopy(), mats.canopy, treeMx, greens),
      trunk: make(cartoonTreeTrunk(), mats.trunk, treeMx),
      buildings: make(buildingGeometry(), mats.buildings, b.matrices, pastels),
    };
  }, [built, mats, shadows]);

  useEffect(() => () => Object.values(built.geos).forEach((g) => g.dispose()), [built]);
  useEffect(
    () => () => {
      for (const m of Object.values(instanced)) {
        m.geometry.dispose();
        m.dispose();
      }
    },
    [instanced],
  );
  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => (m as THREE.Material | THREE.Texture).dispose());
    },
    [mats],
  );

  const { geos } = built;
  return (
    <group>
      <hemisphereLight args={['#dff3ff', '#7fbf5a', quality === 'high' ? 0.9 : 0.75]} />
      <mesh geometry={geos.terrain} material={mats.terrain} receiveShadow={shadows} />
      <mesh geometry={geos.verges} material={mats.verges} receiveShadow={shadows} />
      <mesh geometry={geos.asphalt} material={mats.asphalt} receiveShadow={shadows} />
      <mesh geometry={geos.kerbs} material={mats.kerbs} receiveShadow={shadows} />
      <mesh geometry={geos.lines} material={mats.lines} receiveShadow={shadows} />
      <mesh geometry={geos.barriers} material={mats.walls} castShadow={shadows} receiveShadow={shadows} />
      <mesh geometry={geos.structures} material={mats.walls} castShadow={shadows} receiveShadow={shadows} />
      <primitive object={instanced.canopy} />
      <primitive object={instanced.trunk} />
      <primitive object={instanced.buildings} />
    </group>
  );
}
