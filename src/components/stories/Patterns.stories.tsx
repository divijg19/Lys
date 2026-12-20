import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { projects } from "#velite";
import { PortfolioSwitcher } from "@/components/layout/PortfolioSwitcher";
import { ProjectCard } from "@/components/layout/ProjectCard";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export default { title: "Patterns" } satisfies Meta;
export const PortfolioMenu: StoryObj = { render: () => <PortfolioSwitcher /> };
export const ThemeMenu: StoryObj = {
  render: () => <ThemeToggle />,
  play: async ({ canvasElement }) => {
    const button = await within(canvasElement).findByRole("button", { name: /Current theme:/ });
    button.focus();
    await userEvent.keyboard("{Enter}");
    const items = await within(canvasElement.ownerDocument.body).findAllByRole("menuitem");
    await expect(items).toHaveLength(7);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(button).toHaveFocus());
  },
};
export const Project: StoryObj = {
  render: () => (
    <div className="max-w-sm">
      <ProjectCard
        project={projects[0]}
        sizes="384px"
      />
    </div>
  ),
};
export const MissingCover: StoryObj = {
  render: () => (
    <div className="max-w-sm">
      <ProjectCard
        project={{ ...projects[0], cover: undefined }}
        sizes="384px"
      />
    </div>
  ),
};
