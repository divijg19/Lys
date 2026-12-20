# DARK - STARFIELD

Background presses project the 2,400 points into CSS pixels and select the
nearest visible star. Vista dragging unprojects at that depth. Released
stars drift back toward their seed; a tap removes a star until the next visit.
Explosions and dragging push nearby stars at their own depth.
Eight pooled bursts and a short drag trail share one point draw. The Vista
allows horizontal touch drags while reserving vertical swipes for scrolling.

In the Vista, Tap to **Burst nearest star**. Check propagation from a drag, a burst outside the Vista and a fresh field on return. The animation uses display cadence; reduced motion holds a still frame.

Source: `src/components/theme/scenes/DarkScene.tsx`. See [shared constraints and checks](./README.md).
