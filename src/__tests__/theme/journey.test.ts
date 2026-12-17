import { describe, expect, it } from "vitest";
import { bridge, buildCity, surface } from "@/components/theme/effects/cyberpunk/city";
import {
  advance,
  distance,
  journey,
  pose,
  reveal,
} from "@/components/theme/effects/cyberpunk/journey";
import { adaptiveQuality, quality } from "@/components/theme/quality";

describe("Night City", () => {
  it("holds the view through Contact and clears the terrace rail at the end", () => {
    const page = journey("/", [48, 768, 1510, 2788, 5308, 6130, 6342], 7732, 800);
    expect(reveal(page(5900))).toBe(0);
    const end = pose(page(6932));
    expect(end.pitch).toBeGreaterThan(0);
    expect(end.y).toBeCloseTo(2.6);
    expect(reveal(page(6932))).toBeCloseTo(1);
    expect(page(6342)).toBeGreaterThan(page(5900));
  });
  it("keeps the harbor beyond the terrace, finite and within the geometry budget", () => {
    const harbor = buildCity(true);
    expect(harbor.every(Number.isFinite)).toBe(true);
    expect(((harbor.length + buildCity().length) / 9) * 12).toBeLessThan(27000);
    for (let i = 0; i < harbor.length; i += 9) {
      expect(-harbor[i + 2] - harbor[i + 5] / 2).toBeGreaterThan(distance);
    }
  });
  it("keeps seeded harbor parcels separate and signs within host facades", () => {
    const data = buildCity(true);
    const towers = [];
    const signs = [];
    for (let i = 0; i < data.length; i += 9) {
      const [x, y, z, w, h, d, kind] = data.subarray(i, i + 7);
      if (kind === surface.windows && Math.abs(y - h / 2 + 42) < 0.001)
        towers.push({ x, y, z, w, h, d });
      if (kind === surface.advert) signs.push({ x, y, z, w, h, d });
    }
    expect(towers.length).toBeGreaterThan(100);
    expect(signs.length).toBeGreaterThanOrEqual(6);
    for (const [index, tower] of towers.entries()) {
      expect(
        towers
          .slice(index + 1)
          .some(
            (other) =>
              Math.abs(tower.x - other.x) * 2 < tower.w + other.w &&
              Math.abs(tower.z - other.z) * 2 < tower.d + other.d
          )
      ).toBe(false);
    }
    for (const sign of signs) {
      const gap = -sign.z - distance;
      expect(gap).toBeGreaterThan(50);
      expect(sign.w / gap).toBeLessThan(0.056);
      expect(
        towers.some(
          (t) =>
            t.x === sign.x &&
            t.w > sign.w &&
            sign.y + sign.h / 2 < t.y + t.h / 2 &&
            Math.abs(t.z + t.d / 2 - sign.z) < 0.1
        )
      ).toBe(true);
    }
  });
  it("bounds fill rate and resists oscillation after a slow stretch", () => {
    const sample = adaptiveQuality();
    expect(sample(0.1)).toBe(2);
    expect(sample(1 / 60)).toBe(2);
    for (let i = 0; i < 12; i++) sample(1 / 30);
    expect(sample(1 / 60)).toBe(1);
    for (let i = 0; i < 150; i++) sample(1 / 60);
    expect(sample(1 / 60)).toBe(1);
    for (let i = 0; i < 240; i++) sample(1 / 60);
    expect(sample(1 / 60)).toBe(2);
    const high = quality(3, 3840, 2160, 2);
    expect(high.dpr ** 2 * 3840 * 2160).toBeLessThanOrEqual(2400001);
    expect(quality(3, 390, 844, 3).drops).toBeLessThan(high.drops);
    for (let i = 0; i < 4; i++) sample(0.15, false);
    const stalled = quality(sample(0.15), 1280, 800, 2);
    expect(stalled.idle).toBe(0);
    expect(stalled.drops).toBe(0);
  });
  it("follows section layout, clamps overscroll and reaches the overlook on short pages", () => {
    for (const extra of [0, 1700]) {
      const map = journey(
        "/",
        [48, 768, 1510, 2788, 5308 + extra, 6130 + extra, 6342 + extra],
        6964 + extra,
        800
      );
      expect(map(-40)).toBe(0);
      expect(map(5308 + extra - 416)).toBeCloseTo(0.65);
      expect(map(6164 + extra)).toBe(1);
      expect(map(8000 + extra)).toBe(1);
      for (let y = 0; y < 6164 + extra; y += 10) expect(map(y + 10)).toBeGreaterThan(map(y));
    }
    expect(journey("/", [], 700, 800)(0)).toBe(0);
    expect(journey("/projects/demo", [], 5000, 800)(0)).toBe(
      journey("/projects/demo", [], 5000, 800)(3400)
    );
  });
  it("settles equally at 60 and 144 Hz and snaps on history jumps", () => {
    const travel = (fps: number) => {
      let t = 0;
      for (let i = 0; i < fps / 6; i++) t = advance(t, 0.05, 1 / fps);
      return t;
    };
    expect(travel(60)).toBeCloseTo(travel(144), 6);
    expect(advance(0, 0.94, 1 / 60)).toBe(0.94);
  });
  it("keeps the path clear through the same city in both directions", () => {
    const blocks = buildCity();
    expect(blocks).toEqual(buildCity());
    expect(pose((bridge - 2.5) / distance).y).toBeLessThan(8.6);
    for (let i = 0; i <= 500; i++) {
      const { x, y, z } = pose(i / 500);
      for (let j = 0; j < blocks.length; j += 9) {
        if (
          Math.abs(x - blocks[j]) <= blocks[j + 3] / 2 + 0.4 &&
          Math.abs(z - blocks[j + 2]) <= blocks[j + 5] / 2 + 0.4
        )
          expect(Math.abs(y - blocks[j + 1])).toBeGreaterThan(blocks[j + 4] / 2 + 0.4);
      }
    }
  });
});
