# Storybook

Run `bun run storybook` for port 6006 or `bun run storybook:build` for
`storybook-static/`. Both generate Velite content first. Avoid running the
Next build simultaneously: it cleans `.velite`.

`.storybook/main.ts` configures Next/Vite, Tailwind and public assets.
`.storybook/preview.tsx` supplies the production theme and motion providers,
an isolated theme storage key and a deterministic local-time override.

- Compare palette, type, spacing, icons and controls in each theme.
- Use the viewport toolbar for mobile navigation and project grids.
- **Sections → Project pages** loads the same compiled articles as `/projects/[slug]`.
  Keep project source files outside Storybook's documentation glob so their
  YAML metadata stays out of the article. Rebuild Velite after content edits.
- Check **Patterns → Theme Menu** for keyboard dismissal and focus return,
  and **Sections → Contact** for validation, loading, success and retry. The
  submission stories intercept the contact POST and restore fetch on exit.
- **Experiences → Vistas** renders the complete homepage with its native
  section order for scroll and theme-switch testing.
- **Themes** pins each world. Scroll from the Hero to its Vista. Use low
  data to verify the CSS fallback and reduced motion to inspect a still.
  **Horizon Sunrise** and **Horizon Sunset** hold the clock at 06:15 and
  18:52 for checking text contrast and the falloff of the Hero shadow.
- **Experiences → Horizon day cycle** isolates the artwork. Live follows
  the toolbar clock; named compositions use the minutes control instead.
  The six locations open at their manual preview times. Hover or focus
  the icon for the current name. **Scene Pill** exercises keyboard focus,
  Escape and changing scenes with reduced motion.
- **Experiences → Horizon art review → Journey** freezes the animation.
  Set minutes to choose the outgoing scene, seconds for the animation pose
  and progress for the passage (0 to 1). At progress 0 the speed control
  plays the environment alone; start above 0 to play through the passage.
  Choose still, quarter, half or full speed. `minutesPerSecond` advances
  lighting within the selected four-hour period. Inspect the sky, landscape,
  alternate exposure, subjects and passage separately. The Actors layer
  shows the current pose beside each row of frames. Enable `onionSkin`
  to compare the preceding pose. Use a contrasting background, grayscale,
  up to 8× zoom and guides for foot pivots, solar discs, the bakery street
  or rail contact. The evening guides trace the wash and wet sand, and
  the terrace guides mark the seat contacts and curb. In Station comparison,
  drag progress to reveal Late Night over Afternoon at the same animation
  second. Both Composition and Station comparison support portrait.
  **Portrait Alighting** and **Portrait Boarding** follow the platform route.
  **Bakery Street** and **Beach Departure** show the walkers crossing the
  lower edge of the landscape into the portrait foreground.
- **Horizon art review** includes presets for Alighting and Boarding at
  half speed, the Reader and Coffee Break in portrait, and Passenger Poses
  with onion skinning, including both stair sequences. **Stair Contacts**
  marks the doorway, treads and foot pivot at quarter speed. **Front Cab**
  isolates the leading roof joint. **Platform Bench** marks the three slats
  and luggage. **Mill Roof** traces the gable, ridge and eaves against the
  valley. **Bridge Construction** overlays the
  lane, parapet, pier axes and projected waterline. Compare **Before Dawn**
  with **Mill And Valley** to inspect the roof and treeline without motion.
  Sunrise starts at 05:50 and advances five local minutes per second. Watch
  the disc emerge from seconds 2 to 8. First Light freezes it at 06:15.
  **Bridge Landing** follows the walker past the last lantern into the gate.
  **Street Depth** holds the pedestrian level with the bicycle at 11.65 s;
  compare the two nearest guide boxes for constant scale. **Uphill** plays
  the reverse walk and **Quay Turn** follows the bend behind the shop.
  **Rear Cab** and **Tail Lamp** freeze the same departure in both lights.
  **Evening Water** cycles from 16:00 to twilight in 48 seconds. Inspect
  the water beside the pier and below the headland. **Terrace** marks the
  stringer and both stair landings; **Beach Landing** shows the portrait crop. Compare
  the widths in **Lighthouse Walk** with **Moonlit Portrait**. **Cloud Studies**
  stacks all six skies at their preview times. **Moonlit Bench** shows
  the plaque against the middle slat. **Waiter Service** starts inside the
  bakery. Scrub to 7–8.5 s for delivery or 25–26.5 s for collection.
  Set speed to zero to inspect a pose and toggle guides for the door,
  walking heights, service route and bridge lane.

Review accessibility findings in the addon and confirm native preferences
in a browser against production. The preview controls simulate app state.
