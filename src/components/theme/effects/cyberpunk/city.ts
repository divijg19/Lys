import { createPRNG, seedHash } from "@/lib/utils";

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
  traffic: 8,
  crown: 9,
  expressway: 10,
  cable: 11,
  grille: 12,
  advert: 13,
  mural: 14,
} as const;
export const bridge = 39;
export const lamps = [
  { at: 5, side: -1, bottom: 16, hue: 0, prefix: 3 },
  { at: 17, side: 1, bottom: 13, hue: 1, prefix: 1 },
  { at: 28, side: -1, bottom: 9, hue: 2, prefix: 6 },
  { at: 48, side: 1, bottom: 3, hue: 0, prefix: 5 },
  { at: 59, side: -1, bottom: 2, hue: 2, prefix: 4 },
  { at: 71, side: 1, bottom: 1.8, hue: 1, prefix: 2 },
  { at: 78, side: -1, bottom: 1.5, hue: 0, prefix: 3 },
  { at: 84, side: 1, bottom: 2, hue: 2, prefix: 7 },
  { at: 91, side: -1, bottom: 2, hue: 1, prefix: 5 },
];
export const lampX = 4.1;

// Keep English columns intact. Pair only compatible Japanese
// prefixes and endings, e.g. 夜間 + 診療 / 営業, 地下 + 通路 / 市場.
const endings = [[0, 4], [1, 2], [2, 1], [3], [4, 0], [5], [6, 0], [7]];
function lightbox(at: number, prefix: number) {
  const choices = endings[prefix];
  return prefix * 8 + choices[seedHash(`sign:${at}`) % choices.length];
}

// Projecting boards are reserved for landmarks and the station entrance.
export const displays = [
  [-4.7, 18, 12, 4.5, 1.65, 0],
  [0, 9, 36.2, 7, 1.4, 2],
  [4.8, 3.8, 62, 3.8, 1.35, 1],
  [-4.6, 4.3, 69, 4.1, 1.5, 0],
];

export function buildCity(skyline = false) {
  const random = createPRNG(seedHash(skyline ? "cyberpunk:harbor:v1" : "cyberpunk:alley:v1"));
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
    hue = 0,
    graphic?: number
  ) {
    blocks.push([x, bottom + h / 2, -at, w, h, d, kind, hue, graphic ?? random()]);
  }

  if (skyline) buildHarbor(box, random);
  else {
    for (const side of [-1, 1]) {
      // A second row closes gaps between foreground buildings.
      for (let i = 0; i < 12; i++) {
        const x = side * (21.5 + random() * 4);
        const h = 22 + random() * 48;
        box(x, -12, i * 9, 12, h + 12, 8.7, windows);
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
        const service = at > 35 && at <= 63;
        box(x, 0, at, 8, h, length, windows);
        box(x, h, at, 8.3, 0.32, length - 0.08);
        box(x, h + 0.32, at, 5, 2 + random() * 4, length * 0.68, windows);
        box(x, h + 0.32, start + 1, 1.6, 1.1, 1.4);
        box(
          side * edge,
          0,
          at,
          0.25,
          3.5,
          length,
          shop ? glass : service ? surface.grille : wall,
          side === 1 ? 2 : 0
        );
        if (shop) {
          // Break up the glass frontage with deep entrances and projecting marquees.
          box(side * (edge - 0.35), 0, at, 0.48, 2.9, 1.8);
          box(side * (edge - 0.62), 0, at, 0.08, 2.68, 1.57, glass, 2);
          box(side * (edge - 0.7), 2.78, at, 0.65, 0.13, 2.1, strip, side < 0 ? 0 : 2);
          for (const dz of [-0.86, 0.86]) box(side * (edge - 0.6), 0, at + dz, 0.28, 2.83, 0.18);
        }
        if (service) {
          for (const offset of [0, 0.3, 0.6])
            box(side * (edge - 0.32), 2.4 + offset, at, 0.34, 0.19, length);
          for (const dz of [-2, 0, 2]) box(side * (edge - 0.5), 2.18, at + dz, 0.12, 1.1, 0.09);
          box(side * (edge - 0.55), 0, at + 1.5, 0.95, 1.85, 1.65, surface.grille);
          box(side * (edge - 1.04), 1.65, at + 1.5, 0.08, 0.05, 0.84, strip, 2);
        }
        box(side * (edge - 0.5), 3.5, at, 1.3, 0.23, length);
        box(side * (edge - 1.1), 3.48, at, 0.07, 0.07, length * 0.9, strip, shop ? 2 : 0);
        // Mount between the galleries and clear the vertical service risers.
        if (at > 14 && at < 96) {
          const graphic = service ? 6 : shop ? (side > 0 ? 7 : 4) : 5;
          const level = at < 35 ? 14.3 : 3.82;
          box(
            side * (edge - 0.08),
            level,
            at + 0.35,
            0.13,
            level > 4 ? 2 : 1.06,
            Math.min(length - 2, level > 4 ? 5 : 3.3),
            surface.mural,
            service ? 2 : side > 0 ? 1 : 0,
            graphic
          );
        }
        // Service risers, horizontal galleries and projecting utility cabinets.
        for (const offset of [0.2, 0.52])
          box(side * (edge - 0.15), 0, start + offset, 0.19, h, 0.19);
        for (let level = 5; level < h; level += 4) {
          box(side * (edge - 0.18), level, at, 0.6, 0.16, length);
          box(side * (edge - 0.3), level + 0.16, at - 1, 0.75, 0.82, 1.25, surface.grille);
          if (at < 35) {
            box(side * (edge - 0.55), level + 0.77, at, 0.07, 0.09, length);
            for (let dz = 1; dz < length; dz += 2)
              box(side * (edge - 0.54), level + 0.15, start + dz, 0.048, 0.62, 0.05);
          }
        }
        start += length + random() * 1.3;
      }
      // Leave a level cross street between the end of the alley and the rail.
      box(side * 5.6, 0, 52, 0.38, 0.38, 104);
      box(side * 5.1, 1.02, 101, 0.12, 0.1, 6, rail);
      for (const at of [98, 100, 102, 104]) box(side * 5.1, 0, at, 0.09, 1.02, 0.09);
      box(side * 6.6, 0, 103.7, 2.8, 3.5, 0.55);
      box(side * 6.6, 3.5, 106, 2.8, 0.2, 4.8);
      box(side * 5.18, 0, 103.7, 0.06, 3.5, 0.57, strip, side < 0 ? 0 : 1);
    }
    for (const { at, side, bottom, hue, prefix } of lamps) {
      const h = bottom > 4 ? 6 : 3.6;
      for (const y of [bottom + 0.35, bottom + h - 0.5]) box(side * 5.5, y, at, 3, 0.1, 0.14);
      box(side * lampX, bottom, at, 1.05, h, 0.25, sign, hue, lightbox(at, prefix));
    }
    // A suspended line, overhead services and the terrace balustrade.
    box(0, 9, bridge, 17, 1.2, 5);
    box(0, 10.25, bridge, 11, 1.6, 2.8, surface.train);
    for (const side of [-1, 1]) {
      box(side * 4.74, 0, bridge, 0.78, 9, 2.4);
      box(side * 4.29, 0, bridge, 0.14, 8.78, 0.23, strip);
      box(side * 4.74, 7.82, bridge, 1.52, 1.18, 4.4);
      box(side * 3.74, 8.4, bridge, 0.12, 0.08, 4.8, strip, 2);
    }
    for (let x = -6; x <= 6; x++) box(x, 8.62, bridge, 0.22, 0.38, 4.8);
    for (const at of [bridge - 2.4, bridge + 2.4]) {
      box(0, 8.65, at, 16, 0.36, 0.26);
      box(0, 8.61, at, 12, 0.06, 0.12, strip);
      box(0, 10.75, at, 16, 0.08, 0.1);
      for (let x = -6; x <= 6; x += 2) box(x, 10.2, at, 0.09, 0.55, 0.1);
    }
    for (const at of [52, 61, 93, 94]) {
      box(0, 6.2, at, 16, 0.28, 0.3);
      for (const side of [-1, 1]) box(side * 3.9, 6.06, at, 0.14, 0.55, 0.44);
    }
    // Parabolic runs formed by short, tangent-aligned sections.
    for (const [at, y, sag] of [
      [10, 25, 1.3],
      [13, 25, 0.75],
      [26, 17, 1.7],
      [50, 7, 1.4],
      [76, 8, 2],
      [77, 8, 1.65],
      [92, 7, 0.9],
    ]) {
      for (let x = -6.5; x < 7; x++) {
        const bottom = y + sag * ((x / 7) ** 2 - 1);
        box(x, bottom, at, 1.02, 0.041, 0.041, surface.cable, (2 * x * sag) / 49);
      }
    }
    for (let x = -7; x <= 7; x += 2) {
      box(x, 0, 110, 0.065, 1.06, 0.065);
      box(x, 0.92, 110, 0.085, 0.022, 0.085, strip, 2);
    }
    box(0, 1, 110, 16, 0.055, 0.09);
    box(0, 1.05, 110, 16, 0.009, 0.1, rail);
    box(0, 0.53, 110, 16, 0.018, 0.035);
    box(0, -0.5, 55.5, 16, 0.48, 111);
  }
  for (const [x, y, z, w, h, id] of displays) {
    if (skyline) continue;
    const hue = id === 3 ? 2 : id % 2;
    box(x, y - 0.09, z + 0.19, w + 0.2, h + 0.18, 0.32);
    blocks.push([x, y + h / 2, -z, w, h, 0.09, surface.advert, hue, id]);
    box(x, y - 0.1, z, w + 0.15, 0.052, 0.16, strip, hue);
    if (x) {
      for (const offset of [0.22, h - 0.22])
        box(x + Math.sign(x) * 1.4, y + offset, z + 0.45, w, 0.12, 0.17);
      box(x, y + h + 0.1, z + 0.16, w * 0.69, 0.43, 0.6, surface.grille);
    }
  }
  // The camera always faces -Z. Submit opaque surfaces front to back once
  // so depth testing rejects the hidden skyline before fragment shading.
  blocks.sort((a, b) => b[2] + b[5] / 2 - a[2] - a[5] / 2);
  return new Float32Array(blocks.flat());
}

type Box = (
  x: number,
  base: number,
  at: number,
  width: number,
  height: number,
  depth: number,
  kind?: number,
  hue?: number,
  graphic?: number
) => void;

function buildHarbor(box: Box, random: () => number) {
  const { windows, strip, beacon, train, crown } = surface;
  // A warm split crown frames a slot of sky above the observation deck.
  box(-9, -40, 209, 22, 51, 17, crown, 2);
  box(-9, 11, 209, 19, 10, 15, crown, 2);
  box(-9, 20, 209, 20, 1.5, 16);
  box(-9, 20.9, 209, 20.1, 0.23, 16.1, strip, 2);
  box(-9, 27, 209, 15, 1.8, 6, crown, 2);
  box(-9, 26.9, 209, 14, 0.12, 6.3, strip, 2);
  for (const y of [3, 10, 19]) box(-9, y, 209, 22.15, 0.42, 17.15);
  for (const x of [-19, -16, -12, -6, -2, 1]) {
    box(x, -23, 200.1, 0.62, 34, 1.5);
  }
  for (const side of [-1, 1]) {
    const x = -9 + side * 5.8;
    const top = side < 0 ? 43 : 38;
    box(x, 21, 209, 6.4, top - 21, 13, crown, 2);
    box(x, top, 209, 4, 2, 10, crown, 2);
    for (let i = 0; i < 3; i++) {
      const antenna = i === 1 ? 6 : 2 + i;
      box(x + i - 1, top + 2, 209, 0.17, antenna, 0.17);
      box(x + i - 1, top + 2 + antenna, 209, 0.29, 0.25, 0.29, beacon, 1);
    }
    for (const off of [-2.88, 2.88]) {
      box(x + off, 21, 202.35, 0.15, top - 21, 0.35, strip, 2);
      box(x + off, -7, 199.2, 0.13, 17, 0.35, strip, 2);
    }
    box(x, top - 0.4, 209, 6.6, 0.2, 13.2, strip, 2);
    box(x + side * 3.4, 4, 205, 1.4, top - 8, 10);
    box(x + side * 3.4, 8, 199.9, 0.14, top - 13, 0.4, strip, 2);
    for (let y = 24; y < top; y += 5) box(x, y, 209, 6.8, 0.3, 13.3);
  }
  // Stagger waterfront blocks around a clear sight line and a reflective inlet.
  for (const [at, extent, step, base, range] of [
    [311, 260, 10, 11, 53],
    [263, 202, 9, 3, 30],
    [227, 150, 8, 0, 24],
    [189, 116, 8, -4, 23],
    [164, 95, 7, -9, 19],
    [137, 58, 6, -16, 15],
    [120, 32, 5, -14, 8],
  ]) {
    for (let i = -extent; i <= extent; i += step) {
      // Keep the complete footprint inside its own parcel, including parapets.
      const x = i + step * (0.42 + random() * 0.16);
      const z = at + random() * 6;
      if (at < 210 && Math.abs(x) < (at < 148 ? 8 : 16)) continue;
      const hue = random() > 0.72 ? 2 : x < 0 ? 0 : 1;
      const width = step * (0.65 + random() * 0.13);
      const peak = Math.exp(-(((x / (z - 106) - 0.44) * 5) ** 2));
      const top = base + range * random() + peak * range * 0.68;
      const roof = 2 + random() * 3;
      // Pick real facades by parcel, not floating blocks in front of the city.
      const slot = i + step * 0.5;
      const sign =
        (at === 164 && (slot === -35.5 || slot === 20.5 || slot === 34.5)) ||
        (at === 189 && (slot === -24 || slot === 40)) ||
        (at === 227 && (slot === 14 || slot === -26));
      if (sign) {
        const graphic = at === 189 ? 3 : at === 227 ? 2 : x < 0 ? 0 : 1;
        // Limit angular size from the terrace, including on ultrawide screens.
        const w = Math.min(width * 0.51, (z - step * 0.5 - 106) * 0.055);
        box(
          x,
          top - 2.8,
          z - step * 0.5 - 0.08,
          w,
          w * 0.41,
          0.12,
          surface.advert,
          graphic === 3 ? 2 : graphic % 2,
          graphic
        );
      }
      box(x, -42, z, width, 42 + top, step, windows, hue);
      box(x, top, z, width * 0.68, roof, step * 0.72, windows, hue);
      if (random() > 0.6) {
        box(x, top + roof, z, 0.16, 3, 0.16);
        box(x, top + roof + 3, z, 0.44, 0.4, 0.44, beacon, 1);
      }
      if (random() > 0.52) box(x, top - 0.5, z, width + 0.12, 0.1, step + 0.12, strip, hue);
      if (random() > 0.71)
        box(x - width * 0.42, top - 12, z - step * 0.5, 0.1, 12, 0.1, strip, hue);
      if (at < 190) {
        box(x + width * 0.22, top + roof, z, 1.5, 0.86, step * 0.52);
        box(x, top - 3, z, width + 0.22, 0.35, step + 0.22);
        box(x - width * 0.23, top - 16, z - step * 0.5, 0.4, sign ? 13 : 16, 0.29);
      }
    }
  }
  // Elevated rail and lower expressway span the water.
  for (const [at, h] of [
    [178, -2],
    [152, -9],
  ]) {
    box(0, h, at, 190, 0.82, 2, surface.expressway);
    box(0, h + 0.56, at, 190, 0.06, 2.1, strip, at === 178 ? 0 : 2);
    for (let i = -6; i <= 6; i++) box(i * 14 + 6, -32, at, 0.9, h + 32, 1.4);
  }
  box(0, -1.17, 178, 18, 1.36, 1.6, train);
  for (let i = 0; i < 36; i++) {
    const lane = i % 2;
    box(0, -8.12, 151.3 + lane, 1.12, 0.17, 0.23, surface.traffic, lane);
  }
}
