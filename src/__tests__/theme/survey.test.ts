import { Vector3 } from "three";
import { expect, it } from "vitest";
import { pick, reading } from "@/components/theme/effects/light/survey";

const shard = {
  id: 12,
  x: 100,
  y: 200,
  width: 6,
  height: 12,
  range: 14,
  scale: new Vector3(0.2, 0.6, 0.13),
  speed: 0.0005,
};

it("keeps fragment chemistry stable across views but measures geometry and range", () => {
  const a = reading(shard);
  const b = reading({ ...shard, range: 28, scale: shard.scale.clone().multiplyScalar(2) });
  expect(a.kind).toBe(b.kind);
  expect(a.lines).toEqual(b.lines);
  expect(a.rows.Range).not.toBe(b.rows.Range);
  expect(Number.parseFloat(b.rows["Est. mass"] ?? "")).toBeCloseTo(
    8 * Number.parseFloat(a.rows["Est. mass"] ?? ""),
    0
  );
  const samples = Array.from({ length: 80 }, (_, id) => reading({ ...shard, id }));
  expect(new Set(samples.map((s) => s.kind)).size).toBeGreaterThan(5);
  expect(new Set(samples.map((s) => s.note)).size).toBeGreaterThan(10);
});
it("prefers the object under the pointer to a nearby touch candidate", () => {
  const near = { ...shard, x: 112, id: 1 };
  expect(pick([near, shard], 100, 200, 22)).toBe(shard);
  expect(pick([near, shard], 100, 225, 6)).toBeUndefined();
});
