import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { isBackground, surfacePoint } from "@/lib/interactionSurface";
import { isScrollLocked } from "@/lib/scrollLock";

export function usePointerSurface(
  still: boolean,
  wake: (seconds: number) => void,
  onRipple: (x: number, y: number) => void
) {
  const canvas = useThree((s) => s.gl.domElement);
  const pointer = useRef({ x: 0.5, y: 0.5, active: false });
  useEffect(() => {
    const p = pointer.current;
    if (still) return;
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    let rect = canvas.getBoundingClientRect();
    const observer = new ResizeObserver(() => {
      rect = canvas.getBoundingClientRect();
    });
    observer.observe(canvas);
    let press: PointerEvent | null = null;
    const leave = () => {
      press = null;
      if (p.active) {
        p.active = false;
        wake(0.55);
      }
    };
    const allowed = (e: PointerEvent) => e.isPrimary && isBackground(e.target) && !isScrollLocked();
    const move = (e: PointerEvent) => {
      if (!allowed(e)) return leave();
      if (press && Math.hypot(press.clientX - e.clientX, press.clientY - e.clientY) > 7)
        press = null;
      if (e.pointerType === "touch" && !press) return leave();
      const point = surfacePoint(e.clientX, e.clientY, rect);
      p.x = point.x;
      p.y = point.y;
      p.active = true;
      wake(0.45);
    };
    window.addEventListener("pointermove", move, options);
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 || !allowed(e)) return leave();
        press = e;
        move(e);
      },
      options
    );
    window.addEventListener(
      "pointerup",
      (e) => {
        if (
          press &&
          press.pointerId === e.pointerId &&
          allowed(e) &&
          Math.hypot(press.clientX - e.clientX, press.clientY - e.clientY) <= 7 &&
          !window.getSelection()?.toString()
        ) {
          const point = surfacePoint(e.clientX, e.clientY, rect);
          onRipple(point.x, point.y);
          wake(2.6);
        }
        press = null;
        if (e.pointerType !== "mouse") leave();
      },
      options
    );
    window.addEventListener(
      "pointerout",
      (e) => {
        if (!e.relatedTarget) leave();
      },
      options
    );
    window.addEventListener("pointercancel", leave, options);
    window.addEventListener("blur", leave, options);
    window.addEventListener("scroll", leave, options);
    return () => {
      events.abort();
      observer.disconnect();
      p.active = false;
    };
  }, [canvas, still, wake, onRipple]);
  return pointer;
}
