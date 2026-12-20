import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import HorizonScene from "./HorizonScene";
import { scenes } from "./horizon/journey";

export default {
  title: "Experiences/Horizon day cycle",
  component: HorizonScene,
  globals: { theme: "horizon" },
  parameters: { layout: "fullscreen" },
  argTypes: {
    minutes: {
      control: { type: "range", min: 0, max: 1439, step: 1 },
      description: "Local minutes since midnight. Use the scene button to play the next journey.",
    },
  },
} satisfies Meta<typeof HorizonScene>;
type Story = StoryObj<typeof HorizonScene>;
export const Live: Story = {};
export const LastTrain: Story = {
  name: "The Last Train",
  args: { minutes: scenes["late-night"].minutes },
};
export const OldCrossing: Story = {
  name: "The Old Crossing",
  args: { minutes: scenes["early-morning"].minutes },
};
export const TownAwakens: Story = {
  name: "Via del Ponte",
  args: { minutes: scenes.morning.minutes },
};
export const SlowHours: Story = {
  name: "The Slow Hours",
  args: { minutes: scenes.afternoon.minutes },
};
export const Sunset: Story = {
  name: "Where the Sun Rests",
  args: { minutes: scenes.evening.minutes },
};
export const SilverSky: Story = {
  name: "Under a Silver Sky",
  args: { minutes: scenes.night.minutes },
};
export const Midnight: Story = { args: { minutes: 0 } };
export const ScenePill: Story = {
  args: { minutes: 100 },
  globals: { motion: "reduced" },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const control = await body.findByRole("button", { name: "Next scene: The Old Crossing" });
    await userEvent.tab();
    await expect(control).toHaveFocus();
    await expect(control).toHaveAccessibleDescription("The Last Train · Live");
    await userEvent.keyboard("{Escape}");
    await expect(control).toHaveAttribute("data-dismissed", "true");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(control).toHaveAccessibleName("Next scene: Via del Ponte"));
    await expect(body.getByRole("status")).toHaveTextContent("The Old Crossing · 06:32");
  },
};
