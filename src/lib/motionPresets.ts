// Shared Framer Motion variant presets for consistency across sections.
// Includes reduced-motion friendly patterns (callers must gate initial/animate when user prefers reduced motion).

import type { Variants } from "framer-motion";

// Simple fade + slight upward motion
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", duration: 0.8 },
  },
};

// Stagger container factory so we can vary delay per section
export const staggerContainer = (stagger = 0.15, delayChildren = 0): Variants => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});
