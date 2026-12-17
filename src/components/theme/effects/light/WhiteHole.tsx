import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MathUtils, type Mesh } from "three";

// Sample the same shearing disc along the direct and folded light paths.
const fragment = `varying vec2 p;
uniform float time,opacity;
float stream(float radius,float angle,float rate){
 float phase=angle+time*rate/(.7+radius);
 float warp=sin(phase*3.+radius*6.)+.42*sin(phase*7.-radius*11.+time*.45);
 float u=radius*39.-time*2.+warp*1.7;
 float threads=sin(u)+.55*sin(u*2.4+warp)+.32*sin(u*4.2+phase*8.);
 return .48+.26*warp+.19*threads;
}
void main(){
 float tilt=.145+.042*sin(time*.19);
 vec2 q=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p;
 float r=length(q), a=atan(q.y,q.x+.00001);
 float aa=max(.002,fwidth(r));
 float lens=1./(1.+q.x*q.x*.48);
 float fold=length(vec2(q.x*.68,q.y-.19*lens));
 float filaments=stream(fold,a,1.55);
 float arc=exp(-abs(fold-1.21)*5.4)*(.42+.79*filaments);
 float band=q.y+.19*lens+.018*sin(3.*q.x-time*.38);
 float disk=length(vec2(q.x,band*5.8));
 float flow=stream(disk,atan(band*5.8,q.x+.001),2.6);
 float belt=exp(-abs(band)*5.)*(.55+.91*flow);
 float corona=stream(r,a,2.2);
 float halo=exp(-abs(r-1.05)*3.)*(.52+.59*corona);
 float ink=clamp((arc+belt+halo)*(1.-smoothstep(1.65,4.4,r)),0.,1.);
 vec3 dusk=mix(vec3(.13,.24,.56),vec3(.53,.16,.34),.5+.5*sin(a+.4*time));
 vec3 c=mix(vec3(1.),mix(dusk,vec3(.012,.015,.037),ink),ink);
 // A thin secondary image and a sharp dark boundary frame the emitting core.
 c+=vec3(.7,.79,1.)*exp(-abs(r-1.105)*95.);
 c=mix(c,vec3(.007,.009,.025),1.-smoothstep(1.01,1.07+aa,r));
 c=mix(vec3(1.),c,smoothstep(.87-aa,.87+aa,r));
 c+=vec3(.15,.26,.52)*exp(-abs(r-.88)*56.);
 c=mix(c,vec3(.45,.54,.79),.24*exp(-abs(band)*45.)*smoothstep(.72,1.,r));
 gl_FragColor=vec4(c,opacity);
}`;
export function WhiteHole({
  flight,
  horizon,
  third,
}: {
  flight: { current: number };
  horizon: { current: number };
  third: boolean;
}) {
  const mesh = useRef<Mesh>(null);
  const material = useMemo(() => ({ uniforms: { time: { value: 0 }, opacity: { value: 0 } } }), []);
  useFrame(({ size }) => {
    if (!mesh.current) return;
    const t = flight.current;
    mesh.current.visible = !third && horizon.current > 0;
    mesh.current.scale.setScalar(2.5 * Math.min(1, size.width / size.height));
    material.uniforms.opacity.value = MathUtils.smoothstep(horizon.current, 0.25, 1);
    material.uniforms.time.value = t;
  });
  return (
    <mesh
      ref={mesh}
      renderOrder={-1}
    >
      <planeGeometry args={[9, 9]} />
      <shaderMaterial
        args={[material]}
        transparent
        depthWrite={false}
        vertexShader={`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={fragment}
      />
    </mesh>
  );
}
