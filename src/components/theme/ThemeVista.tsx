"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

// Read by animation loops without scheduling React renders.
export const vista = { progress: 0, active: false, visit: 0 };

export function ThemeVista() {
  const { theme } = useTheme();
  const [active, setActive] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = end.current;
    if (!element) return;
    let bottom = 0;
    let height = 0;
    const update = () => {
      const remaining = bottom - window.scrollY;

      const progress = height ? Math.min(1, Math.max(0, 1 - remaining / height)) : 0;
      if (progress === vista.progress) return;
      if (progress < 0.4 && vista.progress >= 0.4) vista.visit++;
      const enabled = progress >= (vista.active ? 0.9 : 0.95);
      if (enabled !== vista.active) {
        vista.active = enabled;
        setActive(enabled);
      }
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
      vista.active = false;
      vista.visit++;
      vista.progress = 0;
      document.documentElement.style.removeProperty("--vista");
    };
  }, []);
  return (
    <div
      ref={end}
      data-vista
    >
      {active && (theme === "dark" || theme === "ethereal") && (
        <button
          type="button"
          className="sr-only focus:not-sr-only focus:fixed focus:top-24 focus:left-4 focus:z-30 focus:rounded-full focus:bg-background focus:p-3"
          onClick={() => window.dispatchEvent(new Event("vista-action"))}
        >
          {theme === "dark" ? "Burst nearest star" : "Call a koi"}
        </button>
      )}
    </div>
  );
}
