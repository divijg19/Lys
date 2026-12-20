/**
 * @file: src/components/theme/ThemeBackground.tsx
 * @description: The master orchestrator for rendering dynamic, theme-specific backgrounds.
 *
 * This component acts as an intelligent, data-driven renderer. It listens to the
 * active theme from `next-themes` and uses the master theme registry from `src/lib/themes.ts`
 * to dynamically select and render the correct background scene.
 *
 * It also handles the cross-fade animations between themes, ensuring smooth and
 * elegant transitions as the user explores different aesthetic universes.
 */

"use client";

import { useTheme } from "next-themes";
import { useLayoutEffect, useState } from "react";
import { type Theme, themes } from "@/lib/themes"; // The single source of truth!
import { canUseWebGL } from "./capability";
import { themeScenes } from "./themeScenes";

// Lightweight gradient backgrounds keyed by theme for low-data / reduced-motion situations.
const FALLBACK_GRADIENTS: Record<string, string> = {
  light: "bg-gradient-to-br from-white via-neutral-100 to-neutral-200",
  dark: "bg-gradient-to-br from-black via-neutral-900 to-black",
  cyberpunk: "night-city-fallback",
  ethereal: "bg-fallback-ethereal",
  horizon: "bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950",
  mirage: "bg-gradient-to-br from-orange-200 via-amber-100 to-rose-100",
  simple: "bg-gradient-to-br from-lime-50 via-stone-50 to-emerald-50",
};

const THEMES_BY_NAME: Map<string, Theme> = new Map(themes.map((theme) => [theme.name, theme]));
const NULL_SCENE = () => null;

/**
 * Orchestrator component that selects and animates the appropriate background
 * effect based on the active theme.
 */
function ThemeBackground() {
  const { theme: activeThemeName } = useTheme();
  const [available, setAvailable] = useState<boolean>();
  // Keep the Vista mounted across supported theme switches. An intermediate
  // layout without its height would clamp scrollY back to Contact.
  useLayoutEffect(() => {
    if (activeThemeName === "simple") return;
    const root = document.documentElement;

    const sync = () => {
      const enabled =
        !root.hasAttribute("data-low-data") &&
        (activeThemeName === "horizon" || activeThemeName === "mirage" || canUseWebGL());
      setAvailable(enabled);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributeFilter: ["data-low-data"] });
    return () => observer.disconnect();
  }, [activeThemeName]);

  const currentTheme = THEMES_BY_NAME.get(activeThemeName ?? "") ?? themes[0];

  // Destructure the component and theme name directly from the theme object.
  const { sceneKey, name: themeName } = currentTheme as Theme;
  const SceneComponent = themeScenes[sceneKey] ?? NULL_SCENE;

  const fallbackClass =
    available !== undefined ? FALLBACK_GRADIENTS[themeName] : FALLBACK_GRADIENTS.light;
  const needsReadabilityScrim = themeName === "horizon";

  return (
    <div
      className="-z-50 pointer-events-none fixed inset-0"
      data-scenic={available || undefined}
      aria-hidden="true"
    >
      {/* Fallback gradient (z-order below scene) */}
      <div className={`absolute inset-0 z-[-1] transition-opacity duration-500 ${fallbackClass}`} />
      {/*
        A plain keyed div with a CSS fade, not AnimatePresence + a motion component.
        The scene layer is always mounted, and an `m` wrapper whose features load
        asynchronously never ran its initial opacity animation -- it stayed at 0.001 and
        hid every scene. The CSS fade also honours prefers-reduced-motion on its own.
      */}
      {available && (
        <div
          key={themeName}
          className="absolute inset-0 z-0 animate-fade-in"
        >
          <SceneComponent />
        </div>
      )}

      {/* Readability scrim (Horizon only): stabilizes contrast over bright scene highlights */}
      {available && needsReadabilityScrim && (
        <div
          className="absolute inset-0 z-10"
          style={{
            backgroundColor: "hsl(var(--background) / 0.57)",
            opacity: "calc(1 - var(--vista, 0))",
          }}
          aria-hidden
        />
      )}
    </div>
  );
}

export default ThemeBackground;
