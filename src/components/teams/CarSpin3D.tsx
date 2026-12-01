import { Suspense, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { F1Car } from '@/components/three/F1Car';
import { useCanvasDpr } from '@/components/ui/hooks';

/**
 * Live, interactive 3D view of one team's W17 for a /teams card: slow auto-spin, drag to turn,
 * scroll / pinch to zoom. Only one card mounts this at a time (the route's single WebGL context).
 */
const VIEW_DIR = new THREE.Vector3(5.6, 3.2, 6.4).normalize();

function Car({ teamId, color, number }: { teamId: string; color: string; number?: number }) {
  const car = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  useLayoutEffect(() => {
    if (!car.current) return;
    const sphere = new THREE.Box3().setFromObject(car.current).getBoundingSphere(new THREE.Sphere());
    if (!(sphere.radius > 0)) return;
    // the car is long and flat: fit its length to the card's width (cards are wider than tall),
    // falling back to the vertical field of view on narrow boxes
    const halfV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = (sphere.radius * 1.0) / (halfV * Math.min(aspect, 1.8));
    // aim a little below the car so it sits in the upper-middle of the box: the card's stats edge
    // cuts the bottom, and the nose swings towards the camera (and grows) as it spins
    const aim = sphere.center.clone().add(new THREE.Vector3(0, -sphere.radius * 0.3, 0));
    camera.position.copy(VIEW_DIR).multiplyScalar(dist).add(aim);
    camera.lookAt(aim);
    camera.updateProjectionMatrix();
    if (controls) {
      controls.target.copy(aim);
      controls.update();
    }
  }, [camera, controls, aspect, teamId]);
  return (
    <group ref={car} rotation={[0, -0.22, 0]}>
      <F1Car detail="mid" teamId={teamId} color={color} accent={color} number={number} tyreGlow={0.35} tyreColor="#FFD23F" />
    </group>
  );
}

export default function CarSpin3D({ teamId, color, number }: { teamId: string; color: string; number?: number }) {
  const dpr = useCanvasDpr();
  return (
    <Canvas dpr={dpr} camera={{ position: [5.6, 2.1, 6.4], fov: 27, near: 0.1, far: 60 }} gl={{ alpha: true, antialias: true }} className="touch-none">
      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#ffffff', '#5a4a9a', 0.9]} />
      <directionalLight position={[-5, 8, 8]} intensity={1.8} color="#fffaf0" />
      <directionalLight position={[6, 3, -6]} intensity={0.9} color="#ffe9c7" />
      <Suspense fallback={null}>
        <Car teamId={teamId} color={color} number={number} />
        <ContactShadows position={[0, 0.005, 0]} opacity={0.5} scale={9} blur={2.2} far={2} resolution={256} frames={1} color="#170F33" />
      </Suspense>
      <OrbitControls makeDefault enablePan={false} autoRotate autoRotateSpeed={1.6} minDistance={3} maxDistance={14} minPolarAngle={0.25} maxPolarAngle={1.5} />
    </Canvas>
  );
}
