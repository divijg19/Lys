/**
 * @file: src/components/theme/effects/FlowingPlane.tsx
 * @description: Renders the primary, non-interactive "Dream-Fabric" visual.
 * @update: This component is now purely visual. All interaction logic has been removed.
 */

"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { Color, type Mesh, type ShaderMaterial, type Texture, Vector3, Vector4 } from "three";
import { frameRateIndependentFactor } from "@/lib/motion";
import { createNoiseTexture } from "@/lib/noiseTexture";
import { shaderMaterial } from "@/lib/shaderMaterial";

const FlowingPlaneMaterial = shaderMaterial(
  {
    uTime: 0,
    uPrimary: new Color(0.8, 0.7, 0.9),
    uSecondary: new Color(0.7, 0.85, 0.9),
    uAccent: new Color(0.95, 0.75, 0.9),
    // Four ripple slots: xy = local position, z = start time, w = strength.
    uRipples: Array.from({ length: 4 }, () => new Vector4(0, 0, -100, 0)),
    uPointer: new Vector3(0, 0, 0),
    uPointerStrength: 0.0,
    uNoise: null,
  },
  `
    uniform float uTime;
    uniform vec4 uRipples[4];
    uniform vec3 uPointer;
    uniform float uPointerStrength;
    uniform sampler2D uNoise;
    varying float vDisplacement;
    varying float vPointer;
    varying float vRipple;
    varying vec2 vUv;
    varying vec3 vViewPosition;

    /*
     * The displacement, from a noise texture rather than from noise in the shader.
     *
     * It used to evaluate two octaves of simplex noise per vertex, per frame: the whole of the
     * mesh ran a noise evaluation twice, and the plane then had to be coarse to afford it -- at
     * 64 by 64 the detail octave's wavelength was covered by seven quads, and the field came out
     * softer than it should.
     *
     * The texture holds the same field, in the same four channels, with the same frequencies and
     * the same drift; the vertex shader does two lookups. The coordinates are scaled so that the
     * feature sizes are unchanged:
     *
     *   the old field's features were one cell wide in the noise's own space, so a cell was
     *   1 / frequency across the plane. The texture holds eight cells across a tile, so the
     *   lookup is scaled by 1 / 8 and the features land in the same place.
     */
    float noiseAt(vec2 point, float frequency, float drift, float scale) {
      vec2 uv = (point * frequency + uTime * drift) * scale;
      return texture2D(uNoise, uv).r * 2.0 - 1.0;
    }

    void main() {
      vUv = uv;
      vec3 pos = position;
      float baseNoise = noiseAt(pos.xy, 0.08, 0.02, 0.125) * 0.22;
      float detailNoise = texture2D(uNoise, (pos.xy * 0.22 + uTime * 0.06) * 0.125).g * 2.0 - 1.0;
      detailNoise *= 0.08;
      float totalNoise = baseNoise + detailNoise;
      /*
       * The ripples are waves in the same liquid, not rings floating in front of it.
       *
       * Each slot is a disturbance with an age; the wave travels slowly outwards and fades with
       * both distance and age. The flow noise above bends it, so it reads as the surface moving
       * rather than a decal. Branch-free: slots are always in the loop, and the live factor zeroes the dead ones.
       */
      float ripple = 0.0;
      for (int i = 0; i < 4; i++) {
        vec4 slot = uRipples[i];
        float age = uTime - slot.z;
        // The centre drifts as it ages, so the wave travels with the flow instead of being
        // pinned to the click point.
        vec2 drift = vec2(0.05, 0.02) * age;
        float d = distance(pos.xy, slot.xy + drift);
        float live = step(0.0, age) * step(age, 6.0) * step(0.001, slot.w);
        ripple += sin(d * 1.6 - age * 2.2) * exp(-d * 0.22) * exp(-age * 0.45) * live * slot.w;
      }

      // The cursor's local well: a soft, stationary lift that follows the pointer.
      float pointerDist = distance(pos.xy, uPointer.xy);
      float pointerWell = exp(-pointerDist * pointerDist * 0.05) * uPointerStrength;

      pos.z += totalNoise + ripple * 0.9 + pointerWell * 0.8;
      vDisplacement = pos.z;
      vPointer = pointerWell;
      vRipple = ripple;

      // Passed to the fragment shader so it can derive flat per-triangle normals.
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      vViewPosition = mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }`,
  `
    uniform float uTime;
    uniform vec3 uPrimary;
    uniform vec3 uSecondary;
    uniform vec3 uAccent;
    varying float vDisplacement;
    varying float vPointer;
    varying float vRipple;
    varying vec2 vUv;
    varying vec3 vViewPosition;
    void main() {
      float distToCenter = distance(vUv, vec2(0.5));
      float centerFade = smoothstep(0.85, 0.15, distToCenter);
      float edgeFade = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x)) *
                       smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));

      float flow = 0.5 + 0.5 * sin(uTime * 0.08 + vUv.x * 1.8 - vUv.y * 1.2 + vDisplacement * 5.0);
      vec3 base = mix(uPrimary, uSecondary, flow);
      float glow = smoothstep(-0.22, 0.28, vDisplacement) * 0.55 + 0.45;
      float glint = smoothstep(0.8, 1.0, flow) * 0.06;

      /*
       * Faceted shading without drawn triangles.
       *
       * Derivatives are constant across a triangle, so this normal is the triangle's own: the
       * surface shades flat, plane by plane, and the low-poly structure is visible through the
       * light rather than as outlines.
       */
      vec3 facetNormal = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
      vec3 lightDir = normalize(vec3(-0.35, 0.55, 0.8));
      float facetValue = 0.55 + 0.45 * abs(dot(facetNormal, lightDir));

      /*
       * The facets are high-frequency where the plane compresses towards the horizon, which
       * shimmers. Near the viewer they are the look; far away they fade back to a flat shade.
       */
      float viewDistance = length(vViewPosition);
      float facetFade = 1.0 - smoothstep(14.0, 32.0, viewDistance);
      float facet = mix(1.0, facetValue, facetFade);

      // Ripples carry light as well as displacement, so the wave reads on the surface.
      float rippleLight = smoothstep(0.0, 0.35, abs(vRipple));

      vec3 finalColor =
        (base * glow + uAccent * glint + uAccent * vPointer * 0.45 + uAccent * rippleLight * 0.25) *
        facet;

      /*
       * The alpha is deliberately low.
       *
       * The plane is a translucent quad seen at a grazing angle, where its noise-displaced
       * surface folds over itself in screen space, so the layers stack. A neutral colour stacks
       * into a faint wash; a chromatic one stacks into a saturated field, and the ethereal
       * background stopped being a near-white dreamscape and became a blue one.
       *
       * The CSS layers of this theme -- the radial washes that carry the pastel -- sit between
       * 0.12 and 0.22. This is the 3D half of the same field, and it has to land in the same
       * place: the stacking multiplies the per-fragment alpha several times over, so the value
       * here is a fraction of what the surface ends up showing.
       */
      // Dissolve into the background with distance instead of ending on a visible edge.
      float horizonFade = 1.0 - smoothstep(20.0, 38.0, viewDistance);
      float alpha =
        ((0.05 + 0.08 * centerFade) * edgeFade + vPointer * 0.02 + rippleLight * 0.03) * horizonFade;
      gl_FragColor = vec4(finalColor, alpha);
    }`
);

interface IFlowingPlaneMaterial extends ShaderMaterial {
  uniforms: {
    uTime: { value: number };
    uPrimary: { value: Color };
    uSecondary: { value: Color };
    uAccent: { value: Color };
    uRipples: { value: Vector4[] };
    uPointer: { value: Vector3 };
    uPointerStrength: { value: number };
    uNoise: { value: Texture | null };
  };
}

type FlowingPlaneProps = {
  primaryColor: Color;
  secondaryColor: Color;
  accentColor: Color;
  /** Latest pointer position on the liquid surface (the floor plane), in world space. */
  pointer: RefObject<Vector3>;
  /** Whether the pointer is over the page, so the well can ease in and out. */
  pointerActive: RefObject<boolean>;
  /** The last press, with a monotonically increasing id so repeats are distinguishable. */
  click: RefObject<{ point: Vector3; id: number } | null>;
};

export const FlowingPlane = ({
  primaryColor,
  secondaryColor,
  accentColor,
  pointer,
  pointerActive,
  click,
}: FlowingPlaneProps) => {
  const ref = useRef<IFlowingPlaneMaterial>(null);
  const meshRef = useRef<Mesh>(null);

  /*
   * The noise texture is generated once, when the plane mounts.
   *
   * It is a texture rather than noise in the shader because the field is sampled at a coordinate
   * that drifts: the noise has to be periodic, and a periodic field is far cheaper to look up
   * than to evaluate.
   */
  const noiseTexture = useMemo(() => createNoiseTexture(), []);

  const material = useMemo(() => {
    const mat = new FlowingPlaneMaterial();
    mat.uniforms.uPrimary.value = new Color(primaryColor);
    mat.uniforms.uSecondary.value = new Color(secondaryColor);
    mat.uniforms.uAccent.value = new Color(accentColor);
    mat.uniforms.uNoise.value = noiseTexture;
    return mat;
  }, [primaryColor, secondaryColor, accentColor, noiseTexture]);

  /*
   * The material is built here rather than declaratively, so react-three-fiber does not own it and
   * will not dispose of it. Every theme change used to build a new one and leave the old shader
   * program on the GPU.
   */
  useEffect(() => () => material.dispose(), [material]);

  const smoothedPointer = useRef(new Vector3());
  const localPoint = useRef(new Vector3());
  const pointerStrength = useRef(0);
  const seenClickId = useRef(0);
  const nextRippleSlot = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!ref.current || !meshRef.current) return;
    const now = clock.getElapsedTime();
    ref.current.uniforms.uTime.value = now;

    // Follow the cursor. The damping is expressed per second, so it feels the same at any
    // refresh rate.
    localPoint.current.copy(pointer.current);
    meshRef.current.worldToLocal(localPoint.current);
    smoothedPointer.current.lerp(localPoint.current, frameRateIndependentFactor(0.18, delta));
    // Ease the well in while the pointer is over the page and out when it leaves, rather than
    // snapping it on and leaving it stuck at the last position.
    const strengthTarget = pointerActive.current ? 1 : 0;
    pointerStrength.current +=
      (strengthTarget - pointerStrength.current) * frameRateIndependentFactor(0.12, delta);
    ref.current.uniforms.uPointer.value.copy(smoothedPointer.current);
    ref.current.uniforms.uPointerStrength.value = pointerStrength.current;

    // A press starts one ripple. Slots are a ring buffer: the fifth press overwrites the oldest.
    const clickEvent = click.current;
    if (clickEvent && clickEvent.id !== seenClickId.current) {
      seenClickId.current = clickEvent.id;
      localPoint.current.copy(clickEvent.point);
      meshRef.current.worldToLocal(localPoint.current);
      const slot = nextRippleSlot.current % 4;
      nextRippleSlot.current += 1;
      ref.current.uniforms.uRipples.value[slot].set(
        localPoint.current.x,
        localPoint.current.y,
        now,
        1
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2.1, 0, 0]}
      position={[0, -3, 0]}
    >
      {/*
       * 56 by 56 segments.
       *
       * Coarse enough that each triangle reads as a facet under the derivative-based normal,
       * fine enough to carry the detail octave (its wavelength is about 4.5 units, so there are
       * six quads per wavelength). The previous 128 by 128 was smooth-shaded, which is exactly
       * the look this replaces -- and it is four times the vertex work.
       */}
      <planeGeometry args={[40, 40, 56, 56]} />
      <primitive
        ref={ref}
        object={material}
        attach="material"
        transparent
      />
    </mesh>
  );
};
