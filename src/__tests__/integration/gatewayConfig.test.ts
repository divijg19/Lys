import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The gateway is declarative configuration, so it is asserted as data: these are the exact
 * rewrites and redirects a deployment must apply, and a regression here is otherwise invisible
 * until someone visits a portfolio path in production.
 */
const config = JSON.parse(readFileSync(path.join(process.cwd(), "vercel.json"), "utf8")) as {
  redirects?: Array<{ source: string; destination: string; permanent?: boolean }>;
  rewrites?: Array<{ source: string; destination: string }>;
  headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
};

describe("vercel gateway", () => {
  const rewrites = config.rewrites ?? [];
  const arcadia = rewrites.find((rewrite) => rewrite.source === "/arcadia/:path*");
  const verse = rewrites.find((rewrite) => rewrite.source === "/verse/:path*");
  const verseBare = rewrites.find((rewrite) => rewrite.source === "/verse");

  it("proxies each released portfolio under its public prefix, preserving it", () => {
    // The downstream apps are built for the same prefix they are reached at; stripping it
    // would send their absolute asset URLs to Lys instead.
    expect(arcadia?.destination).toBe(
      "https://arcadia-web.divijganjoo2003.workers.dev/arcadia/:path*"
    );
    expect(verse?.destination).toBe("https://verse.divijganjoo2003.workers.dev/verse/:path*");
  });

  it("maps the bare Verse prefix to the bare upstream URL, before the wildcard", () => {
    /*
     * An empty `:path*` expands with a trailing slash (`.../verse/`). Verse normalises
     * `/verse/` back to `/verse` with a 307, which the gateway maps straight back to `/verse`:
     * a self-redirect. The exact rewrite wins because rewrites are matched in order.
     */
    expect(verseBare?.destination).toBe("https://verse.divijganjoo2003.workers.dev/verse");
    if (!verseBare || !verse) throw new Error("Verse rewrites are missing");
    expect(rewrites.indexOf(verseBare)).toBeLessThan(rewrites.indexOf(verse));
  });

  it("explicitly opts the gateway out of rewrite caching", () => {
    /*
     * Vercel honours upstream cache headers by default for projects created after April 2026,
     * so removing the header would not disable caching. "0" is the only deterministic control:
     * the origins own cache policy, and independently published Verse HTML must never be held
     * by the gateway. Measured: every proxied response is already `must-revalidate`.
     */
    const headers = (config.headers ?? []).flatMap((entry) =>
      entry.headers
        .filter((h) => h.key === "x-vercel-enable-rewrite-caching")
        .map((h) => [entry.source, h.value])
    );
    expect(headers).toEqual(
      expect.arrayContaining([
        ["/arcadia/:path*", "0"],
        ["/verse/:path*", "0"],
      ])
    );
    expect(headers.every(([, value]) => value === "0")).toBe(true);
  });

  it("does not reintroduce a regex path workaround", () => {
    for (const rewrite of rewrites) {
      expect(rewrite.source).not.toContain(":path(");
    }
  });

  it("permanently redirects the legacy capitalised Arcadia paths", () => {
    expect(config.redirects).toEqual(
      expect.arrayContaining([
        { source: "/Arcadia", destination: "/arcadia", permanent: true },
        { source: "/Arcadia/:path*", destination: "/arcadia/:path*", permanent: true },
      ])
    );
  });

  it("does not duplicate the dashboard-configured www redirect", () => {
    for (const redirect of config.redirects ?? []) {
      expect(JSON.stringify(redirect)).not.toContain("www.divijganjoo.me");
    }
  });

  it("keeps the deferred portfolios unconfigured", () => {
    for (const prefix of ["/exegesis", "/iris"]) {
      expect((config.rewrites ?? []).some((r) => r.source.startsWith(prefix))).toBe(false);
      expect((config.redirects ?? []).some((r) => r.source.startsWith(prefix))).toBe(false);
    }
  });
});
