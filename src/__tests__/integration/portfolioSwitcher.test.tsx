import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PortfolioSwitcher, PortfolioSwitcherLinks } from "@/components/layout/PortfolioSwitcher";
import { clearPortfolioProbeCache } from "@/hooks/usePortfolioDestination";
import { PORTFOLIOS } from "@/lib/portfolios";

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  sessionStorage.clear();
  clearPortfolioProbeCache();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("portfolio data", () => {
  it("lists the public portfolios in order and marks Lys as the active one", () => {
    expect(PORTFOLIOS.map((portfolio) => portfolio.name)).toEqual(["Lys", "Arcadia", "Verse"]);
    expect(PORTFOLIOS.filter((portfolio) => portfolio.active).map((p) => p.name)).toEqual(["Lys"]);
    expect(PORTFOLIOS[0].href).toBe("https://divijganjoo.me/");
    expect(PORTFOLIOS[0].fallback).toBeUndefined();

    // Fallbacks point at the prefixed, lowercase origins - the Worker roots are not the apps.
    expect(PORTFOLIOS.find((p) => p.name === "Arcadia")?.fallback).toBe(
      "https://arcadia-web.divijganjoo2003.workers.dev/arcadia/"
    );
    expect(PORTFOLIOS.find((p) => p.name === "Verse")?.fallback).toBe(
      "https://verse.divijganjoo2003.workers.dev/verse"
    );
  });

  it("never references the private Verse authoring application", () => {
    /*
     * The authoring site is a separate origin with its own authentication. Nothing in this
     * repository's shipped source or public configuration may point at it.
     */
    const forbidden = [/author\.divijganjoo\.me/i, /onrender\.com/i];
    const files: string[] = [];

    const walk = (target: string) => {
      const full = path.resolve(process.cwd(), target);
      if (!existsSync(full)) return;
      if (statSync(full).isFile()) {
        files.push(full);
        return;
      }
      for (const entry of readdirSync(full, { withFileTypes: true })) {
        const child = path.join(full, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== "__tests__") walk(path.relative(process.cwd(), child));
        } else if (/\.(ts|tsx|mts|js|mjs|json|md)$/.test(entry.name)) {
          files.push(child);
        }
      }
    };

    for (const target of ["src", "vercel.json", "next.config.ts", "package.json"]) walk(target);

    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const pattern of forbidden) {
        expect(text, `${path.relative(process.cwd(), file)} references ${pattern}`).not.toMatch(
          pattern
        );
      }
    }
  });
});

describe("desktop switcher", () => {
  it("is a labelled trigger beside the wordmark that exposes the current portfolio", () => {
    render(<PortfolioSwitcher />);
    const trigger = screen.getByRole("button", { name: /switch portfolio/i });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-current", "page");
  });

  it("opens a two-column menu and previews the hovered portfolio", async () => {
    render(<PortfolioSwitcher />);
    fireEvent.pointerDown(screen.getByRole("button", { name: /switch portfolio/i }), {
      button: 0,
      ctrlKey: false,
      pointerType: "mouse",
    });

    // The wordmark is the Lys entry, so the list holds only the other portfolios.
    expect(screen.queryByRole("menuitem", { name: /^lys/i })).not.toBeInTheDocument();
    // The preview starts on Lys.
    expect(screen.getByText(/projects, skills and contact/i)).toBeInTheDocument();

    const arcadia = await screen.findByRole("menuitem", { name: /arcadia/i });
    fireEvent.pointerEnter(arcadia);

    expect(screen.getByText(/games and interactive experiments/i)).toBeInTheDocument();
  });
});

describe("the mobile switcher inside the overlay", () => {
  it("renders the same entries and marks Lys current", () => {
    render(<PortfolioSwitcherLinks />);

    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["Lys", "Arcadia", "Verse"]);
    expect(links[0]).toHaveAttribute("aria-current", "page");
    expect(links[1]).not.toHaveAttribute("aria-current");
    expect(links[1]).toHaveAttribute("href", "https://divijganjoo.me/arcadia");
  });

  it("makes no network request before intent", () => {
    render(<PortfolioSwitcherLinks />);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the canonical destination when the route answers", async () => {
    render(<PortfolioSwitcherLinks />);
    const link = screen.getAllByRole("link")[1];

    fireEvent.focus(link);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    // Probed on the current origin so preview deployments can fall back too.
    expect(fetchMock).toHaveBeenCalledWith("/arcadia", expect.objectContaining({ method: "HEAD" }));
    expect(link).toHaveAttribute("href", "https://divijganjoo.me/arcadia");
  });

  it("uses the fallback when the canonical route is unreachable", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 502 }));
    render(<PortfolioSwitcherLinks />);
    const link = screen.getAllByRole("link")[1];

    fireEvent.focus(link);

    await waitFor(() =>
      expect(link).toHaveAttribute(
        "href",
        "https://arcadia-web.divijganjoo2003.workers.dev/arcadia/"
      )
    );
  });

  it("falls back on a network failure too, and caches the answer", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<PortfolioSwitcherLinks />);
    const link = screen.getAllByRole("link")[1];

    fireEvent.focus(link);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());

    // A second intent within the TTL reuses the cached answer instead of probing again.
    fetchMock.mockClear();
    fireEvent.blur(link);
    fireEvent.focus(link);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
