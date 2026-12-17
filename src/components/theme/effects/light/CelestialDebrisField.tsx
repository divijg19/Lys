import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { createPRNG, seedHash } from "@/lib/utils";
import type { FlightUniforms } from "./TheAnomaly";

const vertex = `attribute vec4 shard;
uniform float time,expansion;
varying vec4 color;
void main(){
  float a=shard.w+time*.075;
  mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
  vec3 center=shard.xyz;
  center.xy+=vec2(sin(a),cos(a))*.7;
  center.xy*=1.+expansion*3.;
  vec3 point=position*vec3(.1,.34,.1)*(.4+fract(shard.w));
  point.xy=spin*point.xy;
  vec4 view=modelViewMatrix*vec4(point+center,1.);
  float fade=smoothstep(0.,4.,-view.z)*(1.-smoothstep(20.,60.,-view.z));
  color=vec4(mix(vec3(.41,.48,.65),vec3(.94,.97,1.),.5+.5*(spin*normal.xy).x),fade*(1.-expansion));
  gl_Position=projectionMatrix*view;
}`;
const fragment = `varying vec4 color;void main(){gl_FragColor=color;}`;
export function CelestialDebrisField({ material }: { material: FlightUniforms }) {
  const field = useRef<InstancedMesh>(null);
  useFrame(() => {
    if (field.current) field.current.visible = material.uniforms.expansion.value < 1;
  });
  const { shards, dust } = useMemo(() => {
    const rng = createPRNG(seedHash("light:debris"));
    const shards = new Float32Array(420 * 4);
    const dust = new Float32Array(1800 * 3);
    for (let i = 0; i < shards.length; i += 4) {
      const angle = rng() * Math.PI * 2;
      const radius = 2 + rng() * 22;
      shards.set([Math.cos(angle) * radius, Math.sin(angle) * radius, 60 * rng() - 20, angle], i);
    }
    for (let i = 0; i < dust.length; i++) dust[i] = (rng() - 0.5) * 80;
    return { shards, dust };
  }, []);
  return (
    <>
      <instancedMesh
        ref={field}
        args={[undefined, undefined, shards.length / 4]}
        frustumCulled={false}
      >
        <octahedronGeometry>
          <instancedBufferAttribute
            attach="attributes-shard"
            args={[shards, 4]}
          />
        </octahedronGeometry>
        <shaderMaterial
          args={[material]}
          transparent
          depthWrite={false}
          vertexShader={vertex}
          fragmentShader={fragment}
        />
      </instancedMesh>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[dust, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#8396bb"
          size={0.055}
          transparent
          opacity={0.68}
        />
      </points>
    </>
  );
}
