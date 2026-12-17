import { MathUtils } from "three";

// Original flight: z=40 to z=5 at four units per second, then a five second supernova.
export const impact = (40 - 5) / 4;
export const settled = impact + 5;
export function revealHorizon(time: number, progress: number) {
  return time >= settled && progress >= 0.95;
}
export function advanceFlight(time: number, delta: number) {
  return time + Math.min(delta, 0.12);
}

// Fit the entire side view (including the radius-five solid). Roll toward the
// long axis on portrait displays rather than reducing the ship to a speck.
export function observer(z: number, aspect: number, time = 0) {
  const roll = Math.max(0, Math.min(1, (1 - aspect) * 1.9)) * 1.18;
  const span = (z + 7) / 2;
  const extent = Math.max((span * Math.cos(roll) + 5) / aspect, span * Math.sin(roll) + 5);
  const fit = extent / Math.tan((75 * Math.PI) / 360) + 4;
  const age = time - impact;
  const withdrawal = MathUtils.smoothstep(age, -0.65, 1.9);
  const inspect = MathUtils.smoothstep(age, 2.7, settled - impact);
  const short = Math.min(aspect, 1);
  const shipZ = z + 1.55; // The prow reaches the near face at impact.
  const distance = MathUtils.lerp(MathUtils.lerp(fit, 22 / short, withdrawal), 9 / short, inspect);
  const centre = MathUtils.lerp(MathUtils.lerp(z / 2, 1, withdrawal), shipZ, inspect);
  return { roll: roll * (1 - 0.73 * inspect), distance, centre, shipZ };
}
