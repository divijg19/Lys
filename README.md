<h1 align="center">Lys: Multi‑Theme Immersive Portfolio</h1>

Lys is a laptop-first web-based performance‑focused, multi‑aesthetic developer portfolio built with:

- Next.js (App Router) + React 19
- TypeScript + strict Biome linting / formatting
- Tailwind CSS (layered with CSS variables per theme)
- Seven real‑time visual themes (React Three Fiber / Three.js / GLSL)
- Content sourced & prebuilt via Velite (MDX + YAML metadata)

## ✨ Features Overview

| Domain         | Highlights                                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Theming        | 7 switchable worlds (light, dark, cyberpunk, ethereal, horizon, mirage, simple) with shared semantic tokens                           |
| 3D / FX        | Scroll through Night City, with a suspended train, wet neon reflections and rain; starfield, flowing plane, ripples and anomaly scene |
| Performance    | Centralized effect loops, memoized scene data, ref‑based decay logic, conditional rendering (low‑data / reduced‑motion)               |
| Accessibility  | Skip link, semantic MDX rendering, reduced motion & data fallbacks, keyboard focus integrity                                          |
| Content System | MDX project pages (Velite pipeline), YAML structured bio / expertise / resume data                                                    |
| Tooling        | Biome (lint+format), Vitest, Storybook, type‑safe theme registry, strict tsconfig                                                     |

## 🧪 Quality & Tooling

| Tool      | Purpose                                             |
| --------- | --------------------------------------------------- |
| Biome     | Unified lint + format (scripts: `lint`, `format`)   |
| Vitest    | Unit / component tests (scripts: `test`, `test:ci`) |
| Storybook | UI surface exploration (`storybook`)                |
| Velite    | Static content build (projects, YAML collections)   |
| Bun       | Package + runtime speed                             |

### Scripts

- `bun run dev` – Dev server + Velite watch
- `bun run build` – Clean, content build, Next production build
- `bun run test` – Production build, then the unit suite
- `bun run test:ci` – Unit suite with coverage thresholds
- `bun run check:bundle` – Initial-JS budget and three.js isolation check
- `bun run test:e2e:smoke` – Browser smoke test against a running server
- `bun run test:e2e:vistas` – Theme switching, Light perspectives and Ethereal touch alignment
- `bun run test:e2e:cyberpunk` – Responsive harbor and fallback regression checks
- `bun run qa` – Lint, type check, tests, build and bundle budget

## 📚 Documentation

| Document                             | Contents                                                                     |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Source layout, theme system, scene deep‑dives, performance and accessibility |
| [CONTENT.md](./CONTENT.md)           | Velite collections, the project MDX pipeline, adding a project               |
| [DEPLOYMENT.md](./DEPLOYMENT.md)     | Environment variables, Vercel, the portfolio gateway                         |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Workflow, standards, tests, release notes                                    |

## 🤝 Contributing

Internal personal project. Ideas welcome via issues and discussion. See
[CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow.

## 📄 License

All rights reserved (personal portfolio).

---

Built deliberately and with intention: immersive aesthetics balanced by performance, accessibility, and maintainability.
