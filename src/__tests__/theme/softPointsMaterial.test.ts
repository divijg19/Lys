import { describe, expect, it } from "vitest";
import { createSoftPointsMaterial } from "@/components/theme/effects/SoftPointsMaterial";

/**
 * WebGL draws points as squares; the material's whole job is the circular mask it patches
 * into the fragment shader. The patch is asserted here because a headless test cannot read
 * pixels from a WebGL context.
 */
describe("the soft points material", () => {
  it("masks the square point sprite into a circle", () => {
    const material = createSoftPointsMaterial();
    const shader = { fragmentShader: "void main() {\n\t#include <opaque_fragment>\n}" };

    // three calls the hook with its shader object; the second argument (renderer) is unused.
    (material.onBeforeCompile as (shader: unknown, renderer: unknown) => void)(shader, {});

    expect(shader.fragmentShader).toMatch(/gl_PointCoord/);
    expect(shader.fragmentShader).toMatch(/smoothstep\(1\.0 - delta, 1\.0 \+ delta, r\)/);
    // The mask is applied after the colour has been written, so it only scales alpha.
    expect(shader.fragmentShader).toMatch(/mask \* gl_FragColor\.a/);
    material.dispose();
  });

  it("leaves a shader without the chunk untouched", () => {
    const material = createSoftPointsMaterial();
    const shader = { fragmentShader: "void main() {}" };
    (material.onBeforeCompile as (shader: unknown, renderer: unknown) => void)(shader, {});
    expect(shader.fragmentShader).toBe("void main() {}");
    material.dispose();
  });
});
