import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Hero } from "@/components/sections/Hero";
import ThemeBackground from "@/components/theme/ThemeBackground";
import { ThemeVista } from "@/components/theme/ThemeVista";
import { PreviewTime } from "@/hooks/useDayPhase";
import type { ThemeName } from "@/lib/themes";

export default {
  title: "Themes",
  parameters: { layout: "fullscreen" },
  render: () => (
    <>
      <ThemeBackground />
      <Hero />
      <ThemeVista />
    </>
  ),
} satisfies Meta;
const world = (theme: ThemeName): StoryObj => ({ globals: { theme } });
export const Light = world("light");
export const Dark = world("dark");
export const Cyberpunk = world("cyberpunk");
export const Ethereal = world("ethereal");
export const Horizon = world("horizon");
const horizonLight = (minutes: number): StoryObj => ({
  globals: { theme: "horizon" },
  decorators: [
    (Story) => (
      <PreviewTime.Provider value={minutes}>
        <Story />
      </PreviewTime.Provider>
    ),
  ],
});
export const HorizonSunrise = horizonLight(375);
export const HorizonSunset = horizonLight(1132);
export const Mirage = world("mirage");
export const Simple = world("simple");
