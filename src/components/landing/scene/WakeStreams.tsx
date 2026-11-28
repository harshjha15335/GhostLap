import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Specimen-study airflow: streamlines that run over the car in clean air (cool blue) and
 * break into the turbulent "mushroom" wake behind it (hot orange → pink): the dirty air a
 * following car drives into. Car space: forward +Z, up +Y, car roughly z −2.5 … +2.9.
 *
 * One draw call: every streamline is a camera-independent ribbon strip (two vertices per
 * sample, offset along the binormal), and a shader scrolls bright dashes backwards along
 * it. Shown while `active` (the Dirty-Air Wake hotspot is hovered or pinned).
 */

const LINES = 26;
const SAMPLES = 90;
const Z_FRONT = 3.9;
const Z_BACK = -7.4;
const WIDTH = 0.016;

/** rough top-of-car height along z for |x| < ~0.8 (nose, cockpit/halo, airbox, engine cover, rear wing) */
function bodyTop(z: number): number {
  const k = (c: number, w: number, h: number) => h * Math.exp(-(((z - c) / w) ** 2));
  return Math.max(0.32 + k(2.7, 0.4, 0.05), k(0.4, 0.55, 1.0), k(-0.3, 0.5, 1.12), k(-1.2, 0.8, 0.82), k(-2.15, 0.28, 1.18));
}

const rand = (i: number, s: number) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function buildGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const side: number[] = [];
  const along: number[] = [];
  const seed: number[] = [];
  const idx: number[] = [];
  const pts: THREE.Vector3[] = [];
  for (let l = 0; l < LINES; l++) {
    const x0 = (rand(l, 1) * 2 - 1) * 1.15;
    const y0 = 0.12 + rand(l, 2) * 1.25;
    const phase = rand(l, 3) * Math.PI * 2;
    const curl = 0.18 + rand(l, 4) * 0.4;
    pts.length = 0;
    for (let i = 0; i < SAMPLES; i++) {
      const t = i / (SAMPLES - 1);
      const z = Z_FRONT + (Z_BACK - Z_FRONT) * t;
      let x = x0;
      let y = y0;
      const overBody = Math.max(0, 1 - Math.abs(x0) / 0.85);
      if (z > -2.45) {
        // ride over the bodywork, and get pushed out round the wheels
        y = Math.max(y, y + (bodyTop(z) + 0.1 - y) * overBody * 0.9);
        const wheel = Math.exp(-(((z - 1.65) / 0.6) ** 2)) + Math.exp(-(((z + 1.55) / 0.6) ** 2));
        x += Math.sign(x0 || 1) * wheel * 0.18 * (1 - overBody);
      } else {
        // wake: thrown upwards (the 2026 "mushroom"), spreading and curling as it decays
        const d = -2.45 - z;
        const r = Math.min(1, d / 6);
        y = Math.max(y, bodyTop(-2.45) * overBody) + d * 0.09 * (0.6 + overBody) + Math.cos(phase + d * 1.6) * curl * r;
        x = x * (1 + d * 0.06) + Math.sin(phase + d * 1.6) * curl * r;
      }
      pts.push(new THREE.Vector3(x, y, z));
    }
    const base = pos.length / 3;
    for (let i = 0; i < SAMPLES; i++) {
      const p = pts[i];
      for (const sd of [-1, 1]) {
        pos.push(p.x, p.y, p.z);
        side.push(sd);
        along.push(i / (SAMPLES - 1));
        seed.push(rand(l, 5));
      }
      if (i < SAMPLES - 1) {
        const a = base + i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  // tangents for the ribbon width, from neighbouring samples
  const tan = new Float32Array(pos.length);
  for (let l = 0; l < LINES; l++)
    for (let i = 0; i < SAMPLES; i++) {
      const a = (l * SAMPLES + Math.max(0, i - 1)) * 2;
      const b = (l * SAMPLES + Math.min(SAMPLES - 1, i + 1)) * 2;
      const tx = pos[b * 3] - pos[a * 3];
      const ty = pos[b * 3 + 1] - pos[a * 3 + 1];
      const tz = pos[b * 3 + 2] - pos[a * 3 + 2];
      for (const k of [0, 1]) {
        const v = (l * SAMPLES + i) * 2 + k;
        tan[v * 3] = tx;
        tan[v * 3 + 1] = ty;
        tan[v * 3 + 2] = tz;
      }
    }
  g.setAttribute('aTan', new THREE.BufferAttribute(tan, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

const vert = /* glsl */ `
attribute float aSide; attribute float aAlong; attribute float aSeed; attribute vec3 aTan;
uniform float uWidth;
varying float vAlong; varying float vSeed;
void main(){
  vAlong = aAlong; vSeed = aSeed;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 t = normalize((modelViewMatrix * vec4(aTan, 0.0)).xyz);
  vec3 n = normalize(cross(t, normalize(-mv.xyz)));   // camera-facing ribbon
  mv.xyz += n * aSide * uWidth * (1.0 + aAlong * 0.8);
  gl_Position = projectionMatrix * mv;
}`;

const frag = /* glsl */ `
uniform float uTime; uniform float uOpacity;
varying float vAlong; varying float vSeed;
void main(){
  // dashes streaming backwards; the wake (vAlong > 0.47) runs a little faster and breaks up
  float dash = fract(vAlong * 9.0 - uTime * 0.9 - vSeed * 7.0);
  float body = smoothstep(0.0, 0.08, dash) * (1.0 - smoothstep(0.35, 0.6, dash));
  float wake = smoothstep(0.5, 0.62, vAlong);
  // on the hot-pink sheet: clean air in deep cyan / ink-blue, the wake in sun yellow → orange
  vec3 clean = vec3(0.0, 0.84, 0.95);
  vec3 hot = mix(vec3(1.0, 0.86, 0.2), vec3(1.0, 0.45, 0.0), smoothstep(0.6, 1.0, vAlong));
  vec3 col = mix(clean, hot, wake);
  float fadeIn = smoothstep(0.0, 0.08, vAlong);
  float fadeOut = 1.0 - smoothstep(0.82, 1.0, vAlong);
  float a = (0.15 + 0.85 * body) * fadeIn * fadeOut * uOpacity * (0.7 + 0.3 * wake);
  gl_FragColor = vec4(col, a);
}`;

export function WakeStreams({ active, reduced = false }: { active: boolean; reduced?: boolean }) {
  const geo = useMemo(buildGeometry, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uWidth: { value: WIDTH } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  const mesh = useRef<THREE.Mesh>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  useFrame((state, dt) => {
    const u = mat.uniforms;
    u.uOpacity.value = THREE.MathUtils.damp(u.uOpacity.value, activeRef.current ? 1 : 0, 6, Math.min(dt, 0.05));
    if (!reduced) u.uTime.value = state.clock.elapsedTime;
    if (mesh.current) mesh.current.visible = u.uOpacity.value > 0.01;
  });
  return <mesh ref={mesh} geometry={geo} material={mat} frustumCulled={false} renderOrder={2} visible={false} />;
}
