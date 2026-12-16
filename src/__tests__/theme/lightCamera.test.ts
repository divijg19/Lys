import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("uses time-based damping in the light theme's camera rig", () => {
  const rig = readFileSync("src/components/theme/effects/light/CameraRig.tsx", "utf8");
  expect(rig).toMatch(/frameRateIndependentFactor\(0\.05, delta\)/);
});
