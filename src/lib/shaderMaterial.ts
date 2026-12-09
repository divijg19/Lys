import { ShaderMaterial } from "three";

/**
 * A small stand-in for drei's `shaderMaterial`.
 *
 * It builds a `ShaderMaterial` subclass whose uniform names are also instance properties, so a
 * shader can be used both imperatively (`new Material()`) and declaratively in JSX
 * (`<material uTime={...} />`, after `extend`). That was the only thing drei was used for across
 * the theme scenes, and it is ~30 lines.
 */
export function shaderMaterial(
  uniforms: Record<string, unknown>,
  vertexShader: string,
  fragmentShader: string
) {
  return class extends ShaderMaterial {
    constructor() {
      super({
        uniforms: Object.fromEntries(
          Object.entries(uniforms).map(([key, value]) => [key, { value }])
        ),
        vertexShader,
        fragmentShader,
      });

      // Every uniform becomes a getter/setter over `uniforms[key].value`.
      for (const key of Object.keys(uniforms)) {
        Object.defineProperty(this, key, {
          get() {
            return this.uniforms[key].value;
          },
          set(value) {
            this.uniforms[key].value = value;
          },
        });
      }
    }
  };
}
