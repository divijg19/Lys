"use client";

import "./installThreeConsole";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FlowingPlane } from "../effects/FlowingPlane";
import { SceneCanvas } from "../SceneCanvas";

export default function EtherealScene() {
  const still = usePrefersReducedMotion();
  return (
    <>
      <SceneCanvas
        orthographic
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={{ antialias: false }}
      >
        <FlowingPlane still={still} />
      </SceneCanvas>
      <div
        className="absolute inset-0 bg-background/50"
        style={{ opacity: "calc(1 - var(--vista, 0))" }}
      />
    </>
  );
}
