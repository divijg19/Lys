# MIRAGE - DESERT HEAT

`src/components/theme/scenes/MirageScene.tsx` layers fine vertical bands,
a low secondary glow and a broad primary light over the warm gradient.
`src/styles/animations.css` moves the bands with `heat-shimmer-subtle`.
The browser composites CSS layers without a canvas or per-frame React state.

Scroll into the Vista to see the unobstructed shimmer. There is no pointer
capture. Verify the gradient with WebGL disabled, then select reduced motion:
the shimmer should stop. Low data keeps only the static background.

[Theme field guide](README.md)
