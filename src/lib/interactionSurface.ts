/**
 * @file: src/lib/interactionSurface.ts
 * @description: Where a pointer lands in the ethereal scene.
 *
 * The effects live on the liquid surface -- the scene's floor plane -- because that is the
 * geometry they disturb. Intersecting the pointer's ray with the floor gives the point in world
 * space; the plane's shader then works in its own local space (see FlowingPlane).
 *
 * The earlier camera-facing billboard is gone: it put rings in front of the liquid instead of
 * in it, and nothing consumed it any more.
 */

import { type PerspectiveCamera, Vector2, Vector3 } from "three";

/** The height of the floor plane the scene's waves are drawn on. */
export const FLOOR_HEIGHT = -3;

/** The half-extent of the floor plane; points outside it are pulled in. */
const FLOOR_EXTENT = 18;

/**
 * Convert a client-space pointer position into normalised device coordinates.
 *
 * `rect` is the canvas' own bounding rectangle, so the coordinates are relative to the canvas
 * rather than to whatever element the pointer happened to be over.
 */
export function ndcFromClient(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number }
): Vector2 {
  if (rect.width === 0 || rect.height === 0) return new Vector2(0, 0);

  return new Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1
  );
}

/**
 * The point where the pointer's ray meets the floor plane, for the wave that spreads away.
 *
 * Returns `null` when the ray never reaches the floor -- a click above the horizon points
 * upwards, and there is nothing to intersect -- and `null` when it reaches the floor beyond the
 * plane's own extent.
 *
 * It used to clamp the point to the plane's edge instead, which put the wave at the horizon for
 * any click near the top of the page: the wave appeared as far from the click as the field
 * allows, which is not what "the click made a wave here" should mean.
 */
// Scratch vectors: this runs for every pointer move, and the scene is single-threaded.
const forward = new Vector3();
const right = new Vector3();
const trueUp = new Vector3();
const direction = new Vector3();
const UP = new Vector3(0, 1, 0);

export function pointOnFloor(
  camera: PerspectiveCamera,
  ndc: Vector2,
  floorHeight: number = FLOOR_HEIGHT,
  extent: number = FLOOR_EXTENT
): Vector3 | null {
  camera.getWorldDirection(forward);

  // Build the ray through the pointer. The camera's own axes give the basis.
  right.crossVectors(forward, UP).normalize();
  trueUp.crossVectors(right, forward).normalize();

  const halfHeight = Math.tan((camera.fov * Math.PI) / 360);
  const halfWidth = halfHeight * camera.aspect;

  direction
    .copy(forward)
    .addScaledVector(right, ndc.x * halfWidth)
    .addScaledVector(trueUp, ndc.y * halfHeight)
    .normalize();

  if (Math.abs(direction.y) < 1e-6) return null;

  const distance = (floorHeight - camera.position.y) / direction.y;
  if (!Number.isFinite(distance) || distance <= 0) return null;

  const point = camera.position.clone().addScaledVector(direction, distance);

  // Beyond the plane's own extent there is no field to disturb.
  if (Math.abs(point.x) > extent || Math.abs(point.z) > extent) return null;

  point.y = floorHeight;
  return point;
}
