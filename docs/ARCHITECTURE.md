# Architecture

How Lys is put together: the source layout, the theme system, the scene
implementations, and the performance and accessibility techniques they rely on.
See the [README](../README.md) for the overview and [DEPLOYMENT.md](./DEPLOYMENT.md)
for hosting.

## Source layout

```
src/
	app/               # Next.js routes (App Router)
	components/
		layout/          # Structural + content render components
		sections/        # Landing page sections (Hero, Projects, etc.)
		theme/
			effects/       # Reusable effect primitives per theme
			scenes/        # Theme scene composition (maps theme -> effect cluster)
			ThemeProvider  # next-themes wrapper (data-theme attribute)
	content/           # MDX + YAML (Velite processed)
	hooks/             # Scroll, theme, motion prefs
	lib/               # Fonts, themes registry, utils, types
	styles/            # Global CSS + animations
```

## Theme system

Single source of truth: `lib/themes.ts` exports `themes` and `THEME_NAMES`. `ThemeProvider` binds names to `data-theme` for CSS variable resolution. `ThemeBackground` selects a scene via `themeScenes` (see `theme/themeScenes.tsx`). The reduced-motion and low-data attributes short-circuit heavy scenes.

## Homepage rendering

Hero, About, Experience and Contact keep their server-rendered sections through
hydration. Hero starts with the first complete tagline and reserves a line for
the local greeting. `useSectionMotion` observes sections below the viewport
and animates their first entry when motion and data preferences allow it.
The contact form still loads separately within 200 pixels of its slot.

## Scenes

### Theme Vistas

`ThemeVista` follows Contact on the homepage. It sits outside
the seven section stops. CSS reserves a final viewport for immersive themes
when available, including CSS Mirage and Canvas 2D Horizon. Simple, reduced motion, low
data, missing WebGL2 for GPU scenes and context loss suppress the range.
ResizeObserver refreshes the scroll bounds. Animation frames read progress
without measuring layout or scheduling React updates. `bun run test:e2e:vistas`
checks the theme transitions and interactions against a running server.
At 95% Vista progress, star dragging and koi activate. Backing out below 90% disables
them; below 40% the visit resets. Keyboard users can Tab to a
focus-revealed action in Dark or Ethereal.

See [the seven scene guides](./themes/README.md) for rendering, interactions and checks.

## Social card

`bun scripts/social-card.mts` renders the checked-in icon and local Geist face at 2×
using Playwright Chromium, then downsamples with Sharp. Review the 1200 × 630 PNG
and a centered square crop. `src/lib/site.ts` supplies its URL, dimensions and alt
text to the layout and project pages without a usable cover.

## Performance techniques

- Cyberpunk caps backing pixels and rain density. Sustained active frame times
  adjust quality; idle delays are excluded. It pauses for scroll-locked
  dialogs and hidden tabs, and renders less often when reading. Repeated
  stalls above 100 ms switch it to interaction-only rendering without rain.
- Ref-based shader uniform decay (no render loops).
- Lazy three.js: theme scenes are loaded on demand, never in the initial bundle.

## Accessibility and preferences

- Skip link and focus management in the root layout.
- Cyberpunk uses a CSS skyline for low data or unavailable WebGL2. Reduced
  motion keeps a still composition without rainfall or camera interaction.
- Semantic headings and an MDX component mapping for screen readers.
- The portfolio switcher and the footer expose keyboard, touch and focus
  behaviour through native elements.
