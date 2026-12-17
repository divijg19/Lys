## Theme Concepts & Implementation Guide

This document summarizes the intent, core identity, and key technical components for the active immersive themes in the portfolio.

---

### Cyberpunk – "Night City: Afterhours"

Descend through a rainy alley to an overlook. Architecture stays fixed as the camera follows native scroll.

Key Effects:

- A seeded harbor skyline with a split-crown landmark, rail traffic and a reflective canal.
- Residential galleries, suspended cables, industrial service ducts and recessed shops.
- English and Japanese lightboxes, distant facade ads and wet neon reflections.
- Pedestrian silhouettes merge into pavement shadows and turn into side streets.
- The distant metro carries a small illuminated Night Line destination board.
- Fine-pointer parallax, hover/focus lighting and a contact confirmation pulse.

Design Principles:

- Cyan and rose light over blue-black buildings, with quieter areas behind copy.
- Lift the gaze past Contact and ease the text shading away as the harbor opens up.

---

### Dark – "The Abyss"

Click a star anywhere on the background to make it burst and push nearby stars away.
At the Vista, drag stars out of orbit. Vertical touch gestures scroll;
drag horizontally to move a star. Returning after leaving the Vista restores the field.

### Ethereal – "A Placid Dreamscape"

Serene, luminous field anchored by a flowing noise-driven plane and ephemeral interaction echoes.

Key Effects:

- A viewport-filling silk surface blends three theme pastels with continuous highlights.
- The pointer depresses the surface. Background taps launch ripples.
- Up to four spirit koi appear only at the Vista. They avoid ripples and slow pointers.
  Tap once for a leap and again after landing for a farewell.
- A shared clock drives texture drift and wave propagation.

Design Principles:

- Soft translucency, pastel gradients, low-frequency motion, gentle easing.

---

### Light (Anomaly Arc)

Expansive, forward journey culminating in anomaly encounter sequence.

Key Effects:

- First-person flight or a distant side view of the procedural exploration ship.
- Silver shards freeze as the camera pulls back through the blue-pink supernova.
- After the blast, the Vista reveals an inverted horizon ejecting shards in first person
  or the ship frozen among them in observer view. Hover or tap to inspect the ship
  and individual shards. Tab to **Inspect next object** and use the arrow keys
  to browse readings; Escape dismisses the HUD.

Design Principles:

- Clean luminous palette, spacefaring clarity, cinematic escalation.

---

### Mirage – "The Unstable Reality"

Still desert scene—distortion emerges only through interaction or scripted pulses (heat refraction potential).

Current Elements:

- Procedural sky + ground foundation (baseline scene file).
- Future: localized refractive heat shimmer & chromatic displacement.

Design Principles:

- Sand/ochre tonal base, crisp UI layering, abrupt distortion transitions.

---

### Vista

Light, Dark, Cyberpunk, Ethereal, Horizon and Mirage end with a clear viewport
on the live homepage. Simple ends at Contact. See [Architecture](../../../ARCHITECTURE.md)
for lifecycle, fallback and verification details.
