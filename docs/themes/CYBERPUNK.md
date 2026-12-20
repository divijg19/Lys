# CYBERPUNK - NIGHT CITY ALLEY : AFTERHOURS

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

Low data or missing WebGL2 shows the CSS skyline. Reduced motion holds a still city. Verify the approach, street-level signage and terrace at the Vista.

Source: `src/components/theme/scenes/CyberpunkScene.tsx`. See [shared constraints and checks](./README.md).
