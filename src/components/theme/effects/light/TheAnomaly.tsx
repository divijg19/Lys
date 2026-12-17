import { impact } from "./journey";
export type FlightUniforms = {
  uniforms: { time: { value: number }; expansion: { value: number } };
};

const vertex = `varying vec2 p;
void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragment = `varying vec2 p;
uniform float time,expansion;
void main(){
  float t=time-${impact}.;
  float e=expansion;
  float scale=1.3-.93*smoothstep(-2.,0.,t)+.71*smoothstep(0.,2.,t);
  vec2 q=p/scale;
  float r=length(q);
  float a=atan(q.y,q.x+.00001);
  float edge=max(.002,fwidth(r));
  float core=1.-smoothstep(.88-edge,.88+edge,r);
  float rim=exp(-abs(r-.94)*14.);
  float halo=exp(-abs(r-1.)*1.9);
  float phase=a*7.-time*.38;
  float streak=.5+.5*cos(phase+2.*sin(a*5.)-r*4.);
  vec3 tint=mix(vec3(.27,.48,.75),vec3(.63,.46,.8),.5+.5*sin(a*2.+time*.2));
  vec3 col=mix(vec3(.91,.94,1.),tint,halo*.86);
  col+=rim*(.36+.13*streak);
  // The far side of the disk bends upward around the core.
  float arc=q.y-.13*q.x-.76*exp(-q.x*q.x*.95)*smoothstep(-.3,.7,q.y);
  float disk=exp(-abs(arc)*13.)*exp(-.27*q.x*q.x);
  col=mix(col,vec3(.98,1.,1.),disk);
  col+=.14*exp(-abs(arc)*45.)*(.65+.35*sin(17.*r-time));
  col=mix(col,mix(vec3(.095,.13,.21)+.23*pow(r,4.),vec3(1.),e),core);
  float rays=pow(.5+.5*cos(a*97.+sin(13.*a)*4.),16.)*smoothstep(1.,1.2,r);
  col+=rays*e*(.12+.11*cos(14.*r-time*2.));
  float alpha=1.-smoothstep(1.3,3.35,r);
  float wave=exp(-abs(length(p)-max(0.,t)*3.)*5.)*step(0.,t)*(1.-e);
  col+=wave*.5;
  gl_FragColor=vec4(col,max(alpha,wave));
}`;
export function TheAnomaly({ material }: { material: FlightUniforms }) {
  return (
    <mesh>
      <planeGeometry args={[12, 12]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader={vertex}
        fragmentShader={fragment}
        args={[material]}
      />
    </mesh>
  );
}
