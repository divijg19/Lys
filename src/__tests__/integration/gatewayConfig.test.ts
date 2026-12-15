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
};

describe("vercel gateway", () => {
  it("proxies each released portfolio under its public prefix, preserving it", () => {
    expect(config.rewrites).toEqual(
      expect.arrayContaining([
        {
          source: "/arcadia/:path*",
          destination: "https://arcadia-web.divijganjoo2003.workers.dev/arcadia/:path*",
        },
        {
          source: "/verse/:path*",
          destination: "https://verse.divijganjoo2003.workers.dev/verse/:path*",
        },
      ])
    );
    for (const rewrite of config.rewrites ?? []) {
      // The downstream apps are built for the same prefix they are reached at; stripping it
      // would send their absolute asset URLs to Lys instead.
      const sourcePrefix = rewrite.source.split("/:")[0];
      expect(rewrite.destination).toContain(`${sourcePrefix}/:path*`);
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
