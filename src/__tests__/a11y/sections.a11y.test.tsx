import { act, render, screen } from "@testing-library/react";
import axe from "axe-core";
import type { ComponentType } from "react";
import { beforeAll, describe, expect, it } from "vitest";

// Section components
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Expertise } from "@/components/sections/Expertise";
import { Hero } from "@/components/sections/Hero";
import { ProjectsPreview } from "@/components/sections/ProjectsPreview";

async function runAxe(node: HTMLElement) {
  await Promise.resolve();
  return await axe.run(node, { rules: { "color-contrast": { enabled: false } } });
}

interface SectionCase {
  name: string;
  Component: ComponentType;
  /** Resolves once lazily imported content has settled. */
  ready?: () => Promise<unknown>;
}

const components: SectionCase[] = [
  { name: "Hero", Component: Hero },
  { name: "About", Component: About },
  { name: "ProjectsPreview", Component: ProjectsPreview },
  { name: "Experience", Component: Experience },
  { name: "Expertise", Component: Expertise },
  {
    name: "Contact",
    Component: Contact,
    // The form is a lazy import. Waiting for it keeps the axe run on the final tree instead of
    // racing the chunk, and keeps the resolving update inside `act`.
    ready: () => screen.findByRole("button", { name: /^send message/i }),
  },
];

describe("Sections accessibility", () => {
  // Warm the lazily imported contact form so its chunk resolves inside the render's act scope
  // instead of during a waitFor, which runs with the act environment disabled.
  beforeAll(async () => {
    await import("@/components/sections/ContactForm");
  });

  for (const { name, Component, ready } of components) {
    it(`${name} has no critical violations`, async () => {
      const { container } = await act(async () => render(<Component />));
      // Run axe sequentially by awaiting each run.
      await act(async () => {
        if (ready) await ready();
        else await new Promise((resolve) => setTimeout(resolve, 100));
      });
      const results = await runAxe(container);
      if (results.violations.length > 0) {
        // Helpful debug output when a single section regresses.
        // eslint-disable-next-line no-console
        console.log(`[axe][${name}]`, JSON.stringify(results.violations, null, 2));
      }
      expect(results.violations.length).toBe(0);
    }, 15000);
  }
});
