import "@/styles/globals.css";
import "./preview.css";
import type { Preview } from "@storybook/nextjs-vite";
import { MotionConfig } from "framer-motion";
import { useTheme } from "next-themes";
import { type ReactNode, useLayoutEffect } from "react";
import { MotionProvider } from "@/components/theme/MotionProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { PreviewTime } from "@/hooks/useDayPhase";
import { ReduceMotion } from "@/hooks/usePrefersReducedMotion";
import { phases } from "@/lib/day";
import { themes } from "@/lib/themes";

function Environment({
  theme,
  lowData,
  reduceMotion,
  children,
}: {
  theme: string;
  lowData: boolean;
  reduceMotion: boolean;
  children: ReactNode;
}) {
  const { setTheme } = useTheme();
  useLayoutEffect(() => {
    setTheme(theme);
  }, [theme, setTheme]);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-low-data", lowData);
    root.toggleAttribute("data-reduce-motion", reduceMotion);
    return () => {
      root.removeAttribute("data-low-data");
      root.removeAttribute("data-reduce-motion");
    };
  }, [lowData, reduceMotion]);
  return (
    <ReduceMotion.Provider value={reduceMotion}>
      <MotionProvider>
        <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>{children}</MotionConfig>
      </MotionProvider>
    </ReduceMotion.Provider>
  );
}

export default {
  parameters: {
    layout: "centered",
    nextjs: { appDirectory: true },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Foundations",
          "UI",
          "Icons",
          "Patterns",
          "Sections",
          "Themes",
          "Experiences",
        ],
      },
    },
  },
  initialGlobals: { theme: "light", time: "live", motion: "normal", data: "full" },
  globalTypes: {
    theme: {
      toolbar: {
        icon: "paintbrush",
        dynamicTitle: true,
        items: themes.map((t) => ({ value: t.name, title: t.displayName })),
      },
    },
    time: { toolbar: { icon: "time", dynamicTitle: true, items: ["live", ...phases] } },
    motion: {
      toolbar: { icon: "accessibility", dynamicTitle: true, items: ["normal", "reduced"] },
    },
    data: { toolbar: { icon: "power", dynamicTitle: true, items: ["full", "low"] } },
  },
  decorators: [
    (Story, { globals }) => {
      const index = phases.indexOf(globals.time);
      return (
        <ThemeProvider
          storageKey="lys-storybook"
          defaultTheme={globals.theme}
        >
          <Environment
            theme={globals.theme}
            lowData={globals.data === "low"}
            reduceMotion={globals.motion === "reduced"}
          >
            <PreviewTime.Provider value={index < 0 ? undefined : 240 * index + 120}>
              <Story />
            </PreviewTime.Provider>
          </Environment>
        </ThemeProvider>
      );
    },
  ],
} satisfies Preview;
