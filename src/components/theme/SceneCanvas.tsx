"use client";

import { Canvas, type CanvasProps, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { resolveFrameloop } from "@/lib/sceneFrameloop";

function ContextRecovery() {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const layer = canvas.closest("[data-scenic]");
    const lost = () => {
      canvas.style.visibility = "hidden";
      layer?.setAttribute("data-lost", "");
    };
    const restore = () => {
      canvas.style.visibility = "";
      layer?.removeAttribute("data-lost");
      invalidate();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restore);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restore);
      layer?.removeAttribute("data-lost");
    };
  }, [canvas, invalidate]);
  return null;
}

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
 * frameloop stops. ThemeBackground gates heavy scenes on low data.
 */
export function SceneCanvas({ frameloop, children, ...props }: CanvasProps) {
  const reduceMotion = usePrefersReducedMotion();
  const resolved = resolveFrameloop(frameloop, reduceMotion);

  return (
    <Canvas
      {...props}
      frameloop={resolved}
    >
      <ContextRecovery />
      {reduceMotion && <SceneWarmup />}
      {children}
    </Canvas>
  );
}
