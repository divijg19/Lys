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
	hooks/             # Scroll, theme, data rain, motion prefs
	lib/               # Fonts, themes registry, utils, types
	styles/            # Global CSS + animations
```

## Theme system

Single source of truth: `lib/themes.ts` exports `themes` and `THEME_NAMES`. `ThemeProvider` binds names to `data-theme` for CSS variable resolution. `ThemeBackground` selects a scene via `themeScenes` (see `theme/themeScenes.tsx`). The reduced-motion and low-data attributes short-circuit heavy scenes.

## Scenes

### Cyberpunk Alley (key example)

- Infinite alley via building recycling and dynamic repositioning.
- Perspective-aware divergence (FOV math) to the screen edges.
- Vertical descent: eased and stepped base Y for a cinematic "heading downtown" feel.
- Lean (progressive X-axis rotation) for forward thrust.
- Dual data rain layers (rear clipped, front overlay) with density control.
- Procedural lightning bolts (canvas) instead of a radial flash overlay (idle skip when there are no bolts).
- Centralized neon pulse (single frame hook) updates all emissive signs.

### Ethereal theme

- Flowing GLSL plane (dual noise blend from a periodic texture), with flat
  facet shading derived from screen-space derivatives.
- The pointer follows the liquid surface and raises slow shader ripples.
- Per-second fades, so the scene moves the same way on every display.

### Light / Anomaly theme

- Camera state machine (`CameraRig`): first person, third person, anomaly lock.
- Debris field, HUD distance tracking, cinematic easing.

## Performance techniques

- Effect consolidation (a shared neon pulse instead of per-building frames).
- Reverse iteration and idle skip for the lightning canvas (no unnecessary clears).
- Precomputed divergence and pair factors; minimized math per frame.
- Ref caching of building groups and persistent recycled z positions.
- Ref-based shader uniform decay (no render loops).
- Lazy three.js: theme scenes are loaded on demand, never in the initial bundle.

## Accessibility and preferences

- Skip link and focus management in the root layout.
- `data-low-data` and `data-reduce-motion` attributes disable heavy scenes;
  reduced motion renders the scenes frozen rather than removing them.
- Semantic headings and an MDX component mapping for screen readers.
- The portfolio switcher and the footer expose keyboard, touch and focus
  behaviour through native elements.
