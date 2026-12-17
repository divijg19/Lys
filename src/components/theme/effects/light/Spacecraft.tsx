import { useMemo } from "react";
import { BufferGeometry, Color, Float32BufferAttribute } from "three";

// Each station describes a cross section: depth, half-span, centre height, thickness.
type Station = [number, number, number, number];
function buildHull() {
  const positions: number[] = [];
  const colors: number[] = [];
  function loft(x: number, paint: string, stations: Station[]) {
    const color = new Color(paint);
    const rings = stations.map(([z, w, y, h]) =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i * Math.PI) / 6;
        return [x + w * Math.cos(angle), y + h * Math.sin(angle), z];
      })
    );
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1],
        b = rings[j];
      for (let i = 0; i < 12; i++) {
        const k = (i + 1) % 12;
        positions.push(...a[i], ...a[k], ...b[i], ...b[i], ...a[k], ...b[k]);
        for (let n = 0; n < 6; n++) colors.push(color.r, color.g, color.b);
      }
    }
  }
  loft(0, "#dde6f6", [
    [-1.9, 0, 0, 0],
    [-0.65, 0.32, 0, 0.19],
    [0.35, 0.48, 0, 0.25],
    [1, 0.29, 0.02, 0.15],
    [1.06, 0, 0, 0],
  ]);
  loft(0, "#20314d", [
    [-1.15, 0, 0.13, 0],
    [-0.38, 0.21, 0.2, 0.16],
    [0.08, 0.19, 0.23, 0.13],
    [0.3, 0, 0.21, 0],
  ]);
  loft(0, "#455574", [
    [0.15, 0, 0.24, 0],
    [0.7, 0.105, 0.23, 0.06],
    [1, 0.06, 0.16, 0.03],
    [1.02, 0, 0.14, 0],
  ]);
  for (const side of [-1, 1]) {
    loft(side * 0.52, "#455574", [
      [-0.75, 0, 0, 0],
      [0.56, 0.4, 0, 0.16],
      [1.15, 0.24, 0, 0.14],
      [1.17, 0, 0, 0],
    ]);
    loft(side * 0.54, "#edf6ff", [
      [-0.6, 0, 0.05, 0],
      [0.4, 0.21, 0.12, 0.11],
      [0.98, 0.21, 0.11, 0.09],
      [1, 0, 0.1, 0],
    ]);
    loft(side * 0.55, "#17243e", [
      [0.9, 0.19, 0, 0.18],
      [1.22, 0.18, 0, 0.165],
      [1.23, 0, 0, 0],
    ]);
    loft(side * 0.55, "#75efff", [
      [1.23, 0.13, 0, 0.105],
      [1.25, 0.11, 0, 0.09],
      [1.26, 0, 0, 0],
    ]);
    loft(side * 0.55, "#ffffff", [
      [1.26, 0.08, 0, 0.06],
      [1.27, 0, 0, 0],
    ]);
    loft(side * 0.63, "#667da2", [
      [0.26, 0, 0.15, 0],
      [0.94, 0.035, 0.41, 0.28],
      [1.1, 0, 0.21, 0],
    ]);
    loft(side * 1.32, "#35bcd9", [
      [0.81, 0, 0, 0],
      [0.91, 0.035, 0, 0.055],
      [1.03, 0, 0, 0],
    ]);
  }
  loft(0, "#a6b8d5", [
    [-0.82, 0, 0, 0],
    [0.08, 0.86, 0, 0.08],
    [0.91, 1.46, 0, 0.04],
    [1.02, 1.35, 0, 0.015],
    [1.03, 0, 0, 0],
  ]);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
export function Spacecraft() {
  const hull = useMemo(buildHull, []);
  return (
    <mesh geometry={hull}>
      <meshStandardMaterial
        vertexColors
        roughness={0.46}
        metalness={0.22}
      />
    </mesh>
  );
}
