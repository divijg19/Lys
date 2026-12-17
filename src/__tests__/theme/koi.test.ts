import { Vector3, Vector4 } from "three";
import { expect, it, vi } from "vitest";
import { Koi } from "@/components/theme/effects/ethereal/koi";

it.each(["wave", "cursor"])("steers away from a %s with bounded speed", (kind) => {
  const fish = new Koi(1),
    control = new Koi(1);
  const ripple = vi.fn();
  for (const k of [fish, control]) k.step(0.01, 3, 800, 600, ripple);
  const { x, y } = fish.pose;
  const pond = {
    cursor: { value: new Vector3(x - 0.05, y, kind === "cursor" ? 1 : 0) },
    waves: { value: kind === "wave" ? [new Vector4(x - 0.05, y, 0, 1)] : [] },
    time: { value: 0 },
  };
  for (let i = 0; i < 24; i++) {
    pond.time.value = i / 60;
    fish.step(1 / 60, 4, 800, 600, ripple, pond);
    control.step(1 / 60, 4, 800, 600, ripple);
    if (!i) expect(fish.hits(x, y, 800, 600)).toBe(true);
  }
  expect((fish.pose.x - control.pose.x) * 800).toBeGreaterThan(12);
  expect(Math.hypot((fish.pose.x - x) * 800, (fish.pose.y - y) * 600)).toBeLessThanOrEqual(42);
});

it.each([30, 120])("lands once then departs without another landing at %i Hz", (hz) => {
  const koi = new Koi(1),
    other = new Koi(2);
  const ripple = vi.fn();
  const advance = (seconds: number) => {
    for (let i = 0; i < hz * seconds; i++) koi.step(1 / hz, 4, 390, 844, ripple);
  };
  expect(koi.jump(ripple)).toBe(false);
  advance(1);
  expect(koi.hits(koi.pose.x, koi.pose.y, 390, 844)).toBe(true);
  expect(koi.jump(ripple)).toBe(true);
  expect(koi.jump(ripple)).toBe(false);
  advance(1.1);
  expect(ripple).toHaveBeenCalledTimes(2);
  expect(other.touched).toBe(false);
  expect(koi.jump(ripple)).toBe(true);
  advance(0.75);
  expect(koi.phase).toBe("orb");
  expect(koi.jump(ripple)).toBe(false);
  advance(5);
  expect(koi.phase).toBe("gone");
  expect(ripple).toHaveBeenCalledTimes(3);
  expect(koi.pose.x < 0 || koi.pose.x > 1).toBe(true);
  koi.reset();
  advance(1);
  koi.jump(ripple);
  expect(koi.phase).toBe("leap");
});
