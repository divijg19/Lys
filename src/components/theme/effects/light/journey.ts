// Scrolling can bring the encounter forward, but cannot replay the blast.
export function advanceFlight(time: number, delta: number, scroll: number) {
  const next = time + Math.min(delta, 0.12);
  return Math.max(next, Math.min(1, scroll / 0.94) * impact);
}
export const impact = 32;
export const settled = impact + 3.5;
