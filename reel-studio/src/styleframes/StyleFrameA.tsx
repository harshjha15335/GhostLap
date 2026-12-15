import React, { useMemo } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useLoader } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { PostStack } from "./PostStack";
import * as THREE from "three";
import { M, TRACK_LENGTH_M, TrackFrame, frameAt, pointAt, ribbon, wall, yawAt } from "./bakuTrack";

/**
 * Style frame A (BAKU_REEL_PROMPT §1b): two cars on the Baku main straight, low trackside,
 * 15:00 local light. Everything here is metres; the OSM city model is scaled up to match.
 */

// ---- sun: Baku (40.4 N, 49.9 E), 2026-09-26 15:00 +04:00 → elevation ≈ 36°, azimuth ≈ 228°
const SUN_EL = THREE.MathUtils.degToRad(36.4);
const SUN_AZ = THREE.MathUtils.degToRad(228.4);
/** direction towards the sun; x = east, z = south */
const SUN_DIR = new THREE.Vector3(
  Math.sin(SUN_AZ) * Math.cos(SUN_EL),
  Math.sin(SUN_EL),
  -Math.cos(SUN_AZ) * Math.cos(SUN_EL),
).normalize();

// ---- shot layout (lap fractions; 0 = start/finish line)
const LEAD_F = 0.93;
const GAP_M = 7.5;
const CHASE_F = LEAD_F - GAP_M / TRACK_LENGTH_M;
const CAM_F = LEAD_F - 24 / TRACK_LENGTH_M;
const SECTION: [number, number] = [0.84, 1.0];

const ASPHALT_TILE = 3.2;

function useTex(names: string[], repeat = true): THREE.Texture[] {
  const tex = useLoader(THREE.TextureLoader, names.map((n) => staticFile(`textures/${n}`)));
  return useMemo(() => {
    tex.forEach((t, i) => {
      t.colorSpace = i === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 16;
      t.needsUpdate = true;
    });
    return tex;
  }, [tex, repeat]);
}

/** Chain-link debris fence as an alpha texture (diamond mesh + top/bottom rails). */
function makeFenceTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(205,210,214,1)";
  g.lineWidth = 5;
  const s = 64;
  for (let k = -4; k < 8; k++) {
    g.beginPath();
    g.moveTo(k * s, 0);
    g.lineTo(k * s + 256, 256);
    g.stroke();
    g.beginPath();
    g.moveTo(k * s + 256, 0);
    g.lineTo(k * s, 256);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 16;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const Track: React.FC = () => {
  const [aDiff, aNor, aRough] = useTex([
    "asphalt_02_diff_1k.jpg",
    "asphalt_02_nor_gl_1k.jpg",
    "asphalt_02_rough_1k.jpg",
  ]);
  const [cDiff, cNor, cRough] = useTex([
    "concrete_floor_worn_001_diff_1k.jpg",
    "concrete_floor_worn_001_nor_gl_1k.jpg",
    "concrete_floor_worn_001_rough_1k.jpg",
  ]);

  const geo = useMemo(() => {
    const [f0, f1] = SECTION;
    const L = (fr: TrackFrame) => -fr.halfLeft;
    const R = (fr: TrackFrame) => fr.halfRight;
    return {
      asphalt: ribbon(f0, f1, 1.5, (fr) => L(fr) - 0.9, (fr) => R(fr) + 0.9, 0.02, ASPHALT_TILE, 3.2),
      // rubbered racing line: a darker, smoother band a little left of centre on the straight
      rubber: ribbon(f0, f1, 1.5, () => -2.4, () => 0.6, 0.025, ASPHALT_TILE, 1),
      lineL: ribbon(f0, f1, 1.5, (fr) => L(fr) + 0.05, (fr) => L(fr) + 0.3, 0.03, 6, 1),
      lineR: ribbon(f0, f1, 1.5, (fr) => R(fr) - 0.3, (fr) => R(fr) - 0.05, 0.03, 6, 1),
      wallL: wall(f0, f1, 1.5, -1, (fr) => fr.halfLeft + 0.9, 0.62, 1.05),
      wallR: wall(f0, f1, 1.5, 1, (fr) => fr.halfRight + 0.9, 0.62, 1.05),
    };
  }, []);

  // fences are a vertical sheet: build from the flat ribbon by lifting the second edge
  const fences = useMemo(() => {
    const make = (side: 1 | -1) => {
      const [f0, f1] = SECTION;
      const lengthM = (f1 - f0) * TRACK_LENGTH_M;
      const n = Math.ceil(lengthM / 2) + 1;
      const pos: number[] = [];
      const uv: number[] = [];
      const idx: number[] = [];
      const posts: THREE.Vector3[] = [];
      for (let i = 0; i < n; i++) {
        const f = f0 + ((f1 - f0) * i) / (n - 1);
        const fr = frameAt(f);
        const lat = side * ((side === 1 ? fr.halfRight : fr.halfLeft) + 1.35);
        const p = fr.pos.clone().addScaledVector(fr.right, lat);
        const s = (lengthM * i) / (n - 1);
        pos.push(p.x, p.y + 1.0, p.z, p.x, p.y + 4.6, p.z);
        uv.push(s / 0.9, 0, s / 0.9, 3.6 / 0.9);
        if (i < n - 1) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
        if (i % 2 === 0) posts.push(p);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return { g, posts };
    };
    return [make(-1), make(1)];
  }, []);

  const fenceTex = useMemo(() => makeFenceTexture(), []);
  const postGeo = useMemo(() => new THREE.CylinderGeometry(0.045, 0.05, 3.8, 8), []);

  return (
    <group>
      <mesh geometry={geo.asphalt} receiveShadow>
        <meshStandardMaterial
          map={aDiff}
          normalMap={aNor}
          normalScale={new THREE.Vector2(0.9, 0.9)}
          roughnessMap={aRough}
          color="#8a8a8a"
          roughness={1}
          envMapIntensity={0.6}
        />
      </mesh>
      <mesh geometry={geo.rubber} receiveShadow>
        <meshStandardMaterial color="#000000" transparent opacity={0.22} roughness={0.55} depthWrite={false} />
      </mesh>
      {[geo.lineL, geo.lineR].map((g, i) => (
        <mesh key={i} geometry={g} receiveShadow>
          <meshStandardMaterial color="#e9e9e4" roughness={0.6} roughnessMap={aRough} />
        </mesh>
      ))}
      {[geo.wallL, geo.wallR].map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial
            map={cDiff}
            normalMap={cNor}
            roughnessMap={cRough}
            color="#d8d4cc"
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      {fences.map(({ g, posts }, i) => (
        <group key={i}>
          <mesh geometry={g} castShadow>
            <meshStandardMaterial
              map={fenceTex}
              alphaTest={0.4}
              metalness={0.8}
              roughness={0.45}
              color="#9aa1a6"
              side={THREE.DoubleSide}
            />
          </mesh>
          {posts.map((p, k) => (
            <mesh key={k} geometry={postGeo} position={[p.x, p.y + 2.7, p.z]} castShadow>
              <meshStandardMaterial color="#5b6166" metalness={0.7} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

const City: React.FC = () => {
  const { scene } = useGLTF(staticFile("models/baku-city.glb"));
  const city = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) std.map.anisotropy = 16;
        if (std.transparent && std.alphaTest === 0) {
          std.alphaTest = 0.5;
          std.transparent = false;
        }
        std.side = THREE.DoubleSide;
        if (/glass/.test(std.name)) {
          std.metalness = 0.6;
          std.roughness = 0.12;
          std.envMapIntensity = 1.2;
        } else if (/facade/.test(std.name)) {
          std.roughness = 0.9;
          std.envMapIntensity = 0.5;
        } else if (/ground|roads/.test(std.name)) {
          std.roughness = 0.95;
          std.envMapIntensity = 0.4;
        }
      }
    });
    return root;
  }, [scene]);
  return <primitive object={city} scale={M} />;
};

const Car: React.FC<{ f: number; lateral: number; tint?: string }> = ({ f, lateral, tint }) => {
  const { scene } = useGLTF(staticFile("models/f1-car.glb"));
  const car = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (tint) {
        // other teams: team colour on the painted bodywork, Mercedes decals dropped
        if (/decal|number|logo/i.test(mat.name)) m.visible = false;
        if (/paint/i.test(mat.name)) {
          m.material = new THREE.MeshPhysicalMaterial({
            color: tint,
            metalness: 0.25,
            roughness: 0.38,
            clearcoat: 1,
            clearcoatRoughness: 0.06,
          });
        }
      }
    });
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    root.position.y = -box.min.y;
    return root;
  }, [scene, tint]);
  const p = pointAt(f, lateral, 0.02);
  return (
    <group position={p} rotation={[0, yawAt(f), 0]}>
      <primitive object={car} />
    </group>
  );
};

const Rig: React.FC = () => {
  const { camera, gl } = useThree();
  const frame = useCurrentFrame();
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const fr = frameAt(CAM_F);
  // low, tucked against the right-hand wall, slightly inside the fence line
  const cam = fr.pos
    .clone()
    .addScaledVector(fr.right, fr.halfRight - 0.2)
    .add(new THREE.Vector3(0, 0.7, 0))
    .addScaledVector(fr.tangent, frame * 0.02);
  const look = pointAt(LEAD_F + 4 / TRACK_LENGTH_M, -1.2, 0.9);
  camera.position.copy(cam);
  camera.lookAt(look);
  (camera as THREE.PerspectiveCamera).fov = 30;
  (camera as THREE.PerspectiveCamera).near = 0.1;
  (camera as THREE.PerspectiveCamera).far = 6000;
  camera.updateProjectionMatrix();
  return null;
};

const Sun: React.FC = () => {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.copy(pointAt(LEAD_F, 0, 0));
    o.updateMatrixWorld();
    return o;
  }, []);
  const pos = target.position.clone().addScaledVector(SUN_DIR, 400);
  return (
    <>
      <directionalLight
        position={pos}
        target={target}
        intensity={3.4}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-near={200}
        shadow-camera-far={700}
      />
      <primitive object={target} />
      <hemisphereLight args={["#cfe2ff", "#7d705a", 0.45]} />
    </>
  );
};

export const StyleFrameA: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#bcd2e6" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{ antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}
        camera={{ fov: 30, near: 0.1, far: 6000 }}
      >
        <Rig />
        <fogExp2 attach="fog" args={["#c9d8e6", 0.00055]} />
        <Environment files={staticFile("textures/env/kloofendal_48d_partly_cloudy_puresky_2k.hdr")} background environmentIntensity={0.9} />
        <Sun />
        <City />
        <Track />
        <Car f={LEAD_F} lateral={-2.0} />
        <Car f={CHASE_F} lateral={1.6} tint="#1b2a5c" />
        <PostStack />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

useGLTF.preload(staticFile("models/f1-car.glb"));
useGLTF.preload(staticFile("models/baku-city.glb"));
