"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/*
 * Framer Motion's lazy feature loading, as one client boundary.
 *
 * `m` components are tiny; the animation engine they need is a separate module, imported on
 * demand. With every consumer on `m`, that module is not part of the initial scripts. `domMax`
 * is required rather than `domAnimation` because the expertise grid animates layout.
 *
 * `features` is a function, and functions cannot cross the server/client boundary, which is why
 * this provider exists instead of living in the root layout.
 */
const loadFeatures = () => import("framer-motion").then((mod) => mod.domMax);

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion
      features={loadFeatures}
      strict
    >
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
