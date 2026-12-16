import { fireEvent, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { usePointerSurface } from "@/hooks/usePointerSurface";

const canvas = document.createElement("canvas");
vi.mock("@react-three/fiber", () => ({ useThree: () => canvas }));
function setup() {
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
  const ripple = vi.fn();
  const wake = vi.fn();
  const hook = renderHook((still: boolean) => usePointerSurface(still, wake, ripple), {
    initialProps: false,
  });
  return { ...hook, ripple };
}
const tap = {
  clientX: 200,
  clientY: 60,
  button: 0,
  isPrimary: true,
  pointerId: 3,
  pointerType: "touch",
};
it("accepts a tap above the former horizon, releases the bend and cleans up on reduced motion", () => {
  const { ripple, result, rerender } = setup();
  fireEvent.pointerDown(document.body, tap);
  expect(result.current.current.active).toBe(true);
  fireEvent.pointerUp(document.body, tap);
  expect(result.current.current.active).toBe(false);
  expect(ripple).toHaveBeenCalledWith(0.25, 0.9);
  rerender(true);
  fireEvent.pointerDown(document.body, tap);
  fireEvent.pointerUp(document.body, tap);
  expect(ripple).toHaveBeenCalledTimes(1);
});
it("ignores drags returning to their origin, scrolling, cancelled touches and secondary clicks", () => {
  const { ripple } = setup();
  for (const interrupt of [
    () => fireEvent.pointerMove(document.body, { ...tap, clientX: 320 }),
    () => fireEvent.scroll(window),
    () => fireEvent.pointerCancel(document.body, tap),
  ]) {
    fireEvent.pointerDown(document.body, tap);
    interrupt();
    fireEvent.pointerUp(document.body, tap);
  }
  fireEvent.pointerDown(document.body, { ...tap, button: 2 });
  fireEvent.pointerUp(document.body, tap);
  expect(ripple).not.toHaveBeenCalled();
});
