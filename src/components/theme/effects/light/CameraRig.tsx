import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { type Group, MathUtils } from "three";
import { vista } from "../../ThemeVista";
import { useAmbientFrames } from "../../useAmbientFrames";
import { CelestialDebrisField } from "./CelestialDebrisField";
import { advanceFlight, impact, settled } from "./journey";
import { Spacecraft } from "./Spacecraft";
import { TheAnomaly } from "./TheAnomaly";

export function CameraRig({ third, still }: { third: boolean; still: boolean }) {
  const flight = useRef(0);
  const ship = useRef<Group>(null);
  const phenomenon = useRef<Group>(null);
  const wake = useAmbientFrames(still);
  const material = useMemo(
    () => ({ uniforms: { time: { value: 0 }, expansion: { value: 0 } } }),
    []
  );
  useFrame(({ camera, size }, delta) => {
    if (document.hidden) return;
    const t = still ? settled : advanceFlight(flight.current, delta, vista.journey);
    flight.current = t;
    const burst = MathUtils.smoothstep(t, impact, settled);
    if (!still && t < settled) wake(0.1);
    material.uniforms.time.value = t;
    material.uniforms.expansion.value = burst;
    const z = 40 - 34 * Math.min(1, t / impact);
    const aspect = Math.min(1, size.width / size.height);
    const chase = (5 + burst * 4) / aspect;
    const lift = third ? 1.5 + burst * 2 : 0;
    camera.position.set(0, lift, z + (third ? chase : 0));
    camera.lookAt(0, third ? (1 - burst) * 0.84 : 0, z - 0.1);
    if (ship.current) {
      ship.current.visible = third;
      ship.current.position.set(0, 0.06 * Math.sin(t * 0.6), z);
      ship.current.rotation.set(0.04 * Math.sin(t * 0.4), burst * 0.54, 0.08 * Math.cos(t * 0.5));
    }
    if (phenomenon.current) {
      phenomenon.current.visible = !third || burst < 1;
      phenomenon.current.scale.setScalar(aspect * (third ? 1 - burst : 1));
    }
  });
  return (
    <>
      <group ref={ship}>
        <Spacecraft />
      </group>
      <group ref={phenomenon}>
        <TheAnomaly material={material} />
      </group>
      <CelestialDebrisField material={material} />
    </>
  );
}
