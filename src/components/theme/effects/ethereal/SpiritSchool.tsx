import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type InstancedMesh, Vector2 } from "three";
import { vista } from "../../ThemeVista";
import { Koi, type Pond } from "./koi";

// One quad per spirit. Bend the local spine more strongly toward the tail;
// analytic fins and tapered streamers stay smooth at small projected sizes.
const vertex = `uniform vec2 viewportSize;
uniform vec4 fish[4],spirit[4];
varying vec2 uvFish;
flat varying vec4 glow;
void main(){
 vec4 p=fish[gl_InstanceID];glow=spirit[gl_InstanceID];
 uvFish=position.xy;
 float c=cos(p.z),s=sin(p.z);
 vec2 xy=p.xy+mat2(c,s,-s,c)*uvFish*p.w/viewportSize;
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`;
const fragment = `varying vec2 uvFish;
flat varying vec4 glow;
float mist(vec2 p,vec2 radius){
 vec2 q=p/radius;
 return exp(-dot(q,q)*1.6);
}
void main(){
 vec2 p=uvFish;
 float t=glow.y;
 float tail=clamp(.36-p.x,0.,1.);
 p.y+=sin(t+tail*5.)*.135*tail*tail;
 float side=abs(p.y);
 // Overlapping washes of light, with a slow ripple through the split tail.
 float body=mist(p-vec2(.15,0.),vec2(.34,max(.05,.14+.16*p.x)));
 float fin=mist(vec2(p.x-.07,side-.145+.55*(p.x-.07)),vec2(.14,.076));
 float fan=mist(vec2(p.x+.41,side+(.41+.07*sin(t))*(p.x+.23)),vec2(.24,.069));
 float stem=mist(p+vec2(.205,0.),vec2(.24,.066));
 float silk=mist(p+vec2(.29,0.),vec2(.43,.16));
 float shape=.69*body+.36*fin+.48*fan+.45*stem+.13*silk;
 float gleam=mist(p-vec2(.19+.06*sin(t*.7),0.),vec2(.19,.057));
 vec3 color=mix(vec3(.16,.36,.56),vec3(.85,.97,1.),.3*tail+.5*gleam+.25*glow.z);
 color+=vec3(.19,.23,.25)*(fin+silk);
 shape*=.92+.08*sin(t*.63);
 float d=length(uvFish);
 float orb=exp(-d*d*22.)*.62+exp(-d*d*220.);
 color=mix(color,mix(vec3(.31,.67,.94),vec3(.98,1.,1.),smoothstep(.25,1.,orb)),glow.w);
 float alpha=mix(shape*(.86+.14*glow.z),orb,glow.w);
 gl_FragColor=vec4(color,glow.x*alpha);
}`;
export function newSchool() {
  return Array.from({ length: 4 }, (_, i) => new Koi(i));
}
export function SpiritSchool({
  school,
  pond,
  ripple,
  wake,
}: {
  school: Koi[];
  pond: Pond;
  ripple: (x: number, y: number) => void;
  wake: (seconds: number) => void;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const size = useThree((s) => s.size);
  const clock = useRef({ elapsed: 0, visit: vista.visit });
  const uniforms = useMemo(
    () => ({
      viewportSize: { value: new Vector2() },
      fish: { value: school.map((k) => k.pose) },
      spirit: { value: school.map((k) => k.light) },
    }),
    [school]
  );
  useEffect(() => {
    const call = () => {
      if (vista.active && school.some((k) => k.jump(ripple))) wake(3.6);
    };
    window.addEventListener("vista-action", call);
    return () => window.removeEventListener("vista-action", call);
  }, [school, ripple, wake]);
  useFrame((_, delta) => {
    if (!mesh.current) return;
    const time = clock.current;
    if (time.visit !== vista.visit) {
      time.visit = vista.visit;
      time.elapsed = 0;
      for (const k of school) k.reset();
    }
    mesh.current.visible = vista.active;
    if (!vista.active) return;
    const dt = Math.min(0.12, delta);
    time.elapsed += dt;
    uniforms.viewportSize.value.set(size.width, size.height);
    mesh.current.count = size.width < 500 ? 3 : 4;
    for (const k of school) {
      if (k.id >= mesh.current.count) {
        k.light.x = 0;
        continue;
      }
      k.step(dt, time.elapsed, size.width, size.height, ripple, pond, school);
    }
  });
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, 4]}
      frustumCulled={false}
      renderOrder={1}
    >
      <planeGeometry args={[1.7, 1.2]} />
      <shaderMaterial
        transparent
        depthTest={false}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </instancedMesh>
  );
}
