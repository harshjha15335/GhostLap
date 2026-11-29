import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { staticFile } from "remotion";
import * as THREE from "three";

/** livery colour that keeps the model's own (Mercedes) paint */
const OWN_LIVERY = "#00d2be";
/** car length in scene units the reel's camera and spacing were designed around */
const TARGET_LENGTH = 2.9;

export interface F1CarModelProps {
  /** Team livery primary tint color */
  liveryColor?: string;
  /** Enable Formula Addict-style X-ray Fresnel ghost shader */
  ghostMode?: boolean;
  /** 0..1 explosion factor separating sub-assemblies along local normals */
  explodeProgress?: number;
  /** Car world position */
  position?: [number, number, number];
  /** Car world rotation */
  rotation?: [number, number, number];
  /** Uniform scale */
  scale?: number;
}

const FRESNEL_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRESNEL_FRAGMENT_SHADER = `
  uniform vec3 uColorCyan;
  uniform vec3 uColorPink;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.2);
    vec3 col = mix(uColorCyan, uColorPink, smoothstep(0.35, 0.95, fresnel));
    float alpha = clamp(0.14 + fresnel * 0.86, 0.0, 1.0) * uOpacity;
    gl_FragColor = vec4(col * (1.2 + fresnel * 0.8), alpha);
  }
`;

export const F1CarModel: React.FC<F1CarModelProps> = ({
  liveryColor = "#0600EF",
  ghostMode = false,
  explodeProgress = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const { scene } = useGLTF(staticFile("models/f1-car.glb"));

  const ghostMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: FRESNEL_VERTEX_SHADER,
      fragmentShader: FRESNEL_FRAGMENT_SHADER,
      uniforms: {
        uColorCyan: { value: new THREE.Color("#00F0FF") },
        uColorPink: { value: new THREE.Color("#FF2E93") },
        uOpacity: { value: 0.92 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, []);

  const parts = useMemo(() => {
    const cloned = scene.clone(true);
    const meshes: Array<{
      geometry: THREE.BufferGeometry;
      material: THREE.Material | THREE.Material[];
      basePos: THREE.Vector3;
      baseRot: THREE.Euler;
      baseScale: THREE.Vector3;
      explodeDir: THREE.Vector3;
    }> = [];

    cloned.updateMatrixWorld(true);
    const rootBox = new THREE.Box3().setFromObject(cloned);
    const rootCenter = new THREE.Vector3();
    rootBox.getCenter(rootCenter);

    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const box = new THREE.Box3().setFromObject(mesh);
        const center = new THREE.Vector3();
        box.getCenter(center);

        const dir = center.clone().sub(rootCenter);
        if (dir.lengthSq() < 0.0001) {
          dir.set(0, 1, 0);
        } else {
          dir.normalize();
        }
        // Slight upward lift for upper components
        dir.y += 0.25;
        dir.normalize();

        const worldPos = new THREE.Vector3();
        const worldQuat = new THREE.Quaternion();
        const worldScale = new THREE.Vector3();
        mesh.matrixWorld.decompose(worldPos, worldQuat, worldScale);
        const worldEuler = new THREE.Euler().setFromQuaternion(worldQuat);

        // GhostLap's W17 wears the Mercedes livery; any other team gets its colour on the
        // painted bodywork (decals dropped) so a Red Bull never reads as a Mercedes
        let mat = mesh.material;
        const ownLivery = liveryColor.toLowerCase() === OWN_LIVERY;
        // the Mercedes sponsor decals / numbers don't belong on another team's car
        if (!ghostMode && !ownLivery && mat && !Array.isArray(mat) && /decal|number|logo/i.test(mat.name)) return;
        if (!ghostMode && !ownLivery && mat && !Array.isArray(mat) && /paint/i.test(mat.name)) {
          mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(liveryColor), metalness: 0.35, roughness: 0.32 });
        }

        meshes.push({
          geometry: mesh.geometry,
          material: mat,
          basePos: worldPos,
          baseRot: worldEuler,
          baseScale: worldScale,
          explodeDir: dir,
        });
      }
    });

    // normalise the car to the length the scenes were laid out for
    const size = new THREE.Vector3();
    rootBox.getSize(size);
    const fit = TARGET_LENGTH / Math.max(size.x, size.z, 1e-3);
    return { meshes, fit };
  }, [scene, liveryColor, ghostMode]);

  const explodeDistance = explodeProgress * 2.2;

  return (
    <group position={position} rotation={rotation} scale={scale * parts.fit}>
      {parts.meshes.map((part, idx) => (
        <mesh
          key={idx}
          geometry={part.geometry}
          material={ghostMode ? ghostMaterial : part.material}
          position={[
            part.basePos.x + part.explodeDir.x * explodeDistance,
            part.basePos.y + part.explodeDir.y * explodeDistance,
            part.basePos.z + part.explodeDir.z * explodeDistance,
          ]}
          rotation={part.baseRot}
          scale={part.baseScale}
          castShadow={!ghostMode}
          receiveShadow={!ghostMode}
        />
      ))}
    </group>
  );
};

useGLTF.preload(staticFile("models/f1-car.glb"));
