import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef } from "react";

import { isScrollLocked } from "@/lib/scrollLock";
import { adaptiveQuality, initialQuality, quality } from "./quality";

// Demand scenes wake immediately on input, then coast at about 12 fps.
export function useAmbientFrames(still: boolean, idle?: { current: number }) {
  const invalidate = useThree((s) => s.invalidate);
  const canvas = useThree((s) => s.gl.domElement);
  const sample = useMemo(adaptiveQuality, []);
  const budget = useRef({ level: initialQuality, active: false, width: 0, height: 0 });
  const timer = useRef<number>(undefined);
  const until = useRef(0);
  const wake = useCallback(
    (seconds: number) => {
      until.current = Math.max(until.current, performance.now() + seconds * 1000);
      if (!isScrollLocked() && !canvas.style.visibility && !document.hidden) invalidate();
    },
    [invalidate, canvas]
  );
  useEffect(() => {
    const resume = () => {
      if (!document.hidden) invalidate();
    };
    const lock = new MutationObserver(resume);
    lock.observe(document.body, { attributeFilter: ["style"] });
    resume();
    document.addEventListener("visibilitychange", resume);
    return () => {
      lock.disconnect();
      document.removeEventListener("visibilitychange", resume);
      window.clearTimeout(timer.current);
    };
  }, [invalidate]);
  useFrame(({ size, viewport, setDpr }, delta) => {
    window.clearTimeout(timer.current);
    const b = budget.current;
    const level = b.active ? sample(delta) : b.level;
    if (b.level !== level || b.width !== size.width || b.height !== size.height) {
      const { dpr } = quality(level, size.width, size.height, window.devicePixelRatio);
      if (viewport.dpr !== dpr) setDpr(dpr);
      Object.assign(b, { level, width: size.width, height: size.height });
    }
    b.active = false;
    if (still || document.hidden || canvas.style.visibility || isScrollLocked()) return;
    b.active = performance.now() < until.current;
    if (b.active) invalidate();
    else if (idle?.current !== 0)
      timer.current = window.setTimeout(invalidate, level === 0 ? 250 : (idle?.current ?? 75));
  });
  return wake;
}
