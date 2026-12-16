# Architecture

How Lys is put together: the source layout, the theme system, the scene
implementations, and the performance and accessibility techniques they rely on.
See the [README](./README.md) for the overview and [DEPLOYMENT.md](./DEPLOYMENT.md)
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

## Scenes

### Cyberpunk Alley — Night City: Afterhours

`theme/effects/cyberpunk/journey.ts` maps the seven direct homepage sections
to a finite 106 m route. Update the stops when reordering `src/app/page.tsx`.
Native scroll moves the camera from the upper floors under a railway to a
street and terrace. Project lists travel a shorter stretch; articles hold
a fixed view. Layout changes remeasure the stops outside the frame loop.
The live homepage canvas sets `data-overlook` on `main` for a final clear
viewport after Contact. Context loss, reduced motion, low data and unmounting
remove that scroll range. `bun run test:e2e:cyberpunk` exercises the layout
at four viewport sizes against a running server (`BASE_URL` or localhost:3000).

`city.ts` seeds the alley and harbor independently. `World.tsx` draws near
architecture before the skyline, canal and sky so opaque surfaces can reject
hidden fragments. Halos and rain share the same demand-driven canvas. The
harbor shader uses distance-filtered windows and a separate material for the
crown. `shaders.ts` shares the nearby sign positions
between wall lighting and rough pavement reflections, without a mirror pass.
Project hover/focus changes the lighting, skill previews pulse the service
strips and a successful contact submission lights the terrace rail.

### Ethereal theme

- Flowing GLSL plane (dual noise blend from a periodic texture), with flat
  facet shading derived from screen-space derivatives.
- The pointer follows the liquid surface and raises slow shader ripples.
- Per-second fades, so the scene moves the same way on every display.

### Light / Anomaly theme

- Camera state machine (`CameraRig`): first person, third person, anomaly lock.
- Debris field, HUD distance tracking, cinematic easing.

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
