import sharp from "sharp";
import { expect, it } from "vitest";
import { scenes } from "@/components/theme/scenes/horizon/journey";
import {
  beachWalk,
  eveningWater,
  runUp,
  shore,
  sun,
} from "@/components/theme/scenes/horizon/paint";
import {
  bridgeDeck,
  bridgeLamps,
  laneY,
  servicePose,
  streetPose,
  stride,
  terrace,
} from "@/components/theme/scenes/horizon/sprites";
import {
  coachLength,
  passengerPose,
  railY,
  trainPose,
} from "@/components/theme/scenes/horizon/train";

it("fits both café settings behind the curb, including chair legs", () => {
  for (const narrow of [true, false]) {
    for (const [x, y, s] of terrace(narrow)) {
      expect(x - 52 * s).toBeGreaterThan(narrow ? 132 : 0);
      expect(x + 52 * s).toBeLessThan(400 - (y + 4 * s - 161) * 0.83);
    }
  }
});

it("anchors the sign to the balcony and projects the curb from the shop vanishing point", async () => {
  const pixels = await sharp("public/themes/horizon/morning.webp").ensureAlpha().raw().toBuffer();
  const color = (x: number, y: number) => pixels.readUInt32BE((640 * y + x) * 4);
  expect(color(123, 89)).toBe(0xffca69ff);
  for (let x = 124; x < 275; x++) {
    const y = 54 + Math.round((Math.max(0, x - 182) * 7) / 93);
    expect(color(x, y) & 255).toBe(255);
  }
  for (const y of [227, 259, 287, 312]) {
    const x = Math.round(400 - 0.78 * (y - 161));
    expect([0xffda97ff, 0x7e4446ff]).toContain(color(x, y));
  }
});

it("keeps both walks in perspective and turns only outside the street", () => {
  for (const t of [2, 3.5, 6, 8, 10, 14]) {
    const pose = streetPose(t);
    expect(streetPose(48 - t)).toEqual({ ...pose, uphill: true });
  }
  const bike = streetPose(11.65);
  expect(bike.y).toBeCloseTo(277, 0);
  expect(bike.scale * 58).toBe(72.5);
  for (let i = 0; i <= 480; i++) {
    const { x, y, scale, profile } = streetPose(i / 10);
    if (y >= 275) expect(scale).toBe(bike.scale);
    expect(Math.abs(scale - streetPose((i + 1) / 10).scale) * 58).toBeLessThan(0.8);
    if (x < 373) expect(profile && y === 194).toBe(true);
  }
  expect(streetPose(24).y - 63 * bike.scale).toBeGreaterThan(360);
  expect(streetPose(0).x + 25 * streetPose(0).scale).toBeLessThan(366);
});

it("takes the waiter through the recessed door and back along the same steps", () => {
  expect(servicePose(0).x + 24 * 0.84).toBeLessThan(178);
  expect(servicePose(2).x).toBeGreaterThan(178);
  expect(servicePose(3).x).toBeLessThan(219);
  expect(servicePose(6)).toEqual(servicePose(10));
  for (let i = 0; i <= 6; i++) expect(servicePose(i)).toEqual(servicePose(16 - i));
});

it("advances rigidly with both bogies on the running surface", () => {
  let last = -Infinity,
    deviation = 0,
    jump = 0;
  for (let frame = 0; frame < 94 * 60; frame++) {
    const { x } = trainPose(66 + frame / 60);
    if (frame) jump = Math.max(jump, x - last);
    if (x < last) throw new Error(`Reversed at frame ${frame}`);
    last = x;
    for (const axle of [14, 44, 206, 236]) {
      const left = x - 256;
      deviation = Math.max(
        deviation,
        Math.abs(railY(left) + Math.round(axle / 8) - railY(left + axle))
      );
    }
  }
  expect(deviation).toBeLessThanOrEqual(1);
  expect(jump).toBeLessThanOrEqual(1);
});

it("only boards at rest and clears the final coach before the next approach", () => {
  let boarding = 0;
  for (let frame = 0; frame < 94 * 24; frame++) {
    const { x, door, t } = trainPose(frame / 24);
    if (door > 0) expect(x).toBe(340);
    if (t >= 31 && t < 51) {
      expect(door).toBe(1);
      boarding++;
    }
  }
  expect(boarding).toBe(20 * 24);
  expect(trainPose(65.99).x - 3 * coachLength).toBeGreaterThanOrEqual(640);
  expect(trainPose(66).x + 64).toBeLessThan(0);
});
it("takes the portrait platform in opposite directions with no visible turnaround", () => {
  let previous = passengerPose(0, false, true);
  for (let i = 1; i <= 320; i++) {
    const out = passengerPose(i / 32, false, true);
    const back = passengerPose(i / 32, true, true);
    expect([out.x, out.y, out.scale]).toEqual([back.x, back.y, back.scale]);
    expect(Math.hypot(out.x - previous.x, out.y - previous.y)).toBeLessThan(2);
    if (out.x > 50) {
      expect((out.frame + back.frame) % 12).toBe(0);
      const shoes = railY(286) + out.y - 5 * out.scale;
      expect(shoes).toBeGreaterThan(railY(286 + out.x) + 26);
    }
    previous = out;
  }
  expect(286 + previous.x - 19 * previous.scale).toBeGreaterThan(scenes.afternoon.center + 160);
});

it("clears both extended foregrounds before the walkers reset", () => {
  const bakery = streetPose(24, true);
  expect(bakery.y - 63 * bakery.scale).toBeGreaterThan(504);
  const beach = beachWalk(47);
  expect(beach.y - 63 * beach.scale).toBeGreaterThan(504);
});

it.each(["morning", "evening"] as const)(
  "joins both %s portrait exposures to the landscape without a gap",
  async (phase) => {
    const sky = await sharp(`public/themes/horizon/${phase}-sky.webp`)
      .extract({ left: 320, top: 360, width: 320, height: 288 })
      .ensureAlpha()
      .raw()
      .toBuffer();
    const { data, info } = await sharp(`public/themes/horizon/${phase}.webp`)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    expect(sky.every((value, i) => i % 4 !== 3 || value === 255)).toBe(true);
    for (const [row, start] of [
      [359, 0],
      [info.height - 1, 144],
    ]) {
      let matches = 0;
      for (let x = 0; x < 320; x++) {
        const above = 640 * row + scenes[phase].center - 160 + x;
        if (data.readUInt32BE(4 * above) === sky.readUInt32BE(4 * (320 * start + x))) matches++;
      }
      expect(matches).toBeGreaterThan(160);
    }
  }
);

it("crosses each tread in order and leaves the frame before reversing", () => {
  for (const inward of [false, true]) {
    let prev = passengerPose(0, inward);
    expect(prev.x + 24).toBeLessThan(-15);
    for (let i = 1; i <= 320; i++) {
      const pose = passengerPose(i / 32, inward);
      expect(Math.hypot(pose.x - prev.x, pose.y - prev.y)).toBeLessThan(2.6);
      expect(pose.y).toBeGreaterThanOrEqual(prev.y);
      prev = pose;
    }
    for (let i = 0; i <= 3; i++) {
      const pose = passengerPose(1.9 + i * 0.7, inward);
      expect(pose.frame).toBe(4 * i);
      expect(pose.y).toBeCloseTo(-19 + i * 10);
    }
    expect(prev.y + railY(286) - 63 * prev.scale).toBeGreaterThan(360);
  }
});
it.each(["afternoon", "late-night"])(
  "keeps three separate slats and a compact case at the %s station",
  async (phase) => {
    const pixels = await sharp(`public/themes/horizon/${phase}.webp`)
      .ensureAlpha()
      .raw()
      .toBuffer();
    const solid = (x: number, y: number) => pixels[(640 * (360 + y) + x) * 4 + 3] === 255;
    for (const y of [17, 24, 31]) {
      expect(solid(31, y - 1)).toBe(false);
      for (let i = 0; i < 6; i++) expect(solid(31, y + i)).toBe(true);
    }
    const luggage = Array.from({ length: 35 }, (_, i) => solid(430 + 165 + i, 305));
    expect(luggage.indexOf(true)).toBe(4);
    expect(luggage.filter(Boolean)).toHaveLength(27);
  }
);

it("aligns the rear cab with its carriage and preserves the station in both exposures", async () => {
  for (const phase of ["late-night", "afternoon"]) {
    const pixels = await sharp(`public/themes/horizon/${phase}.webp`)
      .ensureAlpha()
      .raw()
      .toBuffer();
    const color = (x: number, y: number) => pixels.readUInt32BE((y * 640 + x) * 4);
    expect((color(548, 825) & 255) > 0).toBe(phase === "late-night");
    for (let x = 252; x < 266; x++) {
      for (let y = 74; y <= 150; y++) expect(color(x, 720 + y) & 255).toBe(255);
    }
    for (let x = 0; x < 36; x++) {
      const offset = Math.round(x / 8);
      for (const y of [762, 772, 776, 833, 836, 850, 857]) {
        if (phase === "late-night" && y >= 833 && y <= 836 && x < 23) continue;
        expect(color(550 + x, y + offset)).toBe(color(x, y + offset));
      }
      if (x >= (phase === "late-night" ? 23 : 7) && x < 33)
        expect(color(550 + x, 815 + offset)).toBe(color(34, 815 + 4));
    }
    expect(color(280, 65)).toBe(phase === "afternoon" ? 0xfff5d4ff : 0xffe1a0ff);
    expect(color(245, 10) & 255).toBe(255);
    for (let y = 47; y < 126; y++) expect(color(614, 360 + y) & 255).toBe(0);
    for (let x = 220; x < 640; x += 13) {
      const y = railY(x);
      expect(color(x, y - 9)).toBe(color(x, y));
      expect(color(x, y)).not.toBe(color(x, y + 1));
    }
  }
});
it.each(["early-morning", "evening"] as const)(
  "keeps the %s disc clear in both compositions",
  async (phase) => {
    const dawn = phase === "early-morning";
    const alpha = await sharp(`public/themes/horizon/${phase}.webp`)
      .extractChannel("alpha")
      .raw()
      .toBuffer();
    const center = scenes[phase].center;
    for (const crop of [0, 45, 90])
      for (let m = 0; m < 240; m++) {
        const { x, y, radius, horizon } = sun(dawn, m, crop);
        expect(y - radius).toBeGreaterThanOrEqual(crop);
        const next = sun(dawn, m + 1, crop);
        expect((next.y - y) * (dawn ? -1 : 1)).toBeGreaterThanOrEqual(0);
        expect(Math.abs(x - center) + radius).toBeLessThan(160);
        for (let j = -radius; j <= radius && y + j < horizon; j++) {
          const w = Math.round(Math.sqrt((radius + 0.35) ** 2 - j * j));
          const offset = (y + j) * 640 + x;
          if (alpha.subarray(offset - w, offset + w + 1).some(Boolean))
            throw new Error(`Obstruction at minute ${m}, height ${y + j}`);
        }
      }
    expect(sun(dawn, dawn ? 135 : 195).y).toBe(dawn ? 183 : 175);
  }
);

it("leaves the entire bay open to the changing water palette in both exposures", async () => {
  const { data, info } = await sharp("public/themes/horizon/evening.webp")
    .extractChannel("alpha")
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (const start of [0, info.height - 360]) {
    for (const [left, right, y] of [
      [162, 254, 183],
      [260, 480, 183],
      [260, 560, 198],
    ]) {
      const row = (start + y) * 640;
      expect(Math.max(...data.subarray(row + left, row + right))).toBeLessThan(100);
    }
  }
  const channels = (m: number) =>
    Object.values(eveningWater(m / 240)).flatMap((c) => c.match(/\d+/g)?.map(Number) ?? []);
  let previous = channels(0);
  for (let m = 1; m <= 240; m++) {
    const next = channels(m);
    const delta = Math.max(...next.map((value, i) => Math.abs(value - previous[i])));
    expect(delta).toBeGreaterThan(0);
    expect(delta).toBeLessThanOrEqual(3);
    previous = next;
  }
});

it.each(["early-morning", "evening"])("keeps the lower %s cloud bank smooth", async (phase) => {
  const sky = await sharp(`public/themes/horizon/${phase}-sky.webp`)
    .extractChannel("alpha")
    .raw()
    .toBuffer();
  const base = Array.from({ length: 52 }, (_, i) => {
    for (let y = 165; y >= 0; y--) if (sky[y * 896 + 28 + i]) return y;
    throw new Error("Missing cloud bank");
  });
  expect(Math.max(...base) - Math.min(...base)).toBeLessThanOrEqual(3);
});

it("keeps the sunset rail sockets and landing in both surf restoration plates", async () => {
  const { data, info } = await sharp("public/themes/horizon/evening.webp")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (const [start, strip] of [
    [0, 360],
    [info.height - 360, 504],
  ]) {
    for (const [x, y] of [
      [214, 280],
      [224, 281],
      [204, 303],
      [230, 304],
      [246, 315],
    ]) {
      const pixel = (v: number) => data.readUInt32BE((640 * v + x) * 4);
      expect(pixel(start + y) & 255).toBe(255);
      expect(pixel(strip + y - 175)).toBe(pixel(start + y));
    }
    for (const y of [235, 244, 253, 262, 271, 309]) {
      const x = Math.round(278 - 1.55 * (y - 235)) - 3;
      for (let j = y - 12; j <= y; j++) {
        const pixel = (v: number) => data.readUInt32BE((640 * v + x) * 4);
        expect(pixel(start + j) & 255).toBe(255);
        expect(pixel(strip + j - 175)).toBe(pixel(start + j));
      }
    }
  }
});

it("leaves the water between the causeway and bench free of railings", async () => {
  const water = await sharp("public/themes/horizon/night.webp")
    .extract({ left: 290, top: 259, width: 60, height: 27 })
    .ensureAlpha()
    .raw()
    .toBuffer();
  for (let i = 0; i < water.length; i += 4) {
    if (water.readUInt32BE(i) === 0x7193bdff) throw new Error("Rail highlight over open water");
  }
});

it("mounts the plaque along the inclined middle slat", async () => {
  const pixels = await sharp("public/themes/horizon/night.webp").ensureAlpha().raw().toBuffer();
  for (let x = 395; x <= 410; x++) {
    const y = 279 - Math.round(((x - 350) * 14) / 109);
    expect(pixels.readUInt32BE((640 * y + x) * 4)).toBe(0xa7adc1ff);
  }
});

it("keeps the traveler on sand and the swash within the wet band across wave cycles", () => {
  for (let i = 0; i < 43 * 24; i++) {
    const t = i / 24;
    const { dx, y } = beachWalk(t);
    expect(y).toBeGreaterThanOrEqual(shore(416 + dx));
    const { front, wet } = runUp(416, t);
    expect(front).toBeLessThanOrEqual(wet);
    expect(Math.abs(front - runUp(416, t + 1 / 24).front)).toBeLessThanOrEqual(1);
  }
});

it("connects the last lamp to the open gate without a step", async () => {
  const pixels = await sharp("public/themes/horizon/early-morning.webp")
    .ensureAlpha()
    .raw()
    .toBuffer();
  expect(bridgeDeck(274) - laneY(274)).toBe(3);
  expect(bridgeDeck(297) - laneY(297)).toBe(6);
  for (let x = 1; x <= 297; x++) {
    expect(Math.abs(laneY(x - 1) - laneY(x))).toBeLessThanOrEqual(1);
    if (x >= 275) expect(laneY(x)).toBeLessThanOrEqual(laneY(x - 1));
    expect(pixels[(laneY(x) * 640 + x) * 4 + 3]).toBe(255);
  }
  expect(pixels.readUInt32BE(((laneY(297) - 4) * 640 + 297) * 4)).toBe(0x361e3bff);
});

it("keeps the mill ridge clear of the skyline and receding towards the horizon", async () => {
  const alpha = await sharp("public/themes/horizon/early-morning.webp")
    .extractChannel("alpha")
    .raw()
    .toBuffer();
  for (let x = 540; x < 640; x++) {
    const ridge = 80 + Math.round((x - 540) * 0.19);
    expect(alpha[(ridge + 2) * 640 + x]).toBe(255);
    for (let y = 0; y < ridge - 3; y++)
      if (alpha[y * 640 + x]) throw new Error(`Roof protrusion at ${x},${y}`);
  }
});

it("aligns each foreground lantern with its mounting point on the bridge", async () => {
  const pixels = await sharp("public/themes/horizon/early-morning.webp")
    .ensureAlpha()
    .raw()
    .toBuffer();
  const color = (x: number, y: number) => pixels.readUInt32BE((y * 640 + x) * 4);
  for (const [x, h] of bridgeLamps) {
    const y = bridgeDeck(x) - h + 3;
    expect(color(x, y)).toBe(0xfff6adff);
    expect(color(x + 12, 360 + 58 - h + 3)).toBe(color(x, y));
    expect(color(x, 360 + 58 - h + 3) & 255).toBe(0);
  }
});

it("holds the supporting foot within one pixel over each half-stride", () => {
  for (let d = 0; d < 180; d++) {
    const foot = d + 9 - 3 * (stride(d) % 6);
    expect(Math.abs(foot - (9 + 18 * Math.floor((d + 1) / 18)))).toBeLessThanOrEqual(1);
  }
});
