import { createRequire } from "node:module";
import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/*
 * Content-Security-Policy, report-only.
 *
 * `script-src` and `style-src` still allow inline code: Next emits per-route bootstrap scripts,
 * next-themes injects its pre-hydration script, the JSON-LD blocks are inline and framer sets
 * inline styles. Hashes cannot cover per-route bootstrap scripts, and a nonce would need a proxy
 * layer. Everything else is locked to 'self', which is exactly what a report-only pass is for:
 * it surfaces an unexpected origin without breaking the page.
 */
const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  // Tailwind runs through its native Turbopack loader rather than PostCSS. Turbopack is the
  // builder here, and Tailwind's own docs recommend this integration for it; Turbopack already
  // uses Lightning CSS for everything else, so no PostCSS config is needed at all.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  async headers() {
    // Disable CSP/security headers in dev to unblock react-refresh (unsafe-eval not needed in prod build output)
    if (!isProd) return [];
    return [
      {
        source: "/(.*)",
        headers: [
          // HTTPS-only guarantee: dev serves without TLS, so this would poison the browser cache /
          // force HTTPS for local URLs. Production deploys terminate TLS at the edge.
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy-Report-Only", value: CSP_REPORT_ONLY },
        ],
      },
      {
        source: "/assets/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/github", destination: "https://github.com/divijg19", permanent: true },
      { source: "/linkedin", destination: "https://linkedin.com/in/divij-ganjoo", permanent: true },
      {
        source: "/instagram",
        destination: "https://instagram.com/one_excellent_hope",
        permanent: true,
      },
      { source: "/cv", destination: "/resume.pdf", permanent: false },
      // The blog now lives on Exegesis; until it launches, every old URL lands on the hub page.
      // `:slug+` (one or more) so /blog itself does not redirect to itself.
      { source: "/blogs", destination: "/blog", permanent: true },
      { source: "/blogs/:slug*", destination: "/blog", permanent: true },
      { source: "/blog/:slug+", destination: "/blog", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 95],
    dangerouslyAllowSVG: true,
  },
  reactStrictMode: true,
  poweredByHeader: false,
};

// Keep bundle analyzer optional so it doesn't bloat production installs.
// NOTE: Next transpiles TS config and loads it via require(), so we must avoid top-level await.
const withBundleAnalyzer = (() => {
  if (process.env.ANALYZE !== "true") return (config: NextConfig) => config;
  const require = createRequire(import.meta.url);
  const mod = require("@next/bundle-analyzer");
  // The package is a CommonJS module whose export *is* the wrapper function, so `mod.default` is
  // undefined and calling it threw `TypeError: mod.default is not a function` -- which made
  // `bun run analyze` fail the build outright. Handle both shapes.
  const wrap = typeof mod === "function" ? mod : mod.default;
  return wrap({ enabled: true }) as (config: NextConfig) => NextConfig;
})();

export default withBundleAnalyzer(nextConfig);
