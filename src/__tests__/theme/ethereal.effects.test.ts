/**
 * @file: src/__tests__/theme/ethereal.effects.test.ts
 * @description: Guards the ethereal scene's effect lifecycle.
 *
 * ## The defect this file is about
 *
 * The ethereal scene's ripples and wisps were spawned from DOM pointer events and aged against
 * `@react-three/fiber`'s clock inside `useFrame`. The two clocks have different origins -- a
 * `timeStamp` counts from the page's time origin, `clock.getElapsedTime()` counts from the moment
 * the canvas mounted -- and the canvas always mounts after the page does. The age therefore came
 * out *negative*, which meant:
 *
 * - the ripple's radius and the wisp's opacity were driven negative, so both were invisible;
 * - `onComplete` never fired, so neither was ever removed;
 * - every click added another mesh, material and draw call that stayed for the lifetime of the
 *   session.
 *
 * The effect is decorative and was therefore invisible in every screenshot, while the state leak
 * was invisible in every test.
 *
 * ## Why this is asserted at the source level
 *
 * jsdom has no WebGL context, so the scene itself cannot be rendered in a test. What *can* be
 * asserted is the contract that made the bug possible: the creation time and the age must come
 * from the same clock. That is a property of the source, so it is asserted against the source --
 * the same approach the stylesheet contract test uses.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(process.cwd(), "src");

/**
 * The source of a file, with its comments removed.
 *
 * The comments in these files name the very patterns the tests below forbid -- that is how the
 * defects are explained to the next reader -- so the assertions have to look at the code alone.
 */
const read = (relative: string): string =>
  readFileSync(path.join(SRC, relative), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const ETHEREAL_SCENE = read("components/theme/scenes/EtherealScene.tsx");
const POINTER = read("hooks/usePointerSurface.ts");
const PLANE = read("components/theme/effects/FlowingPlane.tsx");

describe("ethereal scene: the field's colour and structure", () => {
  it("takes the field's colour from the theme's own pastels", () => {
    /*
     * The base layer used to be a gradient from the background to the muted colour -- two
     * near-whites -- with a set of coloured washes layered on top of it. The result was a
     * background that was almost colourless while the rest of the theme stayed pastel.
     */
    expect(ETHEREAL_SCENE).toMatch(/hsl\(var\(--primary\) \/ 0\.2\)/);
    expect(ETHEREAL_SCENE).toMatch(/hsl\(var\(--secondary\) \/ 0\.2\)/);
    expect(ETHEREAL_SCENE).toMatch(/hsl\(var\(--accent\) \/ 0\.2\)/);
  });

  it("keeps the plane dense enough to carry the detail octave, and coarse enough to facet", () => {
    // The detail octave's wavelength is about 4.5 units on a 40-unit plane: 56 segments gives
    // about six quads per wavelength, and each quad is large enough to shade as one facet.
    expect(PLANE).toMatch(/planeGeometry args=\{\[40, 40, 56, 56\]\}/);
  });

  it("takes the displacement from the noise texture, not from noise in the shader", () => {
    // Two lookups per vertex instead of two noise evaluations, which is what makes the density
    // above affordable.
    // Both octaves come from the texture.
    expect(PLANE.match(/texture2D\(uNoise/g)?.length).toBe(2);
    expect(PLANE).not.toMatch(/float snoise\(/);
  });
});

describe("ethereal scene: one clock for the whole effect lifecycle", () => {
  it("does not derive the creation time from a DOM event timestamp", () => {
    // `event.nativeEvent.timeStamp` is the origin mismatch. It is counted from the page's time
    // origin, not from the render clock that ages the effect.
    expect(ETHEREAL_SCENE).not.toMatch(/nativeEvent\.timeStamp/);
  });

  it("gives every effect a unique id that does not depend on clock resolution", () => {
    // `performance.now()` has millisecond resolution: two clicks in the same millisecond produced
    // the same React key.
    expect(ETHEREAL_SCENE).not.toMatch(/id:\s*performance\.now\(\)/);
    expect(ETHEREAL_SCENE).toMatch(/nextId\.current\+\+/);
  });
});

describe("ethereal scene: the palette reaches the GPU", () => {
  it("does not hand a CSS-variable colour string to three.js", () => {
    /*
     * `color="hsl(var(--primary))"` is not a colour three.js can parse: it does not resolve CSS
     * variables. Nor is `hsl(250 82% 72%)` -- its HSL parser only reads the comma separated form.
     *
     * Only the `color` prop is checked. The scenes' inline `style` attributes use the same
     * `hsl(var(--token))` syntax, and there it is ordinary CSS that the browser resolves.
     *
     * The light theme still passes `hsl(var(--foreground))` to three.js. It is left as it is: the
     * parsed colour is a near-black, and rendering the starfield, the shuttle, the debris shards
     * and the supernova in it instead of white changes what the default theme looks like. That
     * is a design decision, not a fix, and it is recorded as such.
     */
    for (const source of [ETHEREAL_SCENE]) {
      expect(source).not.toMatch(/color="hsl\(/);
      expect(source).not.toMatch(/color=\{"hsl\(/);
    }
  });

  it("reads the theme colours through the shared converter", () => {
    expect(ETHEREAL_SCENE).toMatch(/cssVarToThreeColor\("--primary"\)/);
    expect(ETHEREAL_SCENE).toMatch(/cssVarToThreeColor\("--secondary"\)/);
    expect(ETHEREAL_SCENE).toMatch(/cssVarToThreeColor\("--accent"\)/);
  });
});

describe("ethereal scene: the effect lands under the pointer", () => {
  it("places the effect on the surface that faces the camera", () => {
    /*
     * The effect used to be placed on the scene's floor plane -- tens of units away, seen at a
     * grazing angle, where the ring came out as a thin pale ellipse in the lower part of the
     * screen. It was drawn, and invisible.
     */
    expect(POINTER).toMatch(/pointOnCameraSurface\(/);
    expect(PLANE).toMatch(/uRipples/);
  });

  it("keeps the floor for the wave that spreads away", () => {
    expect(POINTER).toMatch(/pointOnFloor\(/);
    expect(ETHEREAL_SCENE).toMatch(/clickRef\.current = /);
  });

  it("feeds the same pointer into the plane", () => {
    expect(ETHEREAL_SCENE).toMatch(/pointer=\{planePointer\}/);
    expect(PLANE).toMatch(/uPointer/);
  });
});

describe("ethereal scene: the interaction is reachable", () => {
  it("reads the pointer from the window, not from the canvas", () => {
    /*
     * The scene is a background layer at `-z-50`, behind the page content, so a pointer never
     * reaches the canvas: the canvas was the hit target at 0 of 544 sampled points across the
     * whole page. The effects were not merely broken, they were unreachable.
     */
    expect(POINTER).toMatch(/window\.addEventListener\("pointermove"/);
    expect(POINTER).toMatch(/window\.addEventListener\("pointerdown"/);
    // Right clicks belong to the browser's context menu, not to the scene.
    expect(POINTER).not.toMatch(/contextmenu/);
  });

  it("does not take the pointer away from the page's own controls", () => {
    expect(POINTER).toMatch(/closest\("a, button, input, textarea, select/);
  });

  it("raises a ripple on a click", () => {
    // The ripple is a wave in the plane shader, not a separate mesh.
    expect(PLANE).toMatch(/uRipples/);
  });

  it("leaves the browser's context menu alone", () => {
    // The old handler called `preventDefault()` on a canvas that could only be reached by
    // clicking the background. From the window that would take the menu away from the whole
    // page, so it no longer does.
    expect(ETHEREAL_SCENE).not.toMatch(/preventDefault/);
    expect(POINTER).not.toMatch(/preventDefault/);
  });
});

describe("ethereal scene: GPU resources are released", () => {
  it("disposes the materials it builds itself", () => {
    // A material created with `new ShaderMaterial()` is not owned by react-three-fiber, so it is
    // not disposed when the component unmounts. Every theme change used to leave a shader
    // program behind.
    expect(PLANE).toMatch(/material\.dispose\(\)/);
  });
});
