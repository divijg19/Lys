"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { type PerspectiveCamera, Vector3 } from "three";
import { ndcFromClient, pointOnCameraSurface, pointOnFloor } from "@/lib/interactionSurface";

export type PointerSample = { surface: Vector3; floor: Vector3 | null };
export type PointerPhase = "move" | "press";

/**
 * Where the pointer is, in scene space, for a background scene.
 *
 * The scene is a layer behind the page, so the canvas never receives pointer events (measured:
 * it was the hit target at 0 of 544 sampled points). The listeners therefore live on `window`,
 * and every position is projected through the scene's own camera onto the surface that faces
 * it -- the surface where the effects actually appear under the cursor.
 *
 * The returned refs are updated at most once per animation frame for moves, and immediately for
 * presses. Nothing goes through React state: a pointer that re-rendered the scene 60 times a
 * second would defeat the point.
 */
export function usePointerSurface({
  enabled,
  onSample,
}: {
  enabled: boolean;
  onSample?: (sample: PointerSample, phase: PointerPhase) => void;
}) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const surfaceRef = useRef(new Vector3());
  const floorRef = useRef<Vector3 | null>(null);
  // Whether the pointer is currently over the page; consumers ease effects in and out with it.
  const activeRef = useRef(false);
  const onSampleRef = useRef(onSample);

  // Keep the latest callback without re-running the listener effect.
  useEffect(() => {
    onSampleRef.current = onSample;
  });

  useEffect(() => {
    if (!enabled) return;

    const project = (clientX: number, clientY: number): PointerSample => {
      const rect = gl.domElement.getBoundingClientRect();
      const ndc = ndcFromClient(clientX, clientY, rect);
      // The scene's canvas is created with a perspective camera; the store's type is a union.
      const perspective = camera as PerspectiveCamera;
      const surface = pointOnCameraSurface(perspective, ndc);
      const floor = pointOnFloor(perspective, ndc);
      surfaceRef.current.copy(surface);
      floorRef.current = floor;
      return { surface, floor };
    };

    // Seed at the viewport centre so the plane has a target before the first move.
    project(window.innerWidth / 2, window.innerHeight / 2);

    let pending: { x: number; y: number } | null = null;
    let frame = 0;

    const flush = () => {
      frame = 0;
      if (!pending) return;
      const { x, y } = pending;
      pending = null;
      onSampleRef.current?.(project(x, y), "move");
    };

    const isControl = (target: EventTarget | null): boolean =>
      target instanceof Element &&
      target.closest("a, button, input, textarea, select, [role='button']") !== null;

    const onMove = (event: PointerEvent) => {
      activeRef.current = true;
      pending = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(flush);
    };

    const onLeave = (event: PointerEvent) => {
      // `relatedTarget === null` means the pointer left the document, not just an element.
      if (event.relatedTarget === null) activeRef.current = false;
    };

    const onPress = (event: PointerEvent) => {
      if (event.button !== 0 || isControl(event.target)) return;
      onSampleRef.current?.(project(event.clientX, event.clientY), "press");
    };

    document.documentElement.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onPress, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onPress);
    };
  }, [camera, enabled, gl]);

  return { surface: surfaceRef, floor: floorRef, active: activeRef };
}
