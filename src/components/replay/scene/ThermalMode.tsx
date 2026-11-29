import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useReplayPrefs } from '../lib/prefs';
import { IRONBOW_GLSL } from '../lib/ironbow';

/**
 * Infrared look for the Race Lab: while the thermal view is on, every mesh in the scene wears a
 * thermal twin of its material (same maps / vertex & instance colours, so shapes and detail
 * stay readable) whose output is an ironbow heat colour:
 *   - world (track, terrain, buildings, sky): cold, a little warmer for dark surfaces
 *     (asphalt soaks up sun) than for light ones (white lines, kerbs, sky)
 *   - cars (meshes under an object with userData.thermal === 'car'): warm bodywork with a hot
 *     engine cover / exhaust zone at the rear
 *   - meshes with userData.thermal === 'own' (the tyre heat overlays) keep their material
 * Twins are cached per original material and the originals restored when it is turned off.
 * New meshes (models that stream in later) are picked up by a re-scan every second.
 */
type Kind = 'world' | 'car';

const twins = new WeakMap<THREE.Material, { world?: THREE.Material; car?: THREE.Material }>();

function makeTwin(src: THREE.Material, kind: Kind): THREE.Material {
  const m = src.clone();
  // the thermal image is emissive: lighting and fog must not tint it
  (m as THREE.MeshBasicMaterial).fog = false;
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vThermObj;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vThermObj = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `varying vec3 vThermObj;\n${IRONBOW_GLSL}\nvoid main() {`)
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        // perceived brightness (scene colours are linear): light surfaces read cold, dark ones warm
        float lum = pow(clamp(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0), 0.45);
        ${
          kind === 'car'
            ? `// bodywork warm; engine cover / exhaust (rear, upper) hot; brakes near the axles
        float rear = exp(-pow((vThermObj.z + 1.25) / 0.75, 2.0)) * smoothstep(0.25, 0.7, vThermObj.y);
        float exhaust = exp(-pow((vThermObj.z + 2.1) / 0.35, 2.0)) * exp(-pow(vThermObj.y - 0.55, 2.0) / 0.03);
        float heat = 0.44 + 0.06 * (1.0 - lum) + 0.2 * rear + 0.3 * exhaust;`
            : `float heat = 0.03 + 0.27 * (1.0 - lum);`
        }
        gl_FragColor = vec4(ironbow(heat), gl_FragColor.a);`,
      );
  };
  m.customProgramCacheKey = () => `thermal-${kind}-${src.customProgramCacheKey?.() ?? ''}-${src.type}`;
  m.userData.thermalTwin = true;
  return m;
}

function twinFor(src: THREE.Material, kind: Kind): THREE.Material {
  let t = twins.get(src);
  if (!t) twins.set(src, (t = {}));
  return (t[kind] ??= makeTwin(src, kind));
}

/** patchable: built-in materials that end in <dithering_fragment> (not custom ShaderMaterials) */
const patchable = (m: THREE.Material) =>
  !m.userData.thermalTwin && !(m as THREE.ShaderMaterial).isShaderMaterial && 'color' in m && m.visible !== false;

function kindOf(o: THREE.Object3D): Kind | 'own' | 'skip' {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) {
    const t = p.userData.thermal;
    if (t === 'own' || t === 'skip') return t;
    if (t === 'car') return 'car';
  }
  return 'world';
}

export function ThermalMode() {
  const on = useReplayPrefs((s) => s.thermal);
  const { scene } = useThree();
  const saved = useRef(new Map<THREE.Mesh, THREE.Material | THREE.Material[]>());
  const bg = useRef<{ background: THREE.Scene['background']; fog: THREE.Scene['fog'] } | null>(null);
  const tick = useRef(1);

  const apply = () => {
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || saved.current.has(mesh)) return;
      const kind = kindOf(mesh);
      if (kind === 'own') return;
      if (kind === 'skip' || (mesh.material as THREE.ShaderMaterial)?.isShaderMaterial) {
        // custom shader effects (airflow, water, sky…) have no thermal twin: hide them
        saved.current.set(mesh, mesh.material);
        mesh.userData.thermalHidden = mesh.visible;
        mesh.visible = false;
        return;
      }
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (!mats.every(patchable)) return;
      saved.current.set(mesh, mesh.material);
      mesh.material = Array.isArray(mesh.material) ? mats.map((m) => twinFor(m, kind)) : twinFor(mats[0], kind);
    });
  };

  const restore = () => {
    saved.current.forEach((mat, mesh) => {
      if ('thermalHidden' in mesh.userData) {
        mesh.visible = mesh.userData.thermalHidden;
        delete mesh.userData.thermalHidden;
      } else mesh.material = mat;
    });
    saved.current.clear();
  };

  useEffect(() => {
    if (!on) return;
    bg.current = { background: scene.background, fog: scene.fog };
    scene.background = new THREE.Color('#05010C');
    scene.fog = null;
    apply();
    return () => {
      restore();
      if (bg.current) {
        scene.background = bg.current.background;
        scene.fog = bg.current.fog;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, scene]);

  // models stream in (circuit GLBs, LODs): pick new meshes up about once a second
  useFrame((_, dt) => {
    if (!on) return;
    tick.current -= dt;
    if (tick.current > 0) return;
    tick.current = 1;
    apply();
    // sky / environment components may reassign the background
    if (!(scene.background instanceof THREE.Color) || scene.background.getHex() !== 0x05010c) scene.background = new THREE.Color('#05010C');
    scene.fog = null;
  });

  return null;
}
