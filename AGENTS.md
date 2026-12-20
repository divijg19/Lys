# Agent notes

Lys is a Next.js 16 portfolio. The engineering notes live in the docs, not here:
[README](./README.md), [ARCHITECTURE](./docs/ARCHITECTURE.md), [CONTENT](./docs/CONTENT.md),
[DEPLOYMENT](./docs/DEPLOYMENT.md), [CONTRIBUTING](./CONTRIBUTING.md).

## Before changing code

- Read the relevant guide under `node_modules/next/dist/docs/` first: this Next version differs from older releases.
- `bun run type-check` builds the Velite content (`.velite`) before `tsc`.
- The gate set is `bunx biome check .`, `bun run type-check`, `bun run test:ci`, `bun run build`, `bun run check:bundle`, `bun run test:e2e:smoke`.
- Never commit `CHANGELOG.md`. Do not commit, tag, push or publish unless explicitly asked.
- Public portfolio routes are declared in `vercel.json`. The private Verse authoring origin must never appear in this repository's interface, configuration or bundle.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
