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

### Theme Vistas

`ThemeVista` follows Contact on the homepage. It sits outside
the seven section stops. CSS reserves a final viewport for immersive themes
when available, including the CSS-only Mirage. Simple, reduced motion, low
data, missing WebGL2 for GPU scenes and context loss suppress the range.
ResizeObserver refreshes the scroll bounds. Animation frames read progress
without measuring layout or scheduling React updates. `bun run test:e2e:vistas`
checks the theme transitions and interactions against a running server.
At 95% Vista progress, star dragging and koi activate. Backing out below 90% disables
them; below 40% the visit resets. Keyboard users can Tab to a
focus-revealed action in Dark or Ethereal.

### Cyberpunk Alley — Night City: Afterhours

`theme/effects/cyberpunk/journey.ts` maps the seven direct homepage sections
to a finite 106 m route. Update the stops when reordering `src/app/page.tsx`.
Native scroll moves the camera from the upper floors under a railway to a
street and terrace. Project lists travel a shorter stretch; articles hold
a fixed view. Layout changes remeasure the stops outside the frame loop.
The city loads `public/assets/images/night-signs.png` once per mount. Both
city batches share this monochrome atlas. To edit it, use `python3 scripts/render-signage.py
/path/to/NotoSansCJK-VF.ttc` with Pillow and the Noto Sans CJK JP variable font.
The raster is checked in; regeneration is optional and outside the site build.
`pedestrians.ts` animates paired silhouette and shadow quads in one batch.
Walkers turn at station 104 and exit behind the side walls on the level deck.
The distant train samples the Night Line label from campaign 07.
Mixed English and Japanese lightboxes end before the side exits. Harbor ads start
over 50 m beyond the terrace and have a maximum width of 5.5% of their depth.
`bun run test:e2e:cyberpunk` exercises the layout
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

The full-screen orthographic membrane uses normalized pointer coordinates.
Periodic texture samples and analytic slopes shape the moving highlights.
Eight wave slots handle background taps and koi takeoff/landing. Each koi has
its own lifecycle. `SpiritSchool` renders up to four in one batch; picking
uses the same pose as the shader. A second leap dissolves into a departing
orb, without a landing wave. Bounded swimming speed lets slow pointers steer
the fish and fast pointers catch them. Fish react to the same expanding fronts
as the membrane shader. Dragging and scrolling cancel taps.

### Dark theme

Background presses project the 2,400 points into CSS pixels and select the
nearest visible star. Vista dragging unprojects at that depth. Released
stars drift back toward their seed; a tap removes a star until the next visit.
Explosions and dragging push nearby stars at their own depth.
Eight pooled bursts and a short drag trail share one point draw. The Vista
allows horizontal touch drags while reserving vertical swipes for scrolling.

### Light / Anomaly theme

The original 8.75-second flight and five-second supernova run autonomously.
Both cameras share one timeline and 750 seeded silver shards. Impact freezes
their transforms as the pilot camera pulls back inside the spherical nebula. Only
after it fades and the visitor reaches the Vista does first person enter
the white hole. Leaving reverses that transition. The observer stays broadside:
the camera pulls back to frame the expanding shock front and settles on the ship.
`survey.ts` projects the frozen meshes once per layout. The DOM inspection HUD
uses those bounds without rendering idle WebGL frames. Fragment IDs seed fictional
chemistry, spectra and notes; range, orbit and mass use the geometry, orbital
rate and material density. The toggle lives outside
the decorative layer. `useAmbientFrames` handles visibility and pixel budgets;
Dark requests consecutive frames for smooth rotation.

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
