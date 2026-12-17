import {
  Box2,
  type Camera,
  type Group,
  type InstancedMesh,
  Matrix4,
  type Mesh,
  Vector2,
  Vector3,
} from "three";
import { createPRNG, seedHash } from "@/lib/utils";
import { impact } from "./journey";

export type Target = {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  range: number;
  scale: Vector3;
  speed: number;
};

// The scene is frozen. Project actual hull and shard vertices once per layout,
// so inspection never needs to raycast or wake the renderer on mouse moves.
export function survey(
  camera: Camera,
  ship: Group,
  field: InstancedMesh,
  shards: { speed: number }[],
  width: number,
  height: number
) {
  camera.updateMatrixWorld();
  ship.updateMatrixWorld();
  const targets: Target[] = [];
  const matrix = new Matrix4(),
    point = new Vector3(),
    pixel = new Vector2(),
    bounds = new Box2();
  for (let id = -1; id < field.count; id++) {
    const hull = ship.children[0] as Mesh;
    if (id < 0) matrix.copy(hull.matrixWorld);
    else field.getMatrixAt(id, matrix);
    const range = point.setFromMatrixPosition(matrix).distanceTo(camera.position);
    point.project(camera);
    if (range > 67 || Math.abs(point.z) > 1 || Math.abs(point.x) > 1.1 || Math.abs(point.y) > 1.1)
      continue;
    const vertices = (id < 0 ? hull : field).geometry.attributes.position;
    bounds.makeEmpty();
    for (let j = 0; j < vertices.count; j++) {
      point.fromBufferAttribute(vertices, j).applyMatrix4(matrix).project(camera);
      bounds.expandByPoint(pixel.set(((1 + point.x) * width) / 2, ((1 - point.y) * height) / 2));
    }
    const { x, y } = bounds.getCenter(pixel);
    const size = bounds.getSize(pixel);
    if (x < 0 || y < 0 || x > width || y > height || Math.max(size.x, size.y) < 2) continue;
    targets.push({
      id,
      x,
      y,
      width: size.x,
      height: size.y,
      range,
      scale: new Vector3().setFromMatrixScale(matrix),
      speed: shards[id]?.speed ?? 0,
    });
  }
  return targets.sort((a, b) => (a.id < 0 ? -1 : b.id < 0 ? 1 : a.range - b.range));
}

export function pick(targets: Target[], x: number, y: number, tolerance: number) {
  let nearest: Target | undefined;
  for (const target of targets) {
    const dx = Math.max(0, Math.abs(target.x - x) - target.width / 2);
    const dy = Math.max(0, Math.abs(target.y - y) - target.height / 2);
    const gap = Math.hypot(dx, dy);
    if (gap < tolerance) {
      nearest = target;
      tolerance = gap;
    }
  }
  return nearest;
}

// Fictional spectrometer library: density (kg/m³), emission lines and field notes.
const spectra = [
  [
    "Cryoglass",
    920,
    "Core temp",
    180,
    "K",
    "Frost is growing on the sunward face.",
    "Air pockets hold a second, smaller sky.",
  ],
  [
    "Ferric basalt",
    3200,
    "Flux",
    650,
    "µT",
    "Magnetic north points to the vessel.",
    "The outer crust cooled before the core formed.",
  ],
  [
    "Lunar feldspar",
    2670,
    "Surface age",
    4500,
    "Myr",
    "A dust layer preserves the shape of the blast.",
    "A buried seam reflects the pilot’s beacon.",
  ],
  [
    "Iridium lace",
    22560,
    "Conductivity",
    21,
    "MS/m",
    "A conductive thread bridges two fractures.",
    "The lattice repeats the geometry of the hull.",
  ],
  [
    "Opal matrix",
    2100,
    "Light delay",
    8750,
    "ms",
    "Trapped light repeats the last second of flight.",
    "Each facet shows a different phase of impact.",
  ],
  [
    "Carbon foam",
    160,
    "Porosity",
    98,
    "%",
    "The pores contain a trace of cabin air.",
    "A pressure wave is still crossing the interior.",
  ],
  [
    "Null crystal",
    42,
    "Time offset",
    -8750,
    "ms",
    "The return signal precedes the scan.",
    "No reflection. The image is a transmission.",
  ],
] as const;

export function reading(target: Target) {
  const { id, range, scale, speed } = target;
  const distance = `${range.toFixed(2)} m`;
  if (id < 0)
    return {
      title: "LYS–01",
      kind: "Survey vessel",
      rows: {
        Range: distance,
        "Flight time": `${impact} s`,
        "Last velocity": "4.00 m/s",
        Transponder: "Carrier locked",
      },
      note: "Flight recorder intact. The final frame contains two copies of this vessel.",
    };
  const rng = createPRNG(seedHash(`spectrum:${id}`));
  const [kind, density, label, limit, unit, a, b] = spectra[Math.floor(rng() * spectra.length)];
  const peak = Math.round(385 + rng() * 355);
  const lines = Array.from({ length: 22 }, () => rng());
  // Volume of a regular unit-circumradius icosahedron under nonuniform scale.
  const mass = 2.53615 * scale.x * scale.y * scale.z * density;
  return {
    title: `Fragment ${String(id + 1).padStart(3, "0")}`,
    kind,
    peak,
    lines,
    rows: {
      Range: distance,
      "Est. mass": `${mass.toFixed(2)} kg`,
      "Prior orbit": `${((2 * Math.PI) / (speed * 60)).toFixed(1)} s`,
      [label]: `${(limit * (0.55 + 0.45 * rng())).toFixed(1)} ${unit}`,
      "Spectral peak": `${peak} nm`,
    },
    note: rng() < 0.5 ? a : b,
  };
}
