import { expect, it } from "vitest";
import { isBackground, surfacePoint } from "@/lib/interactionSurface";

it.each([
  [35, 20, 0, 1],
  [185, 320, 0.5, 0.5],
  [335, 620, 1, 0],
])("maps viewport point %i,%i directly into plane UVs", (x, y, u, v) => {
  expect(surfacePoint(x, y, new DOMRect(35, 20, 300, 600))).toEqual({ x: u, y: v });
});
it.each(["a", "nav", "button", "form", "summary", "dialog", "label", "footer"])(
  "protects nested %s content",
  (tag) => {
    const child = document.createElement("span");
    document.createElement(tag).append(child);
    expect(isBackground(child)).toBe(false);
  }
);
