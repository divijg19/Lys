import { describe, expect, it } from "vitest";
import { resolveFrameloop } from "@/lib/sceneFrameloop";

describe("resolveFrameloop", () => {
  it("keeps an always loop when motion is allowed", () => {
    expect(resolveFrameloop("always", false)).toBe("always");
    expect(resolveFrameloop(undefined, false)).toBe("always");
  });

  it("turns an always loop into a still frame under reduced motion", () => {
    expect(resolveFrameloop("always", true)).toBe("demand");
    expect(resolveFrameloop(undefined, true)).toBe("demand");
  });

  it("leaves an already on-demand or never loop alone", () => {
    expect(resolveFrameloop("demand", true)).toBe("demand");
    expect(resolveFrameloop("never", true)).toBe("never");
  });
});
