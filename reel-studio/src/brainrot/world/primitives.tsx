import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { PAL } from "../theme";

/** Flat-shaded material helper (bible.md §5: faceted, saturated, soft shadows). */
export function flatMat(color: string, rough = 0.8, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, flatShading: true, ...extra });
}

/** Deterministic pseudo-random (no Math.random in renders). */
export function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export interface CameraShot {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  /** dutch roll in degrees */
  roll: number;
}

/** Sets the camera every frame from props (deterministic, frame-driven). */
export const CameraRig: React.FC<CameraShot> = ({ pos, target, fov, roll }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(...pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(...target);
    cam.rotateZ(THREE.MathUtils.degToRad(roll));
    cam.fov = fov;
    cam.near = 0.1;
    cam.far = 800;
    cam.updateProjectionMatrix();
  });
  return null;
};

/** Golden-hour light rig: warm low key with soft shadows, cool sky fill, bounce. */
export const GoldenHourLights: React.FC<{ sunDir?: [number, number, number]; shadowSize?: number; center?: [number, number, number] }> = ({
  sunDir = [-0.55, 0.42, 0.35],
  shadowSize = 30,
  center = [0, 0, 0],
}) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  const d = new THREE.Vector3(...sunDir).normalize().multiplyScalar(60);
  target.position.set(...center);
  return (
    <>
      <hemisphereLight args={[PAL.sky, "#8a6a4a", 1.1]} />
      <ambientLight intensity={0.25} color="#ffe2c4" />
      <primitive object={target} />
      <directionalLight
        color={PAL.sunKey}
        intensity={3.2}
        position={[center[0] + d.x, center[1] + d.y, center[2] + d.z]}
        target={target}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowSize}
        shadow-camera-right={shadowSize}
        shadow-camera-top={shadowSize}
        shadow-camera-bottom={-shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={160}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
      />
    </>
  );
};

export const Box: React.FC<{ size: [number, number, number]; at: [number, number, number]; color: string; rotY?: number; cast?: boolean }> = ({
  size,
  at,
  color,
  rotY = 0,
  cast = true,
}) => {
  const m = useMemo(() => flatMat(color), [color]);
  return (
    <mesh position={at} rotation={[0, rotY, 0]} material={m} castShadow={cast} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
};

/** Low-poly cone tree (pine) or ball tree. */
export const Tree: React.FC<{ at: [number, number, number]; s?: number; kind?: "pine" | "ball"; color?: string }> = ({ at, s = 1, kind = "pine", color = "#4f9a52" }) => {
  const leaf = useMemo(() => flatMat(color), [color]);
  const trunk = useMemo(() => flatMat("#8a5a3a"), []);
  return (
    <group position={at} scale={s}>
      <mesh material={trunk} position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, 1.6, 5]} />
      </mesh>
      {kind === "pine" ? (
        <>
          <mesh material={leaf} position={[0, 2.4, 0]} castShadow>
            <coneGeometry args={[1.2, 2.2, 6]} />
          </mesh>
          <mesh material={leaf} position={[0, 3.4, 0]} castShadow>
            <coneGeometry args={[0.85, 1.7, 6]} />
          </mesh>
        </>
      ) : (
        <mesh material={leaf} position={[0, 2.5, 0]} castShadow>
          <icosahedronGeometry args={[1.3, 0]} />
        </mesh>
      )}
    </group>
  );
};

/** Pastel low-poly building with a window grid (windows as darker inset boxes). */
export const Building: React.FC<{ at: [number, number, number]; size: [number, number, number]; color: string; rotY?: number; seed?: number }> = ({
  at,
  size,
  color,
  rotY = 0,
  seed = 1,
}) => {
  const [w, h, d] = size;
  const body = useMemo(() => flatMat(color), [color]);
  const win = useMemo(() => flatMat("#5c7894", 0.3, { emissive: "#ffcf8a", emissiveIntensity: 0.08 }), []);
  const roof = useMemo(() => flatMat(new THREE.Color(color).multiplyScalar(0.8).getStyle()), [color]);
  const rows = Math.max(1, Math.floor(h / 3.2));
  const cols = Math.max(1, Math.floor(w / 2.6));
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <mesh material={body} position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      <mesh material={roof} position={[0, h + 0.2, 0]} castShadow>
        <boxGeometry args={[w + 0.3, 0.4, d + 0.3]} />
      </mesh>
      {Array.from({ length: rows }).flatMap((_, r) =>
        Array.from({ length: cols }).map((__, c) =>
          rand(seed * 31 + r * 7 + c) > 0.12 ? (
            <mesh key={`${r}-${c}`} material={win} position={[-w / 2 + (c + 0.5) * (w / cols), 1.8 + r * 3.2, d / 2 + 0.02]}>
              <boxGeometry args={[1.1, 1.5, 0.08]} />
            </mesh>
          ) : null,
        ),
      )}
    </group>
  );
};

/** Red/white kerb strip along X, centred at `at`, `n` blocks. */
export const Kerb: React.FC<{ at: [number, number, number]; n: number; block?: number; rotY?: number; width?: number }> = ({ at, n, block = 1, rotY = 0, width = 0.9 }) => {
  const red = useMemo(() => flatMat("#d8312b", 0.6), []);
  const white = useMemo(() => flatMat("#f2f0ea", 0.6), []);
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      {Array.from({ length: n }).map((_, i) => (
        <mesh key={i} material={i % 2 ? white : red} position={[(i - (n - 1) / 2) * block, 0.04, 0]} receiveShadow>
          <boxGeometry args={[block, 0.08, width]} />
        </mesh>
      ))}
    </group>
  );
};

/** Big flat plane. */
export const Ground: React.FC<{ color: string; size?: number; y?: number; at?: [number, number] }> = ({ color, size = 400, y = 0, at = [0, 0] }) => {
  const m = useMemo(() => flatMat(color, 0.95), [color]);
  return (
    <mesh material={m} rotation={[-Math.PI / 2, 0, 0]} position={[at[0], y, at[1]]} receiveShadow>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
};

/** Text painted on the ground (canvas texture on a plane). */
export const GroundText: React.FC<{ text: string; at: [number, number, number]; width: number; color?: string; rotZ?: number; font?: string; lines?: string[] }> = ({
  text,
  at,
  width,
  color = "#f4f1e8",
  rotZ = 0,
  font = '"BR Anton", Impact, sans-serif',
  lines,
}) => {
  const tex = useMemo(() => {
    const L = lines ?? [text];
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256 * L.length;
    const g = c.getContext("2d")!;
    g.fillStyle = color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `200px ${font}`;
    L.forEach((l, i) => g.fillText(l, 512, 128 + i * 256, 980));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return { t, aspect: c.height / c.width };
  }, [text, color, font, lines]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, rotZ]} position={at} receiveShadow>
      <planeGeometry args={[width, width * tex.aspect]} />
      <meshStandardMaterial map={tex.t} transparent roughness={0.9} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
};

/** Sky as a vertical gradient on the scene background. */
export const SkyGradient: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => {
  const { scene } = useThree();
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top);
    gr.addColorStop(1, bottom);
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [top, bottom]);
  useLayoutEffect(() => {
    scene.background = tex;
  }, [scene, tex]);
  return null;
};
