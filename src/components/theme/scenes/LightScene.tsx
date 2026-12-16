"use client";

import "./installThreeConsole";
import { useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { CameraRig } from "../effects/light/CameraRig";
import { PerspectiveToggle } from "../effects/light/HUD";
import { SceneCanvas } from "../SceneCanvas";

let preferredThird = false;
export default function LightScene() {
  const [third, setThird] = useState(preferredThird);
  const still = usePrefersReducedMotion();
  return (
    <>
      <PerspectiveToggle
        third={third}
        toggle={() => {
          preferredThird = !third;
          setThird(preferredThird);
        }}
      />
      <SceneCanvas
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ fov: 58, position: [0, 0, 40], near: 0.1, far: 110 }}
      >
        <color
          attach="background"
          args={["#f6f8ff"]}
        />
        <fog
          attach="fog"
          args={["#f6f8ff", 9, 62]}
        />
        <ambientLight intensity={1.4} />
        <directionalLight
          position={[5, 8, 3]}
          intensity={2.4}
        />
        <CameraRig
          third={third}
          still={still}
        />
      </SceneCanvas>
      <div
        className="absolute inset-0 bg-white/65"
        style={{ opacity: "calc(1 - var(--vista, 0))" }}
      />
    </>
  );
}
