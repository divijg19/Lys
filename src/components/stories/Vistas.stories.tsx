import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import HomePage from "@/app/page";
import { Navbar } from "@/components/layout/Navbar";
import { ClientThemeBackground } from "@/components/theme/ClientThemeBackground";

export default { title: "Experiences/Vistas", parameters: { layout: "fullscreen" } } satisfies Meta;
export const Portfolio: StoryObj = {
  render: () => (
    <>
      <ClientThemeBackground />
      <Navbar />
      <main>
        <HomePage />
      </main>
    </>
  ),
};
