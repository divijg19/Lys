// The seven stops correspond to the direct sections in HomePage. Contacts can
// start below the maximum scroll offset, so reserve the last stretch for arrival.
const stops = [0, 0.13, 0.25, 0.45, 0.65, 0.84, 0.92, 1];
export const distance = 106;

export function journey(path: string, tops: number[], height: number, viewport: number) {
  const end = Math.max(1, height - viewport);
  const anchors = [0];
  if (path === "/" && tops.length === stops.length - 1) {
    for (const top of tops.slice(1)) {
      anchors.push(Math.max(0, top - viewport * 0.52));
    }
  }
  anchors.push(end);
  // Keep the map strictly increasing even for a very tall viewport.
  const usable = anchors.every((v, i) => !i || v > anchors[i - 1]);
  return (scroll: number) => {
    const y = Math.max(0, Math.min(end, scroll));
    const t = y / end;
    if (path === "/projects") return 0.65 + 0.13 * t;
    if (path.startsWith("/projects/")) return 0.77;
    if (path !== "/") return 1;
    if (!usable || anchors.length !== stops.length) return t;
    const i = anchors.findIndex((v, index) => index > 0 && v >= y);
    const f = (y - anchors[i - 1]) / (anchors[i] - anchors[i - 1]);
    return stops[i - 1] + (stops[i] - stops[i - 1]) * f;
  };
}

export function advance(current: number, target: number, seconds: number) {
  const gap = target - current;
  if (Math.abs(gap) > 0.08 || Math.abs(gap) < 0.00005) return target;
  return target - gap * Math.exp(-seconds * 19);
}

// A smooth descent with zero vertical velocity at both ends. Look slightly
// downhill on approach; keep the horizon level through the lower district.
export function pose(t: number) {
  const u = Math.min(1, t / 0.53);
  return {
    x: 0.8 * Math.sin(3 * Math.PI * t) - 0.35 * Math.sin(5 * Math.PI * t),
    y: 1.75 + 19 * (1 - u * u * (3 - 2 * u)),
    z: -distance * t,
    pitch: -0.055 - 0.22 * Math.sin(Math.PI * u) - 0.08 * (1 - u),
  };
}
