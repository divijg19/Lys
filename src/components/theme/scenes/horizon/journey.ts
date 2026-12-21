import { type DayPhase, phases } from "@/lib/day";
import { type Artwork, paint, solarSky } from "./paint";
import { type Brush, glow } from "./sprites";
import { ease } from "./train";

export const scenes = {
  "late-night": { name: "The Last Train", center: 307, minutes: 100 },
  "early-morning": { name: "The Old Crossing", center: 359, minutes: 392 },
  morning: { name: "Via del Ponte", center: 292, minutes: 585 },
  afternoon: { name: "The Slow Hours", center: 307, minutes: 855 },
  evening: { name: "Where the Sun Rests", center: 362, minutes: 1132 },
  night: { name: "Under a Silver Sky", center: 319, minutes: 1340 },
};
export const nextPhase = (phase: DayPhase) => phases[(phases.indexOf(phase) + 1) % phases.length];
export type View = { phase: DayPhase; minutes: number };
export const travelSeconds: Record<DayPhase, number> = {
  "late-night": 3.7,
  "early-morning": 4.6,
  morning: 3.5,
  afternoon: 4.1,
  evening: 4.8,
  night: 4.4,
};

export function compose(
  c: Brush,
  get: (phase: DayPhase) => Artwork,
  from: View,
  t: number,
  to?: View,
  progress = 0,
  cropTop = 0
) {
  const { width, height } = c.canvas;
  const portrait = height > 360;
  const offset = (height - 360) / 2;
  const phase = from.phase;
  const passing = phase === "morning" || phase === "late-night";
  const motion = passing ? progress * 0.58 + ease(progress) * 0.42 : ease(progress);
  const x = Math.round((width + 256) * motion) - 128;
  function draw({ phase, minutes }: View, shift: number) {
    const art = get(phase);
    const left = Math.round(((640 - width) * (scenes[phase].center - 160)) / 320);
    c.save();
    c.translate(-left + shift, offset);
    // Keep the bakery roof attached to the façade during a pan.
    const start = phase === "morning" ? left : left - shift;
    if (phase === "early-morning" || phase === "evening")
      solarSky(c, phase === "early-morning", minutes % 240);
    if (portrait) c.drawImage(art.sky, 0, 360, 320, 144, start, -144, 320, 144);
    paint(c, art, phase, minutes, t, portrait ? left : undefined, cropTop);
    if (portrait) {
      const overlap = phase === "morning" ? 48 : 36;
      c.drawImage(art.sky, 0, 504, 320, overlap, start, 0, 320, overlap);
      if (phase !== "morning" && phase !== "evening")
        c.drawImage(art.sky, 320, 360, 320, 180, start, 324, 320, 180);
    }
    c.restore();
  }
  c.imageSmoothingEnabled = false;
  if (!to) {
    draw(from, 0);
    return;
  }
  // Pan each location up to the solid spine of the foreground sprite.
  // Both sides remain complete even when paused halfway through the passage.
  const pan = passing ? 12 : phase === "evening" ? 64 : 38;
  if (x < width) draw(from, Math.min(Math.max(0, x), Math.round(pan * motion)));
  if (x > 0) {
    c.save();
    c.beginPath();
    c.rect(0, 0, x, height);
    c.clip();
    draw(to, -Math.min(Math.max(0, width - x), Math.round(pan * (1 - motion))));
    c.restore();
  }
  c.drawImage(get(from.phase).sky, 640, 324 - height / 2, 256, height, x - 128, 0, 256, height);
  // Let each practical light wash over the arriving surfaces as it passes.
  if (phase === "night" || phase === "early-morning") {
    glow(
      c,
      x - (phase === "night" ? 2 : 30),
      height / 2 - 34,
      115,
      "#ffb751",
      0.38 * Math.sin(progress * Math.PI)
    );
  }
  if (phase === "night" || phase === "late-night") {
    c.fillStyle = "#cce6ff88";
    for (let i = 0; i < 40; i++) {
      const u = x - 60 + ((i * 71) % 118);
      const v = (t * 134 + i * 53) % height;
      c.fillRect(u, Math.round(v), 1, 1 + (i % 6));
    }
  }
}
