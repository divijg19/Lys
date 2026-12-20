"use client";

/**
 * usePrefersReducedMotion
 * Lightweight hook to read the user's reduced motion preference.
 * Returns true if the user requests reduced motion.
 */
import { createContext, useContext, useEffect, useState } from "react";

export const ReduceMotion = createContext(false);

export function usePrefersReducedMotion(): boolean {
  const [prefers, setPrefers] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = () => setPrefers(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const reduced = useContext(ReduceMotion);
  return prefers || reduced;
}
