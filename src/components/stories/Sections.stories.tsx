import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Navbar } from "@/components/layout/Navbar";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { ProjectsPreview } from "@/components/sections/ProjectsPreview";

export default { title: "Sections/Portfolio", parameters: { layout: "fullscreen" } } satisfies Meta;
export const Navigation: StoryObj = { render: () => <Navbar /> };
export const Introduction: StoryObj = { name: "Hero", render: () => <Hero /> };
export const Biography: StoryObj = { render: () => <About /> };
export const Career: StoryObj = { render: () => <Experience /> };
export const Projects: StoryObj = { render: () => <ProjectsPreview /> };
