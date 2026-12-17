import { expect, it } from "vitest";
import {
  advanceFlight,
  impact,
  observer,
  revealHorizon,
  settled,
} from "@/components/theme/effects/light/journey";

it("requires both a finished supernova and arrival at the Vista", () => {
  expect(revealHorizon(impact + 4, 1)).toBe(false);
  expect(revealHorizon(settled + 30, 0.8)).toBe(false);
  expect(revealHorizon(settled, 1)).toBe(true);
});

it("keeps the original autonomous approach across frame rates and limits resume jumps", () => {
  for (const hz of [30, 144]) {
    let t = 0;
    for (let i = 0; i < 8 * hz; i++) t = advanceFlight(t, 1 / hz);
    expect(t).toBeCloseTo(8);
    expect(advanceFlight(t, 60)).toBeLessThan(impact);
  }
  expect(impact).toBe(8.75);
});
it.each([0.38, 0.7, 1, 1.8, 2.4])(
  "frames the anomaly and the entire ship at aspect %f",
  (aspect) => {
    const contact = observer(5, aspect, impact);
    const wide = observer(5, aspect, impact + 2);
    const rest = observer(5, aspect, settled);
    expect(wide.distance).toBeGreaterThan(contact.distance);
    expect(rest.distance).toBeLessThan(wide.distance);
    expect(rest.centre).toBe(rest.shipZ);
    expect(observer(5, aspect, settled + 100)).toEqual(rest);
    for (const z of [40, 20, 5]) {
      const { roll, distance } = observer(z, aspect);
      const halfHeight = distance * Math.tan((75 * Math.PI) / 360);
      expect((z / 2) * Math.cos(roll) + 5).toBeLessThan(halfHeight * aspect);
      expect((z / 2) * Math.sin(roll) + 5).toBeLessThan(halfHeight);
    }
  }
);
