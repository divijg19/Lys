import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";

/**
 * `Button`'s `asChild` path goes through the local Slot, which replaces Radix's. These pin the
 * behaviour the Radix primitive provided: the child's element wins, classes and handlers merge,
 * and the ref reaches the child.
 */
describe("Button asChild", () => {
  it("renders the child with merged classes and composed click handlers", () => {
    const onChild = vi.fn();
    const onButton = vi.fn();

    render(
      <Button
        asChild
        onClick={onButton}
      >
        <a
          href="/projects"
          className="child-class"
          onClick={onChild}
        >
          Go
        </a>
      </Button>
    );

    const link = screen.getByRole("link", { name: "Go" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/projects");
    expect(link.className).toContain("child-class");
    // The button's own variant classes are merged in, not replaced by the child's.
    expect(link.className).toContain("inline-flex");

    fireEvent.click(link);
    expect(onChild).toHaveBeenCalledOnce();
    expect(onButton).toHaveBeenCalledOnce();
  });

  it("forwards the ref to the child element", () => {
    const ref = createRef<HTMLButtonElement>();

    render(
      <Button
        asChild
        ref={ref}
      >
        <a href="/projects">Go</a>
      </Button>
    );

    // The prop type says button, but asChild renders the anchor.
    expect(ref.current?.tagName).toBe("A");
  });
});
