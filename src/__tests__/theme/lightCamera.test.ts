import { expect, it } from "vitest";
import { advanceFlight, impact, settled } from "@/components/theme/effects/light/journey";

it("preserves the encounter on a jump to the Vista and cannot replay it on reverse scroll", () => {
  expect(advanceFlight(1, 10, 1)).toBe(impact);
  expect(advanceFlight(impact, 10, 1)).toBeLessThan(settled);
  expect(advanceFlight(settled, 0.05, 0)).toBeGreaterThan(settled);
});

it("approaches at the same pace at 30 and 144 Hz", () => {
  for (const hz of [30, 144]) {
    let time = 0;
    for (let i = 0; i < hz * 20; i++) time = advanceFlight(time, 1 / hz, 0);
    expect(time).toBeCloseTo(20);
  }
});
