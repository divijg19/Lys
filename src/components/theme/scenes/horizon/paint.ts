import type { DayPhase } from "@/lib/day";
import {
  type Brush,
  bridgeDeck,
  bridgeLamps,
  cafe,
  crossing,
  glow,
  person,
  stride,
} from "./sprites";
import { ease, railway } from "./train";

export type Artwork = { sky: HTMLImageElement; land: HTMLImageElement };
const { sin, cos, PI, round } = Math;

// Minutes into the four-hour period. The waterline clips the disc.
export function sun(dawn: boolean, m: number, cropTop = 0) {
  const radius = dawn ? 26 : 32;
  const horizon = dawn ? 183 : 175;
  const contact = dawn ? 120 : 185;
  const crossing = dawn ? 30 : 20;
  const height = (m - contact) / crossing;
  const y = dawn
    ? 209 - 52 * Math.min(1, height) - Math.max(0, m - 150) * 1.05
    : 51 + 92 * (Math.min(185, m) / 185) ** 1.7 + 64 * Math.max(0, height);
  const light = dawn ? ease((m - 91) / 44) : ease((230 - m) / 30);
  const high = dawn ? 62 : 51;
  const inset = Math.max(0, cropTop + radius + 4 - high);
  return {
    x: round(dawn ? 350 + (m - 120) * 0.31 : 321 + m * 0.39),
    y: round(y + inset * Math.max(0, (horizon - radius - y) / (horizon - radius - high))),
    radius,
    horizon,
    light,
  };
}

// Zenith, cloud level and sea haze. Crossfade the sky alone so the
// afterglow can linger independently of the direct sunlight.
const rise = [
  [0, "#101539", "#403868", "#9d637e"],
  [60, "#383976", "#995786", "#ffaf80"],
  [105, "#675298", "#e47983", "#ffbf69"],
  [135, "#7966ac", "#ff9180", "#ffda76"],
  [172, "#619acf", "#f9b295", "#fff0b2"],
  [240, "#328cce", "#8ed8ef", "#fff5cf"],
] as const;
const set = [
  [0, "#207cc7", "#71c9eb", "#fff1b2"],
  [75, "#347cb4", "#ddb2ad", "#ffda79"],
  [120, "#6b589b", "#ff9472", "#ffca55"],
  [166, "#643684", "#ed546b", "#ff923b"],
  [195, "#42256e", "#d93c67", "#ff7944"],
  [215, "#211c58", "#85357a", "#ff6b67"],
  [240, "#080e37", "#27346a", "#956198"],
] as const;
export function solarSky(c: Brush, dawn: boolean, m: number) {
  const stops = dawn ? rise : set;
  const index = stops.findIndex(([minute]) => minute > m);
  const a = stops[index - 1],
    b = stops[index];
  for (const stop of [a, b]) {
    const wash = c.createLinearGradient(0, -144, 0, 185);
    wash.addColorStop(0, "#151638");
    wash.addColorStop(0.44, stop[1]);
    wash.addColorStop(0.75, stop[2]);
    wash.addColorStop(1, stop[3]);
    c.globalAlpha = stop === a ? 1 : (m - a[0]) / (b[0] - a[0]);
    c.fillStyle = wash;
    c.fillRect(0, -144, 640, 504);
  }
  c.globalAlpha = 1;
}

// Five hourly stops per location. The sky, reflected material palette and
// atmospheric veil respond at different rates around first and last light.
const lighting = {
  "late-night": [
    [0.1, 0.32, 0.18],
    [0.05, 0.13, 0.19],
    [0.04, 0.08, 0.12],
    [0.16, 0.21, 0.09],
    [0.38, 0.65, 0.04],
  ],
  "early-morning": [
    [0.79, 1, 0.24],
    [0.55, 0.82, 0.15],
    [0.15, 0.23, 0.07],
    [0.04, 0.07, 0],
    [0, 0, 0],
  ],
  morning: [
    [0.22, 0.38, 0.07],
    [0.14, 0.24, 0.05],
    [0.05, 0.09, 0.02],
    [0.02, 0.04, 0],
    [0, 0, 0],
  ],
  afternoon: [
    [0, 0, 0],
    [0.02, 0.03, 0],
    [0.04, 0.06, 0.02],
    [0.12, 0.2, 0.04],
    [0.31, 0.42, 0.08],
  ],
  evening: [
    [0.07, 0.04, 0.01],
    [0.09, 0.08, 0.03],
    [0.13, 0.13, 0.06],
    [0.37, 0.56, 0.12],
    [0.75, 1, 0.21],
  ],
  night: [
    [0.07, 0.22, 0.04],
    [0.04, 0.09, 0.02],
    [0.02, 0, 0],
    [0.08, 0.17, 0.04],
    [0.21, 0.4, 0.09],
  ],
};

export function bay(c: Brush, land: HTMLImageElement, night: boolean, t: number, p: number) {
  if (night) {
    const angle = (t * PI) / 13;
    const sweep = cos(angle),
      facing = sin(angle);
    // Soft cross sections of illuminated mist. Foreshortening the
    // projected reach also extinguishes it when looking into the lens.
    const reach = 405 * Math.abs(sweep);
    const strength = ease((facing + 0.24) / 0.8) * Math.abs(sweep);
    for (let d = 15; d < reach; d += 4) {
      const u = d / reach,
        x = 242 + Math.sign(sweep) * d;
      const y = 52 + u * (12 + facing * 29);
      const r = 4 + u * 22;
      const mist = 0.66 + 0.22 * sin(x * 0.049 + t * 0.31) + 0.12 * cos(x * 0.136 - t * 0.25);
      const beam = c.createLinearGradient(0, y - r, 0, y + r);
      beam.addColorStop(0, "#a1baff00");
      beam.addColorStop(0.5, "#e4ebd9");
      beam.addColorStop(1, "#a1baff00");
      c.globalAlpha = 0.28 * strength * (1 - u) ** 2 * mist * ease((d - 12) / 24);
      c.fillStyle = beam;
      c.fillRect(x - 2, round(y - r), 4, round(2 * r));
    }
    c.globalAlpha = 1;
    if (sweep > 0) glow(c, 350 + 96 * sweep, 191, 28, "#ffdda2", 0.12 * strength);
    c.fillStyle = "#fffef0";
    c.fillRect(240 + round(9 * sweep), 46, 4, 12);
    for (let j = 0; j < 46; j += 2) {
      const dx = round((1 + j * 0.13) * sin(t * 1.6 + j * 5));
      c.globalAlpha = 0.68 * (1 - j / 46);
      c.drawImage(land, 480, 205 - j * 2, 160, 2, 480 + dx, 211 + j, 160, 2);
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 14; i++) {
      const x = 485 + i * 11;
      c.fillStyle = "#ffbc6d85";
      for (let j = 0; j < 6; j++)
        c.fillRect(
          x + round(3 * sin(t + 3 * j + i)),
          210 + j * 4,
          round(3 + 2 * sin(t * 2 + j + i)),
          1
        );
    }
    const keeper = t % 78;
    if (keeper < 12) {
      const v = Math.min(1, keeper / 11);
      const u = 193 + round(36 * v);
      person(c, land, 0, stride((36 * v) / 0.27), u, 161, 0.27);
      glow(c, u + 5, 154, 10, "#ffa344", 0.75);
    }
    glow(c, 242, 52, 20 + 24 * Math.max(0, facing) ** 32, "#fffecd", 0.46);
    for (let i = 0; i < 23; i++) {
      const x = round((i * 173 + 23 * sin(t * 0.41 + i)) % 640),
        y = round(292 + 43 * sin(i * 3 + t * 0.46));
      glow(c, x, y, 6, "#ffe486", 0.5 + 0.5 * sin(i + t));
      c.fillStyle = "#ffeb9b";
      c.fillRect(x, y, 1, 1);
    }
    return;
  }
  const x = round(275 + 13 * p + 11 * sin(t * 0.046));
  const y = 186 + round(2 * sin(t * 2));
  c.fillStyle = "#4f233b";
  c.fillRect(round(x), y, 20, 3);
  c.fillRect(round(x + 9), y - 14, 1, 16);
  c.fillStyle = "#ffe6b4";
  c.beginPath();
  c.moveTo(x + 8, y - 14);
  c.lineTo(x + 8, y - 2);
  c.lineTo(x, y - 2);
  c.fill();
  // Arrive from the lower beach, pause facing the sea, leave downstage.
  const lap = (t + 17) % 62;
  const portrait = c.canvas.height > 360;
  for (let i = 0; i < (portrait ? 43 : 32); i++) {
    const at = i < 16 ? 18 - (i + 0.5) * 0.66 : 26 + (i - 15.5) * 0.66;
    const age = lap - at;
    if (age < 0 || age > 20) continue;
    const { dx, y } = beachWalk(at);
    const u = round(416 + dx),
      v = round(y + (i % 2 ? 2 : -2));
    const wash = runUp(u, t);
    if (v <= wash.front || (v <= shore(u) + 25 && age > 9.7 * wash.phase)) continue;
    c.globalAlpha = 0.5 * ease((20 - age) / 6);
    c.fillStyle = "#742641";
    c.fillRect(u, v, 4, 2);
    c.fillRect(u + 4, v - 1, 2, 1);
  }
  c.globalAlpha = 1;
  if (lap < (portrait ? 47 : 43)) {
    const { dx, scale, y } = beachWalk(lap);
    const pose = dx
      ? stride(396 - dx / (0.48 + 0.001 * (y - 255)))
      : lap > 18.5 && lap < 25.5
        ? 13
        : 12;
    person(c, land, 0, pose, 416 + dx, y, scale, true);
    const wash = runUp(416 + dx, t);
    if (wash.front >= y) {
      c.fillStyle = "#ffd69db0";
      c.fillRect(round(411 + dx), round(y - 1), 10, 2);
      c.fillRect(round(412 + dx), round(y - 2), 7, 1);
    }
  }
  for (let j = 0; j < 9; j++)
    glow(
      c,
      112 + j * 16,
      97 + j * 4.8 + 25 * sin((j / 9) * PI),
      10,
      "#ffc341",
      0.7 + 0.2 * sin(t + j)
    );
}
export function beachWalk(lap: number) {
  const leave = Math.max(0, lap - 26);
  const dx = (Math.max(0, 18 - lap) - leave) * 14;
  const y = 255 + Math.max(0, dx) * 0.82 + leave * 4 + leave ** 2 * 0.6;
  return { dx, y, scale: 0.48 + (y - 255) * 0.002 };
}
export const shore = (x: number) => 274 + 19 * sin(x / 99) - (x - 300) * 0.13;

export function runUp(x: number, t: number) {
  const y = shore(x);
  const phase = (t / 9.7 + x * 0.0027 + 0.032 * sin(x * 0.08 + t * 0.31)) % 1;
  const run = 19 * (1 + 0.22 * sin(t * 0.157 + x * 0.018) + 0.09 * sin(x * 0.26));
  const flow = phase < 0.37 ? ease(phase / 0.37) : ease((1 - phase) / 0.63);
  const front = round(y + run * flow);
  const wet = Math.max(front, round(y + run * (0.87 + 0.13 * cos((phase - 0.37) * 2 * PI))));
  return { y, phase, wet, flow, front };
}

// Hourly colors from 16:00 through twilight. Keep the same light on the
// incoming wave, its reflection in wet sand and the water behind the pier.
export function eveningWater(p: number) {
  const h = Math.min(3, Math.floor(p * 4));
  const f = p * 4 - h;
  function tint(stops: number[]) {
    const channel = (shift: number) => {
      const a = (stops[h] >> shift) & 255;
      const b = (stops[h + 1] >> shift) & 255;
      return round(a + (b - a) * f);
    };
    return `rgb(${channel(16)},${channel(8)},${channel(0)})`;
  }
  return {
    horizon: tint([0x80d7d4, 0xa4c9bd, 0xffbc82, 0xff935b, 0x665a97]),
    deep: tint([0x287fa1, 0x457c91, 0x96627b, 0x893d61, 0x252d61]),
    shallows: tint([0x46b6b2, 0x699d9c, 0xc77971, 0xa85872, 0x354278]),
    foam: tint([0xfffbe1, 0xfff5d3, 0xffeabe, 0xffdba8, 0xaabbe8]),
    glint: tint([0xffedac, 0xffdc87, 0xffba66, 0xffa451, 0x919cdf]),
    shadow: tint([0x164767, 0x304562, 0x512352, 0x491c49, 0x101732]),
  };
}
type Water = ReturnType<typeof eveningWater>;

// The wet band lags the swash and remains continuous as the next wave arrives.
function surf(c: Brush, t: number, sunX: number, light: number, water: Water) {
  for (let x = 236; x < 640; x += 2) {
    const edge = ease((x - 236) / 40);
    const { y, phase, wet, flow, front } = runUp(x, t);
    const gold = light * Math.exp(-(((x - sunX) / 46) ** 2));
    c.globalAlpha = edge * (0.27 + 0.28 * flow);
    c.fillStyle = water.shadow;
    c.fillRect(x, round(y), 2, wet - round(y) + 2);
    c.globalAlpha = edge * 0.76;
    c.fillStyle = water.shallows;
    c.fillRect(x, round(y) - 2, 2, front - round(y) + 2);
    c.globalAlpha = edge * gold * (0.25 + 0.38 * (1 - flow));
    c.fillStyle = water.glint;
    c.fillRect(x, round(y), 2, wet - round(y));
    const lace = sin(0.24 * x + phase * 4 * PI) + sin(0.49 * x - 0.8 * t) + 0.7 * sin(0.08 * x + t);
    const ridge = round(y - 33 * (1 - phase) ** 1.4 + 2 * sin(0.11 * x + t * 0.61));
    c.globalAlpha = edge * sin(PI * phase) * 0.55;
    c.fillStyle = water.shadow;
    c.fillRect(x, ridge, 2, 4);
    c.fillStyle = water.foam;
    c.fillRect(x, ridge - 2, 2, 2);
    c.globalAlpha =
      edge *
      ease(phase * 6) *
      ease((1 - phase) * 6) *
      Math.max(0, 0.57 + 0.15 * lace) *
      (0.5 + 0.5 * light);
    if (lace > -0.65) c.fillRect(x, ridge - 2, 2, 2 + round(lace));
    c.globalAlpha = edge * (0.6 + 0.37 * cos((phase - 0.12) * 2 * PI)) * (0.49 + 0.5 * light);
    c.fillRect(x, front, 2, 1 + round(Math.abs(lace)));
    if (lace > 0.15) c.fillRect(x, front - 3 - round(3 * lace), 2, 2);
    if (lace > 1) c.fillRect(x, front + 4, 2, 1);
  }
  c.globalAlpha = 1;
}

function reflections(
  c: Brush,
  x: number,
  t: number,
  phase: DayPhase,
  light: number,
  water?: Water
) {
  const dawn = phase === "early-morning",
    night = phase === "night";
  const horizon = dawn ? 183 : 175;
  const depth = dawn ? 109 : night ? 87 : 101;
  const left = dawn ? 309 : night ? 346 : 140,
    right = dawn ? 436 : night ? 483 : 640;
  // Ridges converge at the horizon. A second, oblique swell splits
  // their highlights; the specular path follows the same moving crests.
  const clock = t / (night ? 14.7 : dawn ? 7.3 : 9.7);
  for (let i = 0; i < 23; i++) {
    const q = ((i + clock) % 23) / 23;
    const z = q * q;
    const y = horizon + depth * z;
    const fade = ease(q * 9) * ease((1 - q) * 8);
    const width = 13 + z * (dawn ? 38 : 56);
    for (let u = left; u < right; u += 5) {
      const cross = sin(u * 0.061 + i * 3.1 + t * 0.49) + 0.55 * cos(u * 0.16 - i * 9 - t * 0.72);
      const v = round(y + (1 + z * 3) * cross);
      if (v < horizon || (night && u < 373 && v > 222)) continue;
      const edge = fade * ease((u - left) / 12) * ease((right - u) / 14);
      const specular = light * Math.exp(-(((u - x + cross * width * 0.39) / width) ** 2));
      const crest = 0.5 + 0.5 * sin(i * 83 + u * 0.13 + cross + t * 0.79);
      c.globalAlpha = edge * (0.06 + 0.15 * z);
      c.fillStyle = water?.shadow ?? (night ? "#071636" : "#491948");
      c.fillRect(u, v + 1, 5, 1 + round(3 * z));
      c.globalAlpha = edge * (0.1 * crest + specular * (0.24 + 0.66 * crest));
      c.fillStyle = night
        ? "#c8f5ff"
        : crest > 0.62
          ? (water?.foam ?? "#fff7b0")
          : (water?.glint ?? "#ffaf47");
      c.fillRect(u, v, round(3 + 5 * crest), 1 + round(z * crest));
    }
  }
  c.globalAlpha = 1;
  if (night) {
    for (const [u, v] of [
      [305, 245],
      [329, 249],
      [365, 248],
    ]) {
      const age = (clock + u * 0.006) % 1;
      c.fillStyle = "#b6ecff";
      c.globalAlpha = 0.7 * sin(age * PI) ** 2;
      for (let j = 0; j < 21; j++) {
        const rise = Math.max(0, 1 - ((age - 0.38) * 4) ** 2) * (5 + 4 * cos(j * 17));
        c.fillRect(round(u + j - 9 + age * 7), round(v - rise + sin(j) * 2 + age * 4), 3, 2);
      }
    }
    c.globalAlpha = 1;
  }
}

export function paint(
  c: Brush,
  { sky, land }: Artwork,
  phase: DayPhase,
  minutes: number,
  t: number,
  portraitLeft: number | undefined,
  cropTop = 0
) {
  const narrow = portraitLeft !== undefined;
  const p = (minutes % 240) / 240;
  const hour = Math.floor(p * 4);
  const stops = lighting[phase];
  const blend = (i: number) =>
    stops[hour][i] + (stops[hour + 1][i] - stops[hour][i]) * (4 * p - hour);
  const night = phase === "night",
    dusk = phase === "evening",
    dawn = phase === "early-morning";
  c.imageSmoothingEnabled = false;
  const solar = dawn || dusk ? sun(dawn, p * 240, cropTop) : undefined;
  if (solar) c.globalAlpha = 0.32 + 0.63 * ease(1 - Math.abs(solar.y - 170) / 170);
  c.drawImage(sky, 0, 0, 640, 360, round(-15 + 15 * sin(t * 0.041)), 0, 670, 360);
  c.globalAlpha = 1;
  const warmth = phase === "morning" || phase === "afternoon";
  const tint = warmth ? "255,150,64" : phase === "late-night" ? "131,75,127" : "23,18,77";
  c.fillStyle = `rgba(${tint},${blend(0) * (solar ? 0.16 : 1)})`;
  c.fillRect(0, -144, 640, 504);
  const x =
    solar?.x ??
    round(
      (night ? (narrow ? 370 : 401) : narrow && phase === "afternoon" ? 429 : 403) +
        (p - 0.5) * (narrow ? 29 : 78)
    );
  const y =
    solar?.y ??
    round(
      night
        ? 104 - 63 * sin(p * 2.3) + Math.max(0, cropTop - 7) * (0.45 + 0.55 * sin(p * 2.3))
        : 64 - 39 * sin(p * PI) + cropTop
    ) - (narrow && (night || phase === "afternoon") ? 69 : 0);
  if (phase !== "late-night") {
    const radius = solar?.radius ?? (night ? 30 : 24);
    if (solar) {
      glow(c, x, solar.horizon, 176, "#ff873d", 0.72 * solar.light);
      glow(c, x, y, 108, "#ffbf53", 0.93 * solar.light);
      glow(c, x, y, 57, "#ffed87", solar.light);
      const stars = dawn ? 1 - ease(p * 4) : ease((p - 0.87) * 8);
      if (stars > 0) {
        c.globalAlpha = stars * 0.72;
        c.fillStyle = "#ffecd1";
        for (let i = 0; i < 98; i++)
          c.fillRect(round(320 + 319 * sin(i * 37)), round(43 + 62 * sin(i * 13)), 1, 1);
        c.globalAlpha = 1;
      }
    } else glow(c, x, y, 132, night ? "#8acfff" : "#ffcf83");
    const disc = c.createLinearGradient(0, y - radius, 0, y + radius);
    disc.addColorStop(0, night ? "#d7eaff" : "#fffde4");
    disc.addColorStop(0.62, night ? "#e4f8ff" : "#fff6ad");
    disc.addColorStop(1, night ? "#b1daff" : solar && y > 115 ? "#ffb252" : "#ffe79a");
    c.fillStyle = disc;
    for (let j = -radius; j <= radius; j++) {
      if (solar && y + j >= solar.horizon) break;
      const w = round(Math.sqrt((radius + 0.35) ** 2 - j ** 2));
      c.fillRect(x - w, y + j, 2 * w + 1, 1);
    }
    if (night) {
      c.fillStyle = "#83b6e337";
      for (const [u, v, r] of [
        [-12, -11, 9],
        [-17, -3, 7],
        [-7, 2, 6],
        [1, 8, 5],
        [9, -8, 6],
        [17, -5, 4],
        [12, 3, 3],
        [-8, 15, 3],
        [-14, 16, 2],
        [7, -18, 3],
      ]) {
        for (let j = -r; j <= r; j++) {
          const w = round(Math.sqrt(r * r - j * j));
          const edge = round(sin(j * 3 + u) + cos(j * 1.4 + v));
          c.fillRect(x + u - w + edge, y + v + j, 2 * w + 1, 1);
        }
      }
      for (let i = 0; i < 55; i++) {
        const d = round(26 * Math.sqrt(i / 55));
        const u = x + round(d * cos(i * 7)),
          v = y + round(d * sin(i * 7));
        c.fillStyle = "#699bc755";
        c.fillRect(u, v, 1 + (i % 3), 1);
        c.fillStyle = "#ffffff99";
        c.fillRect(u, v + 1, 1 + (i % 2), 1);
      }
    }
  }
  const water = dusk ? eveningWater(p) : undefined;
  if (water && solar) {
    const sea = c.createLinearGradient(0, 175, 0, 282);
    sea.addColorStop(0, water.horizon);
    sea.addColorStop(0.35, water.deep);
    sea.addColorStop(1, water.shallows);
    c.fillStyle = sea;
    c.fillRect(0, 175, 640, 185);
    reflections(c, x, t, phase, solar.light, water);
  }
  const bakeryPortrait = narrow && phase === "morning";
  if (bakeryPortrait) {
    c.drawImage(sky, 0, 504, 144, 144, portraitLeft, 0, 144, 144);
    // The crown continues the landscape canopy above y=0 in both exposures.
    c.drawImage(sky, 272, 552, 48, 48, 404, -48, 48, 48);
  }
  c.drawImage(land, 0, 0, 640, 360, 0, 0, 640, 360);
  const exposure = blend(1);
  const ground = narrow && (phase === "morning" || dusk);
  if (ground) c.drawImage(sky, 320, 360, 320, 144, portraitLeft, 360, 320, 144);
  if (exposure > 0) {
    c.globalAlpha = exposure;
    c.drawImage(land, 0, land.naturalHeight - 360, 640, 360, 0, 0, 640, 360);
    if (bakeryPortrait) c.drawImage(sky, 272, 600, 48, 48, 404, -48, 48, 48);
    if (ground) c.drawImage(sky, 320, 504, 320, 144, portraitLeft, 360, 320, 144);
    c.globalAlpha = 1;
  }
  if (dawn) {
    // The projected waterline is already in the plate. Displace only the ripples.
    for (let j = 0; j < 64; j++) {
      const dx = round((1 + j * 0.09) * sin(t * 2 + j * 3.42));
      c.drawImage(land, 366, 360 + j, 261, 1, 66 + dx, 183 + 2 * j, 261, 2);
    }
    c.fillStyle = "#ffcc8970";
    for (let i = 0; i < 10; i++) {
      const drift = (t * 0.4 + i * 0.37) % 1;
      c.fillRect(
        272 + i * 5 + round(4 * drift),
        210 - round(i * 2.2) + round(3 * drift),
        round(8 * sin(PI * drift)),
        1
      );
    }
  }
  if (night || dawn) reflections(c, x, t, phase, solar?.light ?? 0.9);
  if (water && solar) {
    surf(c, t, x, solar.light, water);
    c.drawImage(land, 0, 360, 640, 144, 0, 175, 640, 144);
    if (exposure > 0) {
      c.globalAlpha = exposure;
      c.drawImage(land, 0, 504, 640, 144, 0, 175, 640, 144);
      c.globalAlpha = 1;
    }
  }
  if (night || dusk) bay(c, land, night, t, p);
  if (phase === "morning") cafe(c, land, t, p, narrow);
  if (dawn) crossing(c, land, t, p);
  if (phase === "afternoon" || phase === "late-night")
    railway(c, land, t, phase === "late-night", minutes);
  if (phase === "afternoon" || dawn || dusk) {
    for (let i = 0; i < 5; i++) {
      const u = round((t * 17 + i * 17) % 676) - 20,
        level = 54 + i * 4 + sin(t * 0.42 + i) * 8,
        v = round(
          level -
            (solar
              ? ease((155 - Math.abs(u - x)) / 108) * Math.max(0, level - y + solar.radius + 9)
              : 0)
        );
      if (phase === "afternoon") {
        c.globalAlpha = ease((u - 320) / 40);
      }
      const flap = round(2 * sin(6 * t + i) * Math.max(0, sin(t * 0.7 + i)));
      c.fillStyle = "#422641";
      c.fillRect(u - 1, v, 3, 1);
      for (const side of [-1, 1]) {
        c.fillRect(u + side * 2 - 1, v - 1, 3, 1);
        c.fillRect(u + side * 4 - 1, v - 1 + round(flap / 2), 2, 1);
        c.fillRect(u + side * 5, v - 1 + flap, 1, 1);
      }
      c.globalAlpha = 1;
    }
  }
  c.fillStyle = `rgba(${tint},${blend(2)})`;
  c.fillRect(0, -144, 640, ground ? 648 : 504);
  if (dawn || dusk) {
    const light = dusk ? p : 1 - p;
    const rim = ease(1 - Math.abs(y - (dawn ? 183 : 175)) / 68);
    if (rim > 0) {
      glow(c, x, dawn ? 184 : 176, 64, "#ffd576", rim * 0.32);
      for (const [u, v] of dawn
        ? [
            [292, 130],
            [457, 179],
            [218, 136],
          ]
        : [
            [463, 229],
            [186, 132],
            [258, 136],
          ]) {
        glow(c, u, v, 24, "#ffb743", rim * 0.29);
      }
    }
    if (dusk) {
      for (let j = 0; j < 9; j++)
        glow(c, 112 + j * 16, 97 + j * 4.8 + 25 * sin((j / 9) * PI), 19, "#ff9f43", light * 0.76);
      glow(
        c,
        541,
        128,
        24,
        "#fff198",
        light * (0.54 + 0.46 * Math.max(0, sin((t * PI) / 13)) ** 32)
      );
    } else {
      for (const [u, h] of bridgeLamps)
        glow(c, u, bridgeDeck(u) - h + round(h / 7), h, "#ffbc53", light);
      glow(c, 309, 143, 12, "#ffaf50", light * 0.65);
      for (const u of [525, 553, 608]) glow(c, u, 153, 29, "#ffb349", light * 0.83);
    }
  }
}
