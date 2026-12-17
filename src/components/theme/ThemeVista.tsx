"use client";

import { useEffect, useRef } from "react";

// Read by animation loops without scheduling React renders.
export const vista = { progress: 0, journey: 0 };

export function ThemeVista() {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = end.current;
    if (!element) return;
    let bottom = 0;
    let height = 0;
    const update = () => {
      const remaining = bottom - window.scrollY;
      vista.journey = bottom ? Math.min(1, Math.max(0, window.scrollY / bottom)) : 0;
      const progress = height ? Math.min(1, Math.max(0, 1 - remaining / height)) : 0;
      if (progress === vista.progress) return;
      vista.progress = progress;
      document.documentElement.style.setProperty("--vista", String(vista.progress));
    };
    const measure = () => {
      height = element.offsetHeight;
      bottom = height ? document.documentElement.scrollHeight - window.innerHeight : 0;
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(element);
    measure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      vista.journey = vista.progress = 0;
      document.documentElement.style.removeProperty("--vista");
    };
  }, []);
  return (
    <div
      ref={end}
      data-vista
      aria-hidden="true"
    />
  );
}
