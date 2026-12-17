import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Euler, type Group, type InstancedMesh, MathUtils, Object3D, Vector3 } from "three";
import { createPRNG, seedHash } from "@/lib/utils";
import { impact, settled } from "./journey";
import { survey, type Target } from "./survey";

const count = 750;
// Keep the original seed and draw order, including orientation and orbit axis.
function birthField() {
  const rng = createPRNG(seedHash(`debris:${count}`));
  const randS = () => rng() - 0.5;
  return Array.from({ length: count }, () => {
    const axis = new Vector3(randS(), randS(), randS()).normalize();
    const position = new Vector3(randS() * 80, randS() * 80, randS() * 80);
    const scale = new Vector3(0.1 + rng() * 0.2, 0.1 + rng() * 0.8, 0.1 + rng() * 0.2);
    const rotation = new Euler(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    const speed = 0.0001 + rng() * 0.0005;
    return { axis, position, scale, rotation, speed };
  });
}
export function CelestialDebrisField({
  flight,
  horizon,
  third,
  ship,
  onSurvey,
}: {
  flight: { current: number };
  horizon: { current: number };
  third: boolean;
  ship: { current: Group | null };
  onSurvey: (targets: Target[]) => void;
}) {
  const field = useRef<InstancedMesh>(null);
  const shards = useMemo(birthField, []);
  const dummy = useMemo(() => new Object3D(), []);
  const frozen = useRef(false);
  const layout = useRef<object | null>(null);
  useFrame(({ size }) => {
    const mesh = field.current;
    if (!mesh) return;
    const t = flight.current;
    const blend = third ? 0 : MathUtils.smoothstep(horizon.current, 0, 1);
    const stationary = t >= impact && blend === 0;
    if (stationary && frozen.current) return;
    frozen.current = stationary;
    const radius = 2.5 * Math.min(1, size.width / size.height);
    const frames = Math.min(t, impact) * 60;
    for (let i = 0; i < count; i++) {
      const s = shards[i];
      dummy.position.copy(s.position);
      if (blend < 1) dummy.position.applyAxisAngle(s.axis, s.speed * frames);
      dummy.rotation.copy(s.rotation);
      dummy.rotation.y += frames * 0.001;
      dummy.scale.copy(s.scale);
      if (blend > 0) {
        const age = ((t - impact) * (0.045 + s.speed * 115) + s.rotation.x * 2) % 1;
        const theta = s.position.x + 1.35 * (1 - Math.exp(-4 * age));
        const r = radius * (1.04 + age * (1.5 + age * 5));
        dummy.position.x = MathUtils.lerp(dummy.position.x, Math.cos(theta) * r, blend);
        dummy.position.y = MathUtils.lerp(dummy.position.y, Math.sin(theta) * r, blend);
        dummy.position.z = MathUtils.lerp(dummy.position.z, age * (s.axis.y * 3 + 3), blend);
        dummy.rotation.z = MathUtils.lerp(s.rotation.z, theta, blend * Math.exp(-age * 4));
        dummy.rotation.y += age * 5 * blend;
        dummy.scale.multiplyScalar(
          MathUtils.lerp(
            1,
            ((0.2 + age * 0.43) *
              MathUtils.smoothstep(age, 0, 0.08) *
              (1 - MathUtils.smoothstep(age, 0.78, 1)) *
              radius) /
              2.5,
            blend
          )
        );
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  useFrame(({ camera, size }) => {
    if (!third || flight.current < settled) {
      layout.current = null;
      return;
    }
    if (layout.current === size || !ship.current || !field.current) return;
    layout.current = size;
    onSurvey(survey(camera, ship.current, field.current, shards, size.width, size.height));
  });
  return (
    <instancedMesh
      ref={field}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="white"
        roughness={0.5}
        metalness={0.2}
      />
    </instancedMesh>
  );
}
