import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProjectCard } from "@/components/layout/ProjectCard";

const project = {
  title: "Test Project",
  url: "/projects/test",
  description: "A test project.",
  cover: "",
  tags: ["TypeScript"],
  repository: "https://github.com/example/test",
  liveUrl: "https://example.com",
};

const DOM_ORDER = (a: Node, b: Node) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("project card actions", () => {
  it("does not reach the external URLs through window.open", () => {
    const open = vi.spyOn(window, "open");
    render(
      <ProjectCard
        project={project}
        sizes="100vw"
      />
    );
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it("renders real action links beside the card link, never nested in it", () => {
    render(
      <ProjectCard
        project={project}
        sizes="100vw"
      />
    );

    const card = screen.getByRole("link", { name: /view project test project/i });
    const source = screen.getByRole("link", { name: /view source code for test project/i });
    const live = screen.getByRole("link", { name: /view live site for test project/i });

    expect(card).toHaveAttribute("href", project.url);
    expect(source).toHaveAttribute("href", project.repository);
    expect(source).toHaveAttribute("target", "_blank");
    expect(source.getAttribute("rel")).toContain("noopener");
    expect(live).toHaveAttribute("href", project.liveUrl);
    expect(live).toHaveAttribute("target", "_blank");

    // No anchor contains another anchor.
    for (const link of [card, source, live]) expect(link.querySelector("a")).toBeNull();

    // DOM order is the keyboard order: card -> source -> live.
    expect(DOM_ORDER(card, source)).toBe(true);
    expect(DOM_ORDER(source, live)).toBe(true);
  });
});
