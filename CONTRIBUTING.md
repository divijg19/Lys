## Contributing Guide

Focus areas: accessibility, performance, maintainability.

### Principles

1. Accessibility first.
2. Single sources of truth (themes, motion, env).
3. Remove duplication.
4. Prefer composable utilities.

### Workflow

1. Install deps: `bun install`
2. Content build & dev: `bun run dev`
3. Lint & format: `bunx biome check .` (or `bun run lint` / `bun run format` to write)
4. Type check: `bun run type-check`
5. Tests: `bun run test` (runs a production build first so `#velite` and `.next` exist) or
   `bun run test:ci` for coverage
6. Storybook: `bun run storybook`

### Standards

- Accessibility first: all interactive components must be keyboard & screen-reader friendly.
- Prefer derived types and `as const` patterns for registries.
- Avoid `any`; if unavoidable, isolate and document.
- Keep components focused; extract complex logic to hooks or lib functions.
- Respect reduced motion (`usePrefersReducedMotion`).
- Provide aria-labels for icon-only actions.

### Env Vars

Add to `src/lib/env.server.ts` (server-only) with the zod schema pattern it uses; never access
`process.env.*` directly elsewhere.

### Performance

- Use `Suspense` + lazy where heavy client bundles are optional.
- Gate non-critical visual effects behind reduced motion / low data attributes.
- Add `sizes` to all `next/image` usages.
- Dynamic import heavy scenes.
- Run `bun run analyze` (`ANALYZE=true`) before merging large UI changes, and
  `bun run check:bundle` after a build.

### Security

- Inline scripts must be JSON-LD only. If adding other inline scripts, introduce CSP nonces.
- Never interpolate untrusted content into `dangerouslySetInnerHTML`.

### Adding Structured Data

- Articles: use `<ArticleJsonLd />` with validated props.
- Projects: use `<ProjectJsonLd />`.

### Tests

- Add an interaction test when introducing new composite widgets (menus, dialogs, etc.).
- Add an a11y test for new sections.
- Keep coverage meaningful; focus on critical paths and a11y behavior.

### Git Hooks

There are no Git hooks in this repo; linting and the test suite are enforced by CI instead
(`bunx biome check .`, type-check, tests, bundle budget). Run `bun run qa` before you push.
Keep commits small and descriptive.

### Release

- `CHANGELOG.md` is untracked on purpose: it is a local release log, not shared project docs.
  Do not commit it. Record notable changes there locally (Added / Changed / Fixed) if you keep
  release notes; pull requests and tags carry the shared history.

### PR Checklist

- TypeScript clean
- a11y tests pass
- Motion respects reduced motion
- Env schema updated if needed
- Images optimized (and sized)

Thank you for contributing to a fast, accessible, and maintainable portfolio codebase! 🌟
