import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { CircuitCurve } from '@/engine/circuitCurve';
import { useRaceLab } from '@/store/raceLabStore';
import { frame } from '../lib/frame';
import { useReplayPrefs } from '../lib/prefs';
import { circuitBounds } from './Track';
import { buildHeightMap, collectScenery, sightClearance, type HeightMap } from './sceneryHeight';

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * Camera director. Every mode is expressed as anchor + offset:
 *  - anchor: a live point (focus car, ghost/real midpoint, or circuit centre)
 *  - offset/look: damped vectors relative to that anchor
 * Damping the *offsets* (not the absolute position) keeps follow cams locked
 * on even at 40× playback while mode changes glide.
 */
export function CameraRig({ curve }: { curve: CircuitCurve }) {
  const { camera, gl, scene, size } = useThree();
  const zoom = useRef(1);

  const rt = useMemo(() => {
    const box = circuitBounds(curve);
    const center = box.getCenter(new THREE.Vector3());
    const dims = box.getSize(new THREE.Vector3());
    return {
      center,
      dims,
      offset: new THREE.Vector3(0, 220, 40),
      look: new THREE.Vector3(),
      desiredOff: new THREE.Vector3(),
      desiredLook: new THREE.Vector3(),
      anchor: new THREE.Vector3(),
      carAnchor: new THREE.Vector3(),
      prevAnchor: new THREE.Vector3(),
      tmp: new THREE.Vector3(),
      mid: new THREE.Vector3(),
      tan: new THREE.Vector3(0, 0, 1),
      tanTarget: new THREE.Vector3(),
      topW: 1,
      focus: null as number | null,
      switchT: 1,
      orbit: 0,
      pairW: 0,
      pairDist: 0,
      battleW: 0,
      init: false,
      target: new THREE.Vector3(),
      // scenery height map for keeping the car in sight (rebuilt when the scenery changes)
      hm: null as HeightMap | null,
      hmSig: -1,
      hmPending: -1,
      hmNext: 0,
      hmBounds: box.clone().expandByVector(new THREE.Vector3(160, 0, 160)),
      lift: 0,
      pull: 1,
    };
  }, [curve]);

  /** rebuild the scenery height map once the scenery has finished loading (checked every 1.5 s) */
  const refreshHeightMap = () => {
    rt.hmNext = performance.now() + 1500;
    const dynamic = new Set<THREE.Object3D>(frame.carGroups.values());
    if (frame.ghostGroup) dynamic.add(frame.ghostGroup);
    if (frame.safetyCar) dynamic.add(frame.safetyCar);
    const meshes = collectScenery(scene, dynamic);
    const sig = meshes.length;
    if (sig === rt.hmSig) return;
    // wait for two checks with the same scenery, so a model still streaming in isn't sampled
    if (sig !== rt.hmPending) {
      rt.hmPending = sig;
      return;
    }
    const b = rt.hmBounds;
    b.min.y = -1e9;
    b.max.y = 1e9;
    const t0 = performance.now();
    rt.hm = buildHeightMap(meshes, b);
    rt.hmSig = sig;
    if (import.meta.env.DEV) console.info(`[camera] scenery height map: ${sig} meshes, ${(performance.now() - t0).toFixed(1)} ms`);
  };

  // wheel / pinch zoom
  useEffect(() => {
    const el = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom.current = THREE.MathUtils.clamp(zoom.current * Math.exp(e.deltaY * 0.0012), 0.35, 2.6);
    };
    let pinch = 0;
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) pinch = dist(e.touches);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinch > 0) {
        const d = dist(e.touches);
        zoom.current = THREE.MathUtils.clamp(zoom.current * (pinch / d), 0.35, 2.6);
        pinch = d;
        e.preventDefault();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
    };
  }, [gl]);

  const reset = useRaceLab((s) => s.camera);
  useEffect(() => {
    zoom.current = 1;
  }, [reset]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const { camera: mode, focusDriver, ghost } = useRaceLab.getState();
    const cam = camera as THREE.PerspectiveCamera;

    // --- director: a fresh incident / safety-car cue briefly takes over the anchor
    const cue = frame.cue;
    const cueOn = !!cue && useReplayPrefs.getState().autoCut && mode !== 'topdown' && performance.now() < cue.until && cue.target.visible;
    if (cue && !cueOn && performance.now() >= cue.until) frame.cue = null;
    const key = cueOn ? -1 : focusDriver;

    // --- focus car anchor, with a 1 s blend when the focus (or the cue) changes
    const car = cueOn ? cue!.target : focusDriver != null ? frame.carGroups.get(focusDriver) : undefined;
    if (key !== rt.focus) {
      rt.prevAnchor.copy(rt.carAnchor);
      rt.focus = key;
      rt.switchT = rt.init ? 0 : 1;
    }
    rt.switchT = Math.min(1, rt.switchT + dt / 1.1);
    if (car && car.visible) {
      rt.tmp.copy(car.position);
      // racing direction (steady while a car spins); the cue target keeps the last one
      const dir = !cueOn && focusDriver != null ? frame.carDir.get(focusDriver) : undefined;
      if (dir) rt.tanTarget.copy(dir);
      else if (!cueOn) car.getWorldDirection(rt.tanTarget);
      else rt.tanTarget.copy(rt.tan);
    } else {
      rt.tmp.copy(rt.carAnchor.lengthSq() ? rt.carAnchor : rt.center);
      rt.tanTarget.copy(rt.tan);
    }
    // ghost/real pair framing in broadcast + chase when the ghost is the focus driver's
    const g = frame.ghostGroup;
    const pair = !!ghost && ghost.scenario.driverNumber === focusDriver && !!g && !!car?.visible;
    const d = pair ? g!.position.distanceTo(rt.tmp) : 0;
    rt.pairW = THREE.MathUtils.damp(rt.pairW, pair && d < 70 ? 1 : 0, 2.5, dt);
    rt.pairDist = THREE.MathUtils.damp(rt.pairDist, pair ? Math.min(d, 70) : 0, 3, dt);
    if (rt.pairW > 0.001 && g) {
      rt.mid.copy(rt.tmp).lerp(g.position, 0.5);
      rt.tmp.lerp(rt.mid, rt.pairW);
    }

    if (rt.switchT < 1) rt.carAnchor.copy(rt.prevAnchor).lerp(rt.tmp, ease(rt.switchT));
    else rt.carAnchor.copy(rt.tmp);
    rt.tan.lerp(rt.tanTarget, 1 - Math.exp(-4 * dt)).normalize();

    // --- top-down weight
    rt.topW = THREE.MathUtils.damp(rt.topW, mode === 'topdown' ? 1 : 0, 2.6, dt);
    rt.anchor.copy(rt.carAnchor).lerp(rt.center, ease(THREE.MathUtils.clamp(rt.topW, 0, 1)));
    frame.topW = rt.topW;
    frame.chase = mode === 'chase';

    // --- desired offsets per mode
    const z = zoom.current;
    // widen a little while the focus car is wheel to wheel (or on an incident cut)
    const battle = cueOn || (focusDriver != null && frame.battling.has(focusDriver)) ? 1 : 0;
    rt.battleW = THREE.MathUtils.damp(rt.battleW, battle, 1.5, dt);
    const spread = (1 + rt.pairDist / 26) * (1 + 0.3 * rt.battleW);
    if (mode === 'topdown') {
      const vfov = THREE.MathUtils.degToRad(cam.fov) / 2;
      const aspect = size.width / Math.max(1, size.height);
      // usable viewport is roughly the band between the top bar and the scrubber
      const h = Math.max((rt.dims.z / 2) / Math.tan(vfov), (rt.dims.x / 2) / (Math.tan(vfov) * aspect)) * 1.5;
      rt.desiredOff.set(0, h * z, h * 0.22 * z);
      rt.desiredLook.set(0, 0, h * 0.07 * z);
    } else if (mode === 'chase') {
      const back = 10.5 * z * (1 + rt.pairDist / 40);
      rt.desiredOff.copy(rt.tan).multiplyScalar(-back);
      rt.desiredOff.y += 4.4 * z * (1 + rt.pairDist / 60);
      rt.desiredLook.copy(rt.tan).multiplyScalar(3.5).setY(0.4);
    } else {
      rt.orbit += dt * 0.09;
      const R = 17 * z * spread;
      rt.desiredOff.set(Math.sin(rt.orbit) * R, 10.5 * z * spread, Math.cos(rt.orbit) * R);
      rt.desiredLook.set(0, 0.4, 0);
    }

    if (!rt.init) {
      rt.offset.set(0, 260, 60);
      rt.look.copy(rt.desiredLook);
      rt.init = true;
    }
    const k = 1 - Math.exp(-(mode === 'chase' ? 3.2 : 2.2) * dt);
    rt.offset.lerp(rt.desiredOff, k);
    rt.look.lerp(rt.desiredLook, k);

    cam.position.copy(rt.anchor).add(rt.offset);

    // --- keep the focus car in sight: rise over (or move in front of) scenery that would
    // block the line from the camera to the car, so a building never fills the screen
    if (performance.now() >= rt.hmNext) refreshHeightMap();
    let liftTarget = 0;
    let pullTarget = 1;
    if (rt.hm && rt.topW < 0.5) {
      rt.target.copy(rt.anchor).add(rt.look);
      const { lift, firstBlock } = sightClearance(rt.hm, rt.target, cam.position);
      if (lift > 0) {
        const maxLift = 9 + rt.offset.length() * 0.9;
        if (lift <= maxLift) liftTarget = lift;
        else {
          // too tall to rise over: come in front of it, a little higher
          liftTarget = Math.min(lift, 6);
          pullTarget = Math.max(0.3, firstBlock - 0.08);
        }
      }
    }
    // react fast when something blocks, ease back slowly once clear (no bobbing)
    rt.lift = THREE.MathUtils.damp(rt.lift, liftTarget, liftTarget > rt.lift ? 7 : 1.2, dt);
    rt.pull = THREE.MathUtils.damp(rt.pull, pullTarget, pullTarget < rt.pull ? 7 : 1.2, dt);
    if (rt.pull < 0.999 || rt.lift > 0.01) {
      cam.position.copy(rt.anchor).addScaledVector(rt.offset, rt.pull);
      cam.position.y += rt.lift;
    }

    rt.tmp.copy(rt.anchor).add(rt.look);
    cam.lookAt(rt.tmp);

    // scale fog with viewing distance so the overview isn't swallowed
    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      const dist = rt.offset.length();
      // haze only towards the horizon: the scenery around the track stays in full colour
      fog.near = dist * 1.6 + 120;
      fog.far = dist * 4.5 + 520;
    }
    const far = rt.offset.length() * 4 + 600;
    if (Math.abs(cam.far - far) > 50) {
      cam.far = far;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
