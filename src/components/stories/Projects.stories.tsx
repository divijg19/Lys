import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ProjectPage from "@/app/projects/[slug]/page";

export default {
  title: "Sections/Project pages",
  parameters: { layout: "fullscreen" },
  render: (_, { loaded }) => loaded.article,
} satisfies Meta;

function project(slug: string): StoryObj {
  return {
    loaders: [async () => ({ article: await ProjectPage({ params: Promise.resolve({ slug }) }) })],
  };
}

export const Lys = project("lys");
export const Camellia = project("camellia");
export const Nargis = project("nargis");
