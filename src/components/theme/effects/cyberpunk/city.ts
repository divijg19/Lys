import { createPRNG, seedHash } from "@/lib/utils";
import { distance } from "./journey";

// All dimensions in metres. Positive station numbers run down the street (-Z).
// Material codes are consumed by the building shader.
export const surface = {
  wall: 0,
  windows: 1,
  strip: 2,
  sign: 3,
  glass: 4,
  rail: 5,
  beacon: 6,
  train: 7,
} as const;
export const bridge = 39;
export const lamps = [
  { at: 5, side: -1, bottom: 16, hue: 0 },
  { at: 17, side: 1, bottom: 13, hue: 1 },
  { at: 28, side: -1, bottom: 9, hue: 2 },
  { at: 48, side: 1, bottom: 3, hue: 0 },
  { at: 59, side: -1, bottom: 2, hue: 2 },
  { at: 71, side: 1, bottom: 1.8, hue: 1 },
  { at: 78, side: -1, bottom: 1.5, hue: 0 },
  { at: 84, side: 1, bottom: 2, hue: 2 },
  { at: 91, side: -1, bottom: 2, hue: 1 },
  { at: 98, side: 1, bottom: 2.3, hue: 0 },
];
export const lampX = 4.1;

export function buildCity() {
  const random = createPRNG(seedHash("cyberpunk:alley:v1"));
  const blocks: number[][] = [];
  const { wall, windows, strip, sign, glass, rail, beacon } = surface;
  function box(
    x: number,
    bottom: number,
    at: number,
    w: number,
    h: number,
    d: number,
    kind: number = wall,
    hue = 0
  ) {
    blocks.push([x, bottom + h / 2, -at, w, h, d, kind, hue, random()]);
  }

  // The split crown stays visible above the street, then reappears across the bay.
  box(-10, -36, 194, 16, 64, 15, windows);
  for (const x of [-15, -5]) {
    box(x, 28, 194, 6, 12, 14, windows);
    box(x, 40, 194, 0.35, 5, 0.35);
    box(x, 45, 194, 0.65, 0.65, 0.65, beacon, 2);
    box(x, 3, 186.35, 0.4, 36, 0.2, strip, 2);
  }
  for (let i = 0; i < 116; i++) {
    const x = (random() - 0.5) * 390;
    const at = 136 + random() * 165;
    if (Math.abs(x + 10) < 21 && at < 218) continue;
    const h = 32 + random() * (at > 215 ? 81 : 51);
    const w = 6 + random() * 13;
    box(x, -52, at, w, h, 10, windows);
    box(x, h - 52, at, w * 0.65, 4, 7, windows);
    if (i % 4 === 0) box(x, h - 48, at, 0.55, 0.6, 0.55, beacon, 1);
  }

  for (const side of [-1, 1]) {
    // A second row closes gaps between foreground buildings.
    for (let i = 0; i < 15; i++) {
      const x = side * (17 + random() * 6);
      const h = 22 + random() * 48;
      box(x, -12, i * 9, 12, h + 12, 10, windows);
      box(x, h, i * 9, 7, 4, 7);
      box(x, h + 4, i * 9, 0.22, 6, 0.22);
      box(x, h + 10, i * 9, 0.32, 0.32, 0.32, beacon, 1);
    }
    let start = -5;
    while (start < 99) {
      const length = Math.min(103 - start, 6 + random() * 6);
      const at = start + length / 2;
      const edge = 5.2 + random() * 1.35;
      const x = side * (edge + 4);
      const h = at < 35 ? 21 + random() * 15 : 10 + random() * 15;
      const shop = at > 63 && at < 97;
      box(x, 0, at, 8, h, length, windows);
      box(x, h, at, 8.3, 0.32, length + 0.2);
      box(x, h + 0.32, at, 5, 2 + random() * 4, length * 0.68, windows);
      box(x, h + 0.32, start + 1, 1.6, 1.1, 1.4);
      box(side * edge, 0, at, 0.25, 3.5, length, shop ? glass : wall, side === 1 ? 2 : 0);
      box(side * (edge - 0.5), 3.5, at, 1.3, 0.23, length);
      box(side * (edge - 1.1), 3.48, at, 0.07, 0.07, length * 0.9, strip, shop ? 2 : 0);
      // Service risers, horizontal galleries and projecting utility cabinets.
      for (const offset of [0.2, 0.52]) box(side * (edge - 0.15), 0, start + offset, 0.19, h, 0.19);
      for (let level = 5; level < h; level += 4) {
        box(side * (edge - 0.18), level, at, 0.6, 0.16, length);
        box(side * (edge - 0.3), level + 0.16, at - 1, 0.75, 0.82, 1.25);
        if (at < 35) box(side * (edge - 0.55), level + 0.77, at, 0.07, 0.09, length);
      }
      start += length + random() * 1.3;
    }
    box(side * 5.6, 0, 54, 0.38, 0.38, 108);
    box(side * 5.1, 1.02, 104, 0.12, 0.1, 14, rail);
    for (let at = 99; at <= 111; at += 2) box(side * 5.1, 0, at, 0.09, 1.02, 0.09);
  }
  for (const { at, side, bottom, hue } of lamps) {
    const h = bottom > 4 ? 6 : 3.6;
    for (const y of [bottom + 0.35, bottom + h - 0.5]) box(side * 5.5, y, at, 3, 0.1, 0.14);
    box(side * lampX, bottom, at, 1.05, h, 0.25, sign, hue);
  }
  // A suspended line, overhead services and the terrace balustrade.
  box(0, 9, bridge, 17, 1.2, 5);
  box(0, 10.25, bridge, 11, 1.6, 2.8, surface.train);
  for (const at of [bridge - 2.4, bridge + 2.4]) {
    box(0, 8.65, at, 16, 0.36, 0.26);
    box(0, 8.61, at, 12, 0.06, 0.12, strip);
    box(0, 10.75, at, 16, 0.08, 0.1);
    for (let x = -6; x <= 6; x += 2) box(x, 10.2, at, 0.09, 0.55, 0.1);
  }
  for (const at of [52, 53, 61, 93, 94]) box(0, 6.2, at, 16, 0.28, 0.3);
  for (let x = -7; x <= 7; x += 2) box(x, 0, 111, 0.08, 1.06, 0.08);
  box(0, 1, 111, 16, 0.09, 0.12, rail);
  box(0, -0.5, (distance + 5) / 2, 16, 0.48, distance + 5);
  // The camera always faces -Z. Submit opaque surfaces front to back once
  // so depth testing rejects the hidden skyline before fragment shading.
  blocks.sort((a, b) => b[2] + b[5] / 2 - a[2] - a[5] / 2);
  return new Float32Array(blocks.flat());
}
