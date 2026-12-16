/**
 * @file: src/__tests__/theme/interactionSurface.test.ts
 * @description: Where a pointer lands in the ethereal scene.
 *
 * The effects used to be placed on the scene's floor plane, tens of units away and seen at a
 * grazing angle. A ripple there was a thin, pale ellipse about a hundred pixels wide and twenty
 * tall, in the lower part of the screen -- never under the cursor. The effect *happened* (the
 * draw calls doubled) and was invisible (the pixel difference was zero), which is the hardest
 * kind of bug to notice.
 *
 * These tests pin the property that was missing: the effect lands where the pointer is.
 */

import { PerspectiveCamera, Vector2 } from "three";
import { describe, expect, it } from "vitest";
import { FLOOR_HEIGHT, ndcFromClient, pointOnFloor } from "@/lib/interactionSurface";

/** The scene's camera: at (0, 2, 5), looking horizontally along -z. */
const camera = (): PerspectiveCamera => {
  const instance = new PerspectiveCamera(75, 1280 / 720, 0.1, 1000);
  instance.position.set(0, 2, 5);
  instance.updateMatrixWorld(true);
  return instance;
};

describe("ndcFromClient", () => {
  it("maps the canvas centre to the centre of the view", () => {
    const rect = { left: 0, top: 0, width: 1280, height: 720 };
    const ndc = ndcFromClient(640, 360, rect);

    expect(ndc.x).toBeCloseTo(0, 6);
    expect(ndc.y).toBeCloseTo(0, 6);
  });

  it("maps the corners to the corners of the view", () => {
    const rect = { left: 0, top: 0, width: 1280, height: 720 };

    expect(ndcFromClient(0, 0, rect).x).toBeCloseTo(-1, 6);
    expect(ndcFromClient(0, 0, rect).y).toBeCloseTo(1, 6);
    expect(ndcFromClient(1280, 720, rect).x).toBeCloseTo(1, 6);
    expect(ndcFromClient(1280, 720, rect).y).toBeCloseTo(-1, 6);
  });

  it("is relative to the canvas, not to the page", () => {
    const rect = { left: 100, top: 50, width: 1280, height: 720 };
    const ndc = ndcFromClient(100 + 640, 50 + 360, rect);

    expect(ndc.x).toBeCloseTo(0, 6);
    expect(ndc.y).toBeCloseTo(0, 6);
  });
});

describe("pointOnFloor", () => {
  it("meets the floor where the pointer's ray goes", () => {
    const point = pointOnFloor(camera(), new Vector2(0, -0.5));

    expect(point).not.toBeNull();
    expect(point?.y).toBeCloseTo(FLOOR_HEIGHT, 4);
  });

  it("is null for a pointer above the horizon", () => {
    // A click in the upper half of the page points upwards; there is no floor to meet.
    expect(pointOnFloor(camera(), new Vector2(0, 0.9))).toBeNull();
  });

  it("has no point where the ray leaves the floor's own extent", () => {
    /*
     * A ray just below the horizon travels a very long way before it reaches the floor, and the
     * floor ends. It used to be clamped to the edge, which put the wave at the horizon for any
     * click near the top of the page -- as far from the click as the field allows.
     */
    expect(pointOnFloor(camera(), new Vector2(0, -0.02))).toBeNull();
  });

  it("has a point where the ray does meet the floor", () => {
    const point = pointOnFloor(camera(), new Vector2(0, -0.5));

    expect(point).not.toBeNull();
    expect(Math.abs(point?.x ?? 0)).toBeLessThanOrEqual(18);
    expect(Math.abs(point?.z ?? 0)).toBeLessThanOrEqual(18);
  });
});
