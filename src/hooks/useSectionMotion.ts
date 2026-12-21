"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useReducedData } from "@/hooks/useReducedData";

/** Enhance only sections below the initial viewport. Keep the server DOM visible. */
export function useSectionMotion() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const { reducedData } = useReducedData();
  useEffect(() => {
    const section = ref.current;
    if (
      !section ||
      reduceMotion ||
      reducedData ||
      typeof IntersectionObserver === "undefined" ||
      !section.animate ||
      section.getBoundingClientRect().top < window.innerHeight
    )
      return;

    let animation: Animation | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      animation = section.animate(
        [
          { opacity: 0.75, transform: "translateY(8px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 350, easing: "ease-out" }
      );
    });
    observer.observe(section);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [reduceMotion, reducedData]);
  return ref;
}
