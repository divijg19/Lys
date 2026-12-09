"use client";

import { Suspense, useEffect, useState } from "react";
import { SceneCanvas } from "@/components/theme/SceneCanvas";
import type { SkyVariant } from "./layers/SkyGradientPlane";
import { DayScene } from "./phases/DayScene";
import { NightCityScene } from "./phases/NightCityScene";
import { SunriseScene } from "./phases/SunriseScene";
import { SunsetScene } from "./phases/SunsetScene";
import { HorizonPostFX } from "./postfx/HorizonPostFX";

interface HorizonTheaterCanvasProps {
  variant: SkyVariant;
  isCalm?: boolean;
}

export function HorizonTheaterCanvas({ variant, isCalm = false }: HorizonTheaterCanvasProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Quality is not tied to motion: a reduced-motion visitor gets the same still frame as
  // everyone else. Low-data never reaches this canvas -- the scene falls back to CSS first.
  const pixelSize = 3.0;
  const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio * 0.7, 0.85) : 0.75;

  return (
    <SceneCanvas
      fallback={null}
      dpr={dpr}
      camera={{ position: [0, 0, 5], fov: 50 }}
      // Demand always renders at least the first frame; `active={!isCalm}` below stops the
      // animation, which is what makes a reduced-motion scene a still image.
      frameloop="demand"
      gl={{
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      }}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <Suspense fallback={null}>
        {variant === "sunrise" && (
          <SunriseScene
            active={!isCalm}
            pixelSize={pixelSize}
          />
        )}
        {variant === "sunset" && (
          <SunsetScene
            active={!isCalm}
            pixelSize={pixelSize}
          />
        )}
        {variant === "night-city" && (
          <NightCityScene
            active={!isCalm}
            pixelSize={pixelSize}
          />
        )}
        {variant === "day" && (
          <DayScene
            active={!isCalm}
            pixelSize={pixelSize}
          />
        )}

        <HorizonPostFX
          enabled={!isCalm}
          variant={variant}
        />
      </Suspense>
    </SceneCanvas>
  );
}
