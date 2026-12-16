## Theme Concepts & Implementation Guide

This document summarizes the intent, core identity, and key technical components for the active immersive themes in the portfolio.

---

### Cyberpunk – "Night City: Afterhours"

Descend through a rainy alley to an overlook. Architecture stays fixed as the camera follows native scroll.

Key Effects:

- A seeded harbor skyline with a split-crown landmark, rail traffic and a reflective canal.
- Residential galleries, suspended cables, industrial service ducts and recessed shops.
- Local signs, warm interiors, shader rain, steam and distorted street reflections.
- Fine-pointer parallax, hover/focus lighting and a contact confirmation pulse.

Design Principles:

- Cyan and rose light over blue-black buildings, with quieter areas behind copy.
- Lift the gaze past Contact and ease the text shading away as the harbor opens up.

---

### Ethereal – "A Placid Dreamscape"

Serene, luminous field anchored by a flowing noise-driven plane and ephemeral interaction echoes.

Key Effects:

- The field's colour is a gradient of the theme's own three pastels, with two slow blobs over it;
  the 3D plane adds the structure, not the colour.
- FlowingPlane (dual-scale noise from a periodic texture, displaced at 128x128 segments).
- Every fade is per second rather than per frame, so the scene moves the same way on every
  display.

Design Principles:

- Soft translucency, pastel gradients, low-frequency motion, gentle easing.

---

### Light (Anomaly Arc)

Expansive, forward journey culminating in anomaly encounter sequence.

Key Effects:

- CameraRig state machine: free travel → cinematic third-person → anomaly lock.
- Debris field + star/particle parallax.
- HUD distance feedback.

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

### Simple / Dark / Light (Foundational Modes)

Baseline accessibility & contrast variants; act as low-complexity fallbacks in reduced-motion / low-data contexts.

Shared Technical Notes:

- Theme registry (`lib/themes.ts`) enumerates all names consumed by `ThemeProvider`.
- `ThemeBackground` orchestrates graceful cross-fades & low-data gating.
- All scenes respect `data-reduce-motion` and `data-low-data` attributes for perf & accessibility.

---

### Performance Patterns (Cross-Theme)

- Frame consolidation (shared pulses, centralized loops).
- Ref caches for scene objects (avoid per-frame tree scans).
- Idle skipping for procedural canvases (lightning).
- Precomputed per-building factors (divergence, pair index fraction).

### Roadmap (Visual Enhancements)

- Mirage heat refraction shader.
- Worker-offloaded rain / lightning (OffscreenCanvas) when supported.
- Unified EffectsClock to sync noise phases & pulses across themes.

This guide evolves with each thematic refinement; maintain behavioral parity when optimizing.
