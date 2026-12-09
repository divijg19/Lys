/**
 * @file: src/components/theme/scenes/EtherealScene.tsx
 * @description: Renders the Ethereal theme using a robust, single-plane interaction model.
 */

"use client";

// Installs the Three.js console filter at module scope, before the scene mounts.
import "./installThreeConsole";

import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import { Color, type Vector3 } from "three";
import { SceneCanvas } from "@/components/theme/SceneCanvas";
import { usePointerSurface } from "@/hooks/usePointerSurface";
import { cssVarToThreeColor } from "@/lib/threeColor";
import { cn } from "@/lib/utils";
import { type RippleData, Ripples } from "../effects/ethereal/Ripples";
import { type WispData, Wisps } from "../effects/ethereal/Wisps";
import { FlowingPlane } from "../effects/FlowingPlane";

/*
 * The colours the scene uses.
 *
 * The *foreground* variants are what the interaction effects are drawn in. The pastel tokens are
 * the field itself -- a lavender ring on a lavender wash is invisible, which is exactly what
 * happened: the echo read clearly over the white parts of the background and disappeared over
 * the tinted parts. The deep tones are what the theme already defines as "the colour to put on
 * this background", and they read on every part of it.
 */
type ThemeColors = {
  primary: Color;
  secondary: Color;
  accent: Color;
  primaryForeground: Color;
  accentForeground: Color;
};

/* Bounds, not a queue: the oldest effect is dropped when a new one arrives. */
const MAX_RIPPLES = 4;
const MAX_WISPS = 2;

const SceneContent = ({ motionEnabled }: { motionEnabled: boolean }) => {
  const [ripples, setRipples] = useState<RippleData[]>([]);
  const [wisps, setWisps] = useState<WispData[]>([]);
  const clickRef = useRef<{ point: Vector3; id: number } | null>(null);
  const [isMounted, setMounted] = useState(false);
  const [themeColors, setThemeColors] = useState<ThemeColors>({
    primary: new Color(),
    secondary: new Color(),
    accent: new Color(),
    primaryForeground: new Color(),
    accentForeground: new Color(),
  });

  /*
   * One clock for the whole scene.
   *
   * The ripples and the wisps are spawned from DOM pointer events, but they are aged against
   * `@react-three/fiber`'s clock inside `useFrame`. Those two clocks have different origins: the
   * event timestamp counts from the page's time origin, while `clock.getElapsedTime()` counts from
   * the moment the canvas mounted. The canvas always mounts *after* the page did, so the age
   * computed from the two came out negative -- every ripple and wisp was invisible, never expired,
   * and stayed in the scene forever, growing the state, the meshes and the draw calls with every
   * click.
   *
   * The scene's own clock is now used for both ends of the comparison: it is read here, at spawn
   * time, and read again in the effect that ages it. `clock.elapsedTime` is the raw accumulator,
   * so reading it does not advance the clock the way `getElapsedTime()` does.
   */
  const clock = useThree((state) => state.clock);

  /*
   * A monotonic counter, so two effects spawned in the same millisecond cannot collide on a
   * React key. `performance.now()` has millisecond resolution and was used for this before.
   */
  const nextId = useRef(1);

  useEffect(() => {
    const updateThemeColors = () => {
      setThemeColors({
        primary: cssVarToThreeColor("--primary"),
        secondary: cssVarToThreeColor("--secondary"),
        accent: cssVarToThreeColor("--accent"),
        primaryForeground: cssVarToThreeColor("--primary-foreground"),
        accentForeground: cssVarToThreeColor("--accent-foreground"),
      });
    };

    updateThemeColors();
    setMounted(true);
    const observer = new MutationObserver(updateThemeColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (motionEnabled) return;
    setRipples([]);
    setWisps([]);
    clickRef.current = null;
  }, [motionEnabled]);

  const handleRemoveRipple = useCallback(
    (id: number) => setRipples((prev) => prev.filter((r) => r.id !== id)),
    []
  );
  const handleRemoveWisp = useCallback(
    (id: number) => setWisps((prev) => prev.filter((w) => w.id !== id)),
    []
  );

  /*
   * The interaction is handled on the window, not on the canvas.
   *
   * The scene is a background: it sits behind the page content, in a layer at `-z-50`, so a
   * pointer never reaches the canvas. That was measured, not assumed: across the whole page, at
   * every scroll position, the canvas was the hit target at 0 of 544 sampled points. The effects
   * were therefore not merely broken, they were *unreachable* -- no click could ever have
   * raised a ripple.
   *
   * So the pointer is read from the window, and the click is projected onto the scene's plane
   * with the scene's own camera. A click on a real control -- a link, a button, a form field --
   * is left alone, so the page keeps behaving exactly as it did.
   *
   * The gestures are the ones the theme was designed with: a click raises a ripple, a right
   * click lifts wisps. The right click no longer suppresses the browser's context menu: that
   * suppression was acceptable while the handler could only fire on the canvas, but from the
   * window it would take the menu away from the whole page.
   */
  /*
   * One pointer source for the whole scene.
   *
   * The pointer is placed on a surface that faces the camera, so an effect appears under the
   * cursor rather than tens of units away on the grazing floor. Moves are projected at most
   * once per animation frame and never re-render React; presses spawn effects and hand the plane
   * its impulse through refs.
   */
  const { surface: pointerSurface } = usePointerSurface({
    enabled: motionEnabled,
    onSample: (sample, phase) => {
      if (phase === "press") {
        const id = nextId.current++;
        clickRef.current = { point: sample.surface.clone(), id };
        setRipples((prev) => [
          ...prev.slice(-(MAX_RIPPLES - 1)),
          { id, position: sample.surface.clone(), creationTime: clock.elapsedTime },
        ]);
      } else if (phase === "secondary") {
        setWisps((prev) => [
          ...prev.slice(-(MAX_WISPS - 1)),
          {
            id: nextId.current++,
            position: sample.surface.clone(),
            creationTime: clock.elapsedTime,
          },
        ]);
      }
    },
  });

  return (
    <>
      {/* --- VISUAL ELEMENTS --- */}
      {isMounted && (
        <>
          <FlowingPlane
            primaryColor={themeColors.primary}
            secondaryColor={themeColors.secondary}
            accentColor={themeColors.accent}
            pointer={pointerSurface}
            click={clickRef}
          />
          <Ripples
            ripples={ripples}
            onComplete={handleRemoveRipple}
            color={themeColors.primaryForeground}
          />
          <Wisps
            wisps={wisps}
            onComplete={handleRemoveWisp}
            color={themeColors.accentForeground}
          />
        </>
      )}
    </>
  );
};

const EtherealScene = () => {
  const [isLowData, setIsLowData] = useState(false);
  const [isReduceMotion, setIsReduceMotion] = useState(false);

  useEffect(() => {
    const update = () => {
      const root = document.documentElement;
      setIsLowData(root.hasAttribute("data-low-data"));
      setIsReduceMotion(root.hasAttribute("data-reduce-motion"));
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-low-data", "data-reduce-motion"],
    });
    return () => observer.disconnect();
  }, []);

  // Interactive motion is off when the visitor asked for less motion or is on a constrained
  // connection. The scene itself still renders (frozen under reduced motion).
  const motionEnabled = !isLowData && !isReduceMotion;

  return (
    <div className="pointer-events-auto absolute inset-0">
      {/*
       * The field's colour comes from here, and the plane's displacement gives it structure.
       *
       * The base layer is a gradient of the theme's own three pastels. It used to be a gradient
       * from the background to the muted colour -- two near-whites -- which made the ethereal
       * theme's background almost colourless while the rest of the theme stayed pastel. The
       * coloured washes that were layered on top of it (two radial gradients, two blobs, a
       * vignette) were an attempt to put the colour back, and they left the field paler than it
       * had been before any of them.
       *
       * The pastels at 0.2 are what the theme's tokens are for: they are light colours, and over a
       * white background they stay a wash rather than a tint.
       */}
      <div
        className={cn("-z-10 absolute inset-0 animate-dreamscape-flow")}
        style={{
          backgroundSize: "200% 200%",
          backgroundImage:
            "linear-gradient(45deg, hsl(var(--primary) / 0.2), hsl(var(--secondary) / 0.2), hsl(var(--accent) / 0.2))",
        }}
      />
      <div
        className={cn(
          "-translate-x-1/2 -translate-y-1/2 -z-10 absolute top-0 left-0 h-2/3 w-2/3 animate-float-subtle rounded-full"
        )}
        style={{
          backgroundImage:
            "radial-gradient(ellipse at center, hsl(var(--primary) / 0.2) 0%, transparent 70%)",
          animationDuration: "15s",
        }}
      />
      <div
        className={cn(
          "-z-10 absolute right-0 bottom-0 h-2/3 w-2/3 translate-x-1/2 translate-y-1/2 animate-float-subtle rounded-full"
        )}
        style={{
          backgroundImage:
            "radial-gradient(ellipse at center, hsl(var(--accent) / 0.2) 0%, transparent 70%)",
          animationDuration: "18s",
          animationDelay: "3s",
        }}
      />
      <SceneCanvas
        fallback={null}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 2, 5], fov: 75 }}
        frameloop={motionEnabled ? "always" : "demand"}
        className="absolute inset-0"
        style={{ background: "transparent" }}
      >
        <SceneContent motionEnabled={motionEnabled} />
      </SceneCanvas>
    </div>
  );
};

export default EtherealScene;
