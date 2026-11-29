import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { RaceBundle } from '@/types';
import { SkyDome, type SkyPalette } from '@/components/track/SkyDome';
import { frame } from '../lib/frame';

/**
 * Light and weather of the real race: the sky, sun and fill follow the circuit's local time
 * (race start from the bundle's `startLocal` + the race clock, so a dusk start darkens lap by
 * lap), and rain falls only inside the bundle's measured rain windows. Races without those
 * fields keep the original bright daytime look.
 */

interface Look {
  zenith: string;
  mid: string;
  horizon: string;
  ground: string;
  sun: number;
  sunColor: string;
  /** sun elevation (0 = horizon, 1 = overhead) */
  sunUp: number;
  hemi: number;
  hemiSky: string;
  hemiGround: string;
  ambient: number;
  fill: number;
}

// keyed by local hour; blended between neighbours
const LOOKS: [number, Look][] = [
  [0, { zenith: '#050817', mid: '#0d1433', horizon: '#232a52', ground: '#0e1228', sun: 1.2, sunColor: '#e9eeff', sunUp: 1, hemi: 0.8, hemiSky: '#a9b8ff', hemiGround: '#2b2b3d', ambient: 0.5, fill: 0.35 }],
  [6, { zenith: '#3a4fb0', mid: '#f2a86b', horizon: '#ffd2a1', ground: '#c98f6a', sun: 1.2, sunColor: '#ffb46b', sunUp: 0.25, hemi: 0.7, hemiSky: '#ffd9b8', hemiGround: '#5d6a3e', ambient: 0.3, fill: 0.4 }],
  [8.5, { zenith: '#2D4BFF', mid: '#86C6FF', horizon: '#FCE9F3', ground: '#8EC2F5', sun: 2.1, sunColor: '#fff3dc', sunUp: 0.7, hemi: 1.0, hemiSky: '#dcefff', hemiGround: '#5d7a3e', ambient: 0.3, fill: 0.5 }],
  [16.5, { zenith: '#2D4BFF', mid: '#86C6FF', horizon: '#FCE9F3', ground: '#8EC2F5', sun: 2.1, sunColor: '#fff3dc', sunUp: 0.7, hemi: 1.0, hemiSky: '#dcefff', hemiGround: '#5d7a3e', ambient: 0.3, fill: 0.5 }],
  [18, { zenith: '#3a4fb0', mid: '#f2a86b', horizon: '#ffcf98', ground: '#c98f6a', sun: 1.5, sunColor: '#ffb062', sunUp: 0.18, hemi: 0.75, hemiSky: '#ffd9b8', hemiGround: '#5d6a3e', ambient: 0.3, fill: 0.4 }],
  [19, { zenith: '#1b2152', mid: '#6b4a8a', horizon: '#e98a6e', ground: '#3d2d4a', sun: 0.9, sunColor: '#ff9a6a', sunUp: 0.08, hemi: 0.6, hemiSky: '#c7a9ff', hemiGround: '#3b3445', ambient: 0.4, fill: 0.35 }],
  // floodlit night: dark sky, the circuit itself stays brightly lit from above
  [20.2, { zenith: '#050817', mid: '#0d1433', horizon: '#232a52', ground: '#0e1228', sun: 1.2, sunColor: '#e9eeff', sunUp: 1, hemi: 0.8, hemiSky: '#a9b8ff', hemiGround: '#2b2b3d', ambient: 0.5, fill: 0.35 }],
  [24, { zenith: '#050817', mid: '#0d1433', horizon: '#232a52', ground: '#0e1228', sun: 1.2, sunColor: '#e9eeff', sunUp: 1, hemi: 0.8, hemiSky: '#a9b8ff', hemiGround: '#2b2b3d', ambient: 0.5, fill: 0.35 }],
];

const OVERCAST: Partial<Look> = { zenith: '#5b6573', mid: '#8a94a1', horizon: '#b9c0c8', ground: '#7d868f' };

function startHour(iso: string | undefined): number | null {
  if (!iso) return null;
  const m = /T(\d\d):(\d\d)/.exec(iso);
  return m ? Number(m[1]) + Number(m[2]) / 60 : null;
}

function lookAt(hour: number, out: { c: Record<string, THREE.Color>; n: Record<string, number> }) {
  const h = ((hour % 24) + 24) % 24;
  let k = 0;
  while (k < LOOKS.length - 2 && LOOKS[k + 1][0] <= h) k++;
  const [h0, a] = LOOKS[k];
  const [h1, b] = LOOKS[k + 1];
  const w = h1 > h0 ? (h - h0) / (h1 - h0) : 0;
  for (const key of ['zenith', 'mid', 'horizon', 'ground', 'sunColor', 'hemiSky', 'hemiGround'] as const) {
    out.c[key].set(a[key]).lerp(new THREE.Color(b[key]), w);
  }
  for (const key of ['sun', 'sunUp', 'hemi', 'ambient', 'fill'] as const) out.n[key] = a[key] + (b[key] - a[key]) * w;
}

const DROPS = 2600;

function Rain({ amount }: { amount: React.MutableRefObject<number> }) {
  const camera = useThree((s) => s.camera);
  const { geo, mat, seed } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 6), 3));
    const m = new THREE.LineBasicMaterial({ color: '#cfd8e6', transparent: true, opacity: 0, depthWrite: false, fog: false });
    const sd = new Float32Array(DROPS * 3);
    for (let i = 0; i < sd.length; i++) sd[i] = Math.random();
    return { geo: g, mat: m, seed: sd };
  }, []);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  const lines = useRef<THREE.LineSegments>(null);
  const clock = useRef(0);
  useFrame((_, dt) => {
    const a = amount.current;
    mat.opacity = 0.55 * a;
    if (lines.current) lines.current.visible = a > 0.02;
    if (a <= 0.02) return;
    clock.current += Math.min(dt, 0.1);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const R = 60, H = 45, fall = 38;
    const c = camera.position;
    for (let i = 0; i < DROPS; i++) {
      const x = c.x + (seed[i * 3] - 0.5) * 2 * R;
      const z = c.z + (seed[i * 3 + 1] - 0.5) * 2 * R;
      const y = c.y - H * 0.6 + (((seed[i * 3 + 2] * H - clock.current * fall) % H) + H) % H;
      arr[i * 6] = x;
      arr[i * 6 + 1] = y;
      arr[i * 6 + 2] = z;
      arr[i * 6 + 3] = x + 0.15;
      arr[i * 6 + 4] = y - 1.4;
      arr[i * 6 + 5] = z;
    }
    pos.needsUpdate = true;
  });
  return <lineSegments ref={lines} geometry={geo} material={mat} frustumCulled={false} renderOrder={10} />;
}

export function Atmosphere({ bundle, rich, shadows }: { bundle: RaceBundle; rich: boolean; shadows: boolean }) {
  const h0 = startHour(bundle.startLocal);
  const rainWindows = bundle.weather?.rain ?? [];
  const palette = useRef<SkyPalette>({
    zenith: new THREE.Color('#2D4BFF'),
    mid: new THREE.Color('#86C6FF'),
    horizon: new THREE.Color('#FCE9F3'),
    ground: new THREE.Color('#8EC2F5'),
  });
  const target = useMemo(
    () => ({
      c: Object.fromEntries(['zenith', 'mid', 'horizon', 'ground', 'sunColor', 'hemiSky', 'hemiGround'].map((k) => [k, new THREE.Color()])),
      n: { sun: 2.1, sunUp: 0.7, hemi: 1, ambient: 0.3, fill: 0.5 } as Record<string, number>,
    }),
    [],
  );
  const overcast = useMemo(() => Object.fromEntries(Object.entries(OVERCAST).map(([k, v]) => [k, new THREE.Color(v as string)])), []);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const rain = useRef(0);
  const first = useRef(true);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const l = sun.current;
    if (!l) return;
    l.castShadow = shadows;
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = c.bottom = -130;
    c.right = c.top = 130;
    c.near = 10;
    c.far = 420;
    c.updateProjectionMatrix();
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.bias = -0.0008;
  }, [shadows]);

  useFrame((_, rawDt) => {
    const t = Math.max(0, frame.time);
    lookAt(h0 == null ? 12 : h0 + t / 3600, target);
    const wet = rainWindows.some(([a, b]) => t >= a && t <= b) ? 1 : 0;
    const k = first.current ? 1 : 1 - Math.exp(-Math.min(rawDt, 0.1) * 1.5);
    first.current = false;
    rain.current += (wet - rain.current) * k;
    const r = rain.current;
    const p = palette.current;
    for (const key of ['zenith', 'mid', 'horizon', 'ground'] as const) {
      const goal = target.c[key].clone();
      if (r > 0) goal.lerp(overcast[key], 0.75 * r);
      p[key].lerp(goal, k);
    }
    if (!rich) {
      if (scene.background instanceof THREE.Color) scene.background.copy(p.horizon);
      if (scene.fog) (scene.fog as THREE.Fog).color.copy(p.horizon);
    }
    const n = target.n;
    if (sun.current) {
      sun.current.intensity += (n.sun * (1 - 0.45 * r) - sun.current.intensity) * k;
      sun.current.color.lerp(target.c.sunColor, k);
      const up = Math.max(0.06, n.sunUp);
      sun.current.position.set(80 * (1 - up) + 40, 160 * up + 20, 60);
    }
    if (hemi.current) {
      hemi.current.intensity += (n.hemi - hemi.current.intensity) * k;
      hemi.current.color.lerp(target.c.hemiSky, k);
      hemi.current.groundColor.lerp(target.c.hemiGround, k);
    }
    if (amb.current) amb.current.intensity += (n.ambient + 0.15 * r - amb.current.intensity) * k;
    if (fill.current) fill.current.intensity += (n.fill - fill.current.intensity) * k;
  }, -2);

  return (
    <>
      {rich && <SkyDome fogNear={170} fogFar={720} palette={palette} />}
      <hemisphereLight ref={hemi} args={['#dcefff', '#5d7a3e', 1.0]} />
      <ambientLight ref={amb} intensity={0.3} />
      <directionalLight ref={sun} position={[80, 140, 60]} intensity={2.1} color="#fff3dc" />
      <directionalLight ref={fill} position={[-90, 60, -80]} intensity={0.5} color="#bcd8ff" />
      {rainWindows.length > 0 && <Rain amount={rain} />}
    </>
  );
}
