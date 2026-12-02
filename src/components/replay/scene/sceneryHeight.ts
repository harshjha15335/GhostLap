import * as THREE from 'three';

/**
 * A coarse top-down height map of the static scenery around a circuit (buildings, stands,
 * walls, trees): for each cell, the highest scenery point above it. The camera director
 * samples it along its sight line to the focus car, so the follow cameras can rise over (or
 * move in front of) a building instead of showing a wall that hides the car.
 *
 * Built once per scenery load from the triangles themselves (each triangle raises every cell
 * its footprint covers), so it is conservative: never lower than the real scenery.
 */
export interface HeightMap {
  minX: number;
  minZ: number;
  cell: number;
  nx: number;
  nz: number;
  h: Float32Array;
}

const NONE = -1e9;
const MAX_CELLS_PER_TRI = 900;

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _box = new THREE.Box3();

/** true for meshes that should never block the view (sky, particles, overlays, see-through) */
function ignorable(o: THREE.Mesh): boolean {
  const mats = Array.isArray(o.material) ? o.material : [o.material];
  for (const m of mats) {
    if (!m) return true;
    if (m.side === THREE.BackSide) return true; // sky dome
    if (!m.depthWrite || (m.transparent && m.opacity < 0.9) || !m.visible) return true;
  }
  const g = o.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  // the sky dome and other horizon-sized shells
  if (!o.frustumCulled && (g.boundingSphere?.radius ?? 0) > 400) return true;
  return false;
}

/** the static scenery meshes in `root`, skipping anything under the given dynamic roots */
export function collectScenery(root: THREE.Object3D, dynamic: Set<THREE.Object3D>): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  const walk = (o: THREE.Object3D) => {
    if (!o.visible || dynamic.has(o)) return;
    if ((o as THREE.Mesh).isMesh && !ignorable(o as THREE.Mesh)) out.push(o as THREE.Mesh);
    for (const c of o.children) walk(c);
  };
  walk(root);
  return out;
}

export function buildHeightMap(meshes: THREE.Mesh[], bounds: THREE.Box3, cell = 2.5): HeightMap {
  const minX = bounds.min.x, minZ = bounds.min.z;
  const nx = Math.max(1, Math.ceil((bounds.max.x - minX) / cell));
  const nz = Math.max(1, Math.ceil((bounds.max.z - minZ) / cell));
  const h = new Float32Array(nx * nz).fill(NONE);

  const raise = (ax: number, az: number, bx: number, bz: number, top: number) => {
    let i0 = Math.floor((Math.min(ax, bx) - minX) / cell), i1 = Math.floor((Math.max(ax, bx) - minX) / cell);
    let j0 = Math.floor((Math.min(az, bz) - minZ) / cell), j1 = Math.floor((Math.max(az, bz) - minZ) / cell);
    if (i1 < 0 || j1 < 0 || i0 >= nx || j0 >= nz) return;
    i0 = Math.max(0, i0); j0 = Math.max(0, j0); i1 = Math.min(nx - 1, i1); j1 = Math.min(nz - 1, j1);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > MAX_CELLS_PER_TRI) return; // huge ground / backing sheets
    for (let j = j0; j <= j1; j++) {
      const row = j * nx;
      for (let i = i0; i <= i1; i++) if (h[row + i] < top) h[row + i] = top;
    }
  };

  for (const mesh of meshes) {
    mesh.updateWorldMatrix(true, false);
    const g = mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const inst = (mesh as THREE.InstancedMesh).isInstancedMesh ? (mesh as THREE.InstancedMesh) : null;
    if (inst) {
      // instanced props (trees, blocks): one footprint box per instance
      for (let k = 0; k < inst.count; k++) {
        inst.getMatrixAt(k, _m);
        _m.premultiply(mesh.matrixWorld);
        _box.copy(g.boundingBox!).applyMatrix4(_m);
        if (_box.isEmpty()) continue;
        raise(_box.min.x, _box.min.z, _box.max.x, _box.max.z, _box.max.y);
      }
      continue;
    }
    _box.copy(g.boundingBox!).applyMatrix4(mesh.matrixWorld);
    if (!_box.intersectsBox(bounds)) continue;
    const pos = g.getAttribute('position');
    if (!pos) continue;
    const idx = g.getIndex();
    const triCount = idx ? idx.count / 3 : pos.count / 3;
    const mw = mesh.matrixWorld;
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      _a.fromBufferAttribute(pos, i0).applyMatrix4(mw);
      _b.fromBufferAttribute(pos, i1).applyMatrix4(mw);
      _c.fromBufferAttribute(pos, i2).applyMatrix4(mw);
      const top = Math.max(_a.y, _b.y, _c.y);
      raise(Math.min(_a.x, _b.x, _c.x), Math.min(_a.z, _b.z, _c.z), Math.max(_a.x, _b.x, _c.x), Math.max(_a.z, _b.z, _c.z), top);
    }
  }
  return { minX, minZ, cell, nx, nz, h };
}

/** highest scenery point above (x, z), or -Infinity-ish when there is none */
export function heightAt(m: HeightMap, x: number, z: number): number {
  const i = Math.floor((x - m.minX) / m.cell), j = Math.floor((z - m.minZ) / m.cell);
  if (i < 0 || j < 0 || i >= m.nx || j >= m.nz) return NONE;
  return m.h[j * m.nx + i];
}

/**
 * How far the camera must rise so the sight line from `target` to `cam` clears the scenery,
 * and the fraction of the way to the first blocking point (1 when nothing blocks).
 */
export function sightClearance(m: HeightMap, target: THREE.Vector3, cam: THREE.Vector3, margin = 1.2) {
  let lift = 0;
  let firstBlock = 1;
  const steps = 28;
  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    if (t < 0.12) continue; // right next to the car (kerbs, barriers it is driving past)
    const x = target.x + (cam.x - target.x) * t;
    const z = target.z + (cam.z - target.z) * t;
    const top = heightAt(m, x, z) + margin;
    const rayY = target.y + (cam.y - target.y) * t;
    if (top > rayY) {
      if (firstBlock === 1) firstBlock = t;
      // camera height that makes the line pass over `top` at this t
      const need = target.y + (top - target.y) / t - cam.y;
      if (need > lift) lift = need;
    }
  }
  return { lift, firstBlock };
}
