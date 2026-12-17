import { Matrix4, PerspectiveCamera } from "three";
import { expect, it } from "vitest";
import { disturb, pickStar, projection } from "@/components/theme/effects/dark/stars";

it("pushes nearby stars outwards and leaves distant stars alone", () => {
  const points = new Float32Array([0, 0, 0, 0.05, 0, 0, -0.1, 0, 0, 0.21, 0, 0]);
  const velocities = new Map();
  disturb(points, velocities, new Matrix4(), 0, 1, 0.2, 1);
  expect([...velocities.keys()]).toEqual([3, 6]);
  expect(velocities.get(3).x).toBeCloseTo(0.75);
  expect(velocities.get(6).x).toBeCloseTo(-0.5);
});

it("picks by screen distance after rotation and excludes stars behind the observer", () => {
  const camera = new PerspectiveCamera(90, 2, 0.1, 100);
  const stars = new Float32Array([0, 0, 2, 0, -1, -2, 0, -1.1, -2]);
  const matrix = projection(camera, new Matrix4().makeRotationZ(Math.PI / 2));
  expect(pickStar(stars, matrix, 800, 400, 500, 200, 8).index).toBe(3);
  expect(pickStar(stars, matrix, 800, 400, 510, 200, 8).index).toBe(6);
  expect(pickStar(stars, matrix, 800, 400, 400, 200, 20).index).toBe(-1);
});
