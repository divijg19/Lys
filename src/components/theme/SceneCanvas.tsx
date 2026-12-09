"use client";

import { Canvas, type CanvasProps, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { resolveFrameloop } from "@/lib/sceneFrameloop";

/**
 * Renders a few frames after mount in demand mode.
 *
 * Async assets, shader compilation and the first camera update are not all ready on the very
 * first frame; without this a frozen scene can settle mid-setup. Each frame asks for the next,
 * and then it stops for good.
 */
function SceneWarmup({ frames = 10 }: { frames?: number }) {
  const invalidate = useThree((state) => state.invalidate);
  const remaining = useRef(frames);

  useEffect(() => {
    remaining.current = frames;
    invalidate();
  }, [frames, invalidate]);

  useFrame(() => {
    if (remaining.current <= 0) return;
    remaining.current -= 1;
    invalidate();
  });

  return null;
}

/**
 * The scene canvas used by every theme.
 *
 * It is the single place where reduced motion is honoured for 3D content: the scene keeps
 * rendering (a static frame is not motion) instead of being replaced by a CSS fallback, and the
 * frameloop stops. Low-data handling stays with the scenes that need it.
 */
export function SceneCanvas({ frameloop, children, ...props }: CanvasProps) {
  const reduceMotion = usePrefersReducedMotion();
  const resolved = resolveFrameloop(frameloop, reduceMotion);

  return (
    <Canvas
      {...props}
      frameloop={resolved}
    >
      {reduceMotion && <SceneWarmup />}
      {children}
    </Canvas>
  );
}
