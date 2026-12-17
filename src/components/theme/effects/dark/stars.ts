import { type Camera, Matrix4, Vector3 } from "three";

// Project once per press, including the current cloud rotation. Compare in CSS pixels.
export function pickStar(
  positions: Float32Array,
  matrix: Matrix4,
  width: number,
  height: number,
  x: number,
  y: number,
  radius: number
) {
  const point = new Vector3();
  let nearest = -1,
    depth = 1;
  for (let i = 0; i < positions.length; i += 3) {
    point.fromArray(positions, i).applyMatrix4(matrix);
    if (Math.abs(point.z) > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) continue;
    const d = Math.hypot(((1 + point.x) * width) / 2 - x, ((1 - point.y) * height) / 2 - y);
    if (d < radius) {
      nearest = i;
      radius = d;
      depth = point.z;
    }
  }
  return { index: nearest, depth };
}
export function projection(camera: Camera, world: Matrix4) {
  return new Matrix4()
    .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    .multiply(world);
}

// Convert a radial screen-space impulse back to each neighbour's own depth.
export function disturb(
  positions: Float32Array,
  moving: Map<number, Vector3>,
  matrix: Matrix4,
  source: number,
  aspect: number,
  radius: number,
  strength: number
) {
  const inverse = matrix.clone().invert();
  const centre = new Vector3().fromArray(positions, source).applyMatrix4(matrix);
  const p = new Vector3(),
    origin = new Vector3();
  for (let i = 0; i < positions.length; i += 3) {
    if (i === source) continue;
    origin.fromArray(positions, i);
    p.copy(origin).applyMatrix4(matrix);
    if (Math.abs(p.z) > 1) continue;
    const dx = p.x - centre.x,
      dy = p.y - centre.y;
    const distance = Math.hypot(dx * aspect, dy);
    if (!distance || distance >= radius) continue;
    const push = (strength * (1 - distance / radius)) / distance;
    p.x += dx * push;
    p.y += dy * push;
    const v = moving.get(i) ?? new Vector3();
    moving.set(i, v.add(p.applyMatrix4(inverse).sub(origin)).clampLength(0, 1.4));
  }
}
