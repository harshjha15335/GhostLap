import React, { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  SMAAEffect,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from "postprocessing";
import { N8AOPostPass } from "n8ao";

/**
 * Post stack for Remotion renders: AO → bloom → ACES → vignette → SMAA.
 *
 * @react-three/postprocessing's <EffectComposer> wires its passes in a passive effect, which runs
 * after Remotion's ThreeCanvas has already advanced and captured the frame, so stills came out
 * blank. This builds the composer synchronously and renders it from a priority-1 useFrame.
 */
export const PostStack: React.FC<{ ao?: boolean; aoRadius?: number; aoIntensity?: number }> = ({
  ao = true,
  aoRadius = 1.6,
  aoIntensity = 2.2,
}) => {
  const { gl, scene, camera, size } = useThree();

  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
    c.addPass(new RenderPass(scene, camera));
    if (ao) {
      const n8 = new N8AOPostPass(scene, camera, size.width, size.height);
      n8.configuration.aoRadius = aoRadius;
      n8.configuration.distanceFalloff = 0.6;
      n8.configuration.intensity = aoIntensity;
      n8.configuration.halfRes = false;
      n8.setQualityMode("High");
      c.addPass(n8);
    }
    c.addPass(
      new EffectPass(
        camera,
        new BloomEffect({ intensity: 0.3, luminanceThreshold: 1.0, mipmapBlur: true }),
        new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
        new VignetteEffect({ offset: 0.25, darkness: 0.45 }),
      ),
    );
    c.addPass(new EffectPass(camera, new SMAAEffect()));
    c.setSize(size.width, size.height);
    return c;
  }, [gl, scene, camera, size.width, size.height, ao, aoRadius, aoIntensity]);

  useLayoutEffect(() => () => composer.dispose(), [composer]);

  useFrame((_, delta) => {
    gl.autoClear = false;
    composer.render(delta);
  }, 1);

  return null;
};
