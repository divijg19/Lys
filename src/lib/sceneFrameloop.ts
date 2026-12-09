import type { CanvasProps } from "@react-three/fiber";

/**
 * The frameloop a scene should use.
 *
 * A reduced-motion visitor still gets the scene, just as a still image: an `always` loop is
 * downgraded to `demand`, which renders only when something asks it to. Loops that already
 * render on demand (or never) are left alone.
 */
export function resolveFrameloop(
  requested: CanvasProps["frameloop"],
  reduceMotion: boolean
): NonNullable<CanvasProps["frameloop"]> {
  if (reduceMotion && (requested === undefined || requested === "always")) return "demand";
  return requested ?? "always";
}
