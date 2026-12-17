"use client";

import "./installThreeConsole";
import { useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { CameraRig } from "../effects/light/CameraRig";
import { Inspection, PerspectiveToggle } from "../effects/light/HUD";
import type { Target } from "../effects/light/survey";
import { SceneCanvas } from "../SceneCanvas";

let preferredThird = false;
export default function LightScene() {
  const [third, setThird] = useState(preferredThird);
  const [targets, setTargets] = useState<Target[]>([]);
  const still = usePrefersReducedMotion();
  return (
    <>
      <PerspectiveToggle
        third={third}
        toggle={() => {
          preferredThird = !third;
          setTargets([]);
          setThird(preferredThird);
        }}
      />
      {third && targets.length > 0 && <Inspection targets={targets} />}
      <SceneCanvas
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ fov: 75, position: [0, 0, 40], near: 0.1, far: 80 }}
      >
        <color
          attach="background"
          args={["#ffffff"]}
        />
        <fog
          attach="fog"
          args={["#ffffff", 40, 70]}
        />
        <ambientLight intensity={3} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
        />
        <CameraRig
          onSurvey={setTargets}
          third={third}
          still={still}
        />
      </SceneCanvas>
    </>
  );
}
