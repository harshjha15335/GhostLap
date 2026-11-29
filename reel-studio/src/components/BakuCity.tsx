import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { staticFile } from "remotion";
import * as THREE from "three";

/**
 * Real Baku around the City Circuit: every building on its OpenStreetMap footprint at its real
 * height, the Old City wall, Seaside Boulevard, parks, streets, trees and the Caspian, plus the
 * Flame Towers and the Maiden Tower at their real spots. Built by scripts/circuits/baku/ in the
 * same frame as the circuit points in public/data/2026/races/baku.json (credits in
 * public/models/CREDITS-baku.md).
 *
 * Put it inside the <ThreeCanvas> next to the track, with the same `scale` the track uses. It has
 * no road surface on the circuit itself: draw the track on top as before.
 */
export const BakuCity: React.FC<{ scale?: number; shadows?: boolean }> = ({ scale = 1, shadows = false }) => {
  const { scene } = useGLTF(staticFile("models/baku-city.glb"));

  const city = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = shadows;
      m.receiveShadow = shadows;
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) std.map.anisotropy = 4;
        // landmark textures with cut-outs: test alpha instead of sorting it
        if (std.transparent && std.alphaTest === 0) {
          std.alphaTest = 0.5;
          std.transparent = false;
        }
        std.side = THREE.DoubleSide;
      }
    });
    return root;
  }, [scene, shadows]);

  return (
    <group scale={scale}>
      <hemisphereLight args={["#e8f2ff", "#8a7d62", 0.6]} />
      <primitive object={city} />
    </group>
  );
};

useGLTF.preload(staticFile("models/baku-city.glb"));
