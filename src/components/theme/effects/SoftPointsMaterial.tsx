"use client";

import type { ThreeElements } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { PointsMaterial } from "three";

type SoftPointsMaterialProps = Omit<ThreeElements["pointsMaterial"], "children">;

/**
 * A points material whose sprites are round.
 *
 * WebGL draws `gl.POINTS` as screen-aligned squares, so a plain `pointsMaterial` gives square
 * stars. drei's `PointMaterial` used to patch the fragment shader with a `gl_PointCoord` mask;
 * this is that mask, kept locally now that drei is gone. It is a shader patch rather than a
 * texture: no upload, no extra asset, and the edge is antialiased by `fwidth`.
 *
 * The mask is applied after `<opaque_fragment>`, where `gl_FragColor` already exists; the
 * tonemapping and colour-space chunks that follow in three's points shader stay untouched.
 */
export function createSoftPointsMaterial(): PointsMaterial {
  const material = new PointsMaterial();
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `#include <opaque_fragment>
      vec2 cxy = 2.0 * gl_PointCoord - 1.0;
      float r = dot(cxy, cxy);
      float delta = fwidth(r);
      float mask = 1.0 - smoothstep(1.0 - delta, 1.0 + delta, r);
      gl_FragColor = vec4(gl_FragColor.rgb, mask * gl_FragColor.a);`
    );
  };
  return material;
}

export function SoftPointsMaterial(props: SoftPointsMaterialProps) {
  const material = useMemo(() => createSoftPointsMaterial(), []);

  // The material is created here, so react-three-fiber does not own it and will not dispose it.
  useEffect(() => () => material.dispose(), [material]);

  return (
    <primitive
      object={material}
      attach="material"
      {...props}
    />
  );
}
