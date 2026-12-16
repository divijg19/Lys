let supported: boolean | undefined;

export function canUseWebGL() {
  if (supported !== undefined) return supported;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    supported = !!gl;
    return supported;
  } catch {
    return false;
  }
}
