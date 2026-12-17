import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { type Group, MathUtils, Vector3 } from "three";
import { vista } from "../../ThemeVista";
import { useAmbientFrames } from "../../useAmbientFrames";
import { Starfield } from "../Starfield";
import { CelestialDebrisField } from "./CelestialDebrisField";
import { advanceFlight, impact, observer, revealHorizon, settled } from "./journey";
import { Spacecraft } from "./Spacecraft";
import type { Target } from "./survey";
import { TheAnomaly } from "./TheAnomaly";
import { WhiteHole } from "./WhiteHole";

export function CameraRig({
  third,
  still,
  onSurvey,
}: {
  third: boolean;
  still: boolean;
  onSurvey: (targets: Target[]) => void;
}) {
  const flight = useRef(0);
  const horizon = useRef(0);
  const eye = useRef(new Vector3(0, 0, 40));
  const focus = useRef(new Vector3());
  const target = useRef(new Vector3());
  const ship = useRef<Group>(null);
  const stars = useRef<Group>(null);
  const idle = useRef(40);
  const wake = useAmbientFrames(still, idle);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const scroll = () => invalidate();
    if (!third) window.addEventListener("scroll", scroll, { passive: true });
    invalidate();
    return () => window.removeEventListener("scroll", scroll);
  }, [third, invalidate]);
  useFrame(({ camera, size, pointer }, dt) => {
    if (document.hidden) return;
    const t = still ? settled : advanceFlight(flight.current, dt);
    flight.current = t;
    const after = MathUtils.smoothstep(t, impact, impact + 1.4);
    const aspect = size.width / size.height;
    const z = Math.max(5, 40 - t * 4);
    const destination = Number(!still && revealHorizon(t, vista.progress));
    const step = Math.min(dt, 0.1) / 1.65;
    horizon.current = MathUtils.clamp(destination, horizon.current - step, horizon.current + step);
    const blend = MathUtils.smoothstep(horizon.current, 0, 1);
    idle.current = 0;
    if (!still && (t < settled || (!third && (destination || blend > 0)))) wake(0.08);
    const ease = t >= settled ? 1 : 1 - 0.95 ** (dt * 60);
    const point = target.current;
    eye.current.lerp(t < impact ? point.set(0, 0, z) : point.set(0, 15, 25), ease);
    focus.current.lerp(
      t < impact ? point.set(pointer.x * 2, -pointer.y * 2, z - 15) : point.set(0, 0, 0),
      ease
    );
    if (third) {
      const view = observer(z, aspect, t);
      camera.position.set(view.distance, view.distance * (0.22 + 0.14 * after), view.centre);
      camera.lookAt(0, 0, view.centre);
      camera.rotateZ(view.roll);
      if (ship.current) ship.current.position.z = view.shipZ;
    } else {
      camera.position.copy(eye.current);
      camera.position.lerp(point.set(0, 0, 10), blend);
      camera.lookAt(focus.current);
    }
    if (ship.current) {
      ship.current.visible = third;
      ship.current.rotation.x = 0.12 * after;
    }
    if (stars.current) stars.current.visible = t < settled;
  }, -2);
  return (
    <>
      <group ref={ship}>
        <Spacecraft />
      </group>
      <group ref={stars}>
        <Starfield
          count={500}
          speed={-0.03}
          color="#172033"
          size={0.002}
          radius={200}
          opacity={0.15}
        />
      </group>
      <TheAnomaly
        flight={flight}
        third={third}
      />
      <WhiteHole
        flight={flight}
        horizon={horizon}
        third={third}
      />
      <CelestialDebrisField
        ship={ship}
        onSurvey={onSurvey}
        flight={flight}
        horizon={horizon}
        third={third}
      />
    </>
  );
}
