import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BackSide, Color, FrontSide, type Mesh } from "three";
import { impact, settled } from "./journey";

const supernova = `varying vec2 vUv;
    uniform float uTime;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    float snoise(vec3 v){
        const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy) ); vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g; vec3 i1 = min( g.xyz, l.zxy ); vec3 i2 = max( g.xyz, l.zxy );
        vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + C.yyy; vec3 x3 = x0 - D.yyy;
        i = mod289(i);
        vec4 p = permute( permute( permute( i.z + vec4(0.0, i1.z, i2.z, 1.0 )) + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
        float n_ = 0.142857142857; vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
        vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y); vec4 b0 = vec4( x.xy, y.xy ); vec4 b1 = vec4( x.zw, y.zw );
        vec4 s0 = floor(b0)*2.0 + 1.0; vec4 s1 = floor(b1)*2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
        vec3 p0 = vec3(a0.xy,h.x); vec3 p1 = vec3(a0.zw,h.y); vec3 p2 = vec3(a1.xy,h.z); vec3 p3 = vec3(a1.zw,h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
    }

    float fbm(vec3 p) {
      float f = 0.0;
      f += 0.5000 * snoise(p); p = p * 2.02;
      f += 0.2500 * snoise(p); p = p * 2.03;
      f += 0.1250 * snoise(p);
      return f;
    }

    void main() {
      float t = uTime * 0.3;
      #ifdef OBSERVER
      // Seen from outside, a bright shell overtakes the ship, leaving a
      // turbulent blue wake, a rose shock front and a narrow equatorial flare.
      vec2 p=2.*vUv-1.;
      float d=length(p);
      float a=atan(p.y,p.x+.0001);
      float front=.28+.57*(1.-exp(-uTime*.84));
      float field=fbm(vec3(p*4./front,t));
      float wisps=fbm(vec3(p*11.+field,1.5*t));
      float radius=d+.088*field+.035*wisps;
      float shell=exp(-abs(radius-front)*35.);
      float cloud=1.-smoothstep(.35*front,front+.08,radius);
      float rays=pow(.5+.5*sin(a*27.+field*12.),6.);
      float core=exp(-d*d*(9.+uTime*12.));
      float flare=exp(-abs(p.y)*67.-abs(p.x)*2.-uTime*.9);
      vec3 ink=mix(uColor1,uColor2,smoothstep(.14,.83,radius+field*.5));
      ink+=vec3(.35,.26,.49)*(wisps+.6*rays+shell);
      ink+=vec3(1.6*core+1.7*flare);
      float density=cloud*(.79+field*.55)+.86*shell+.3*rays*cloud+core+flare;
      gl_FragColor=vec4(ink,clamp(density,0.,1.)*(1.-smoothstep(2.5,5.,uTime))*(1.-smoothstep(.88,1.,d)));
      #else

      float noise = fbm(vec3(vUv * 3.0, t));
      vec3 nebulaColor = mix(uColor1, uColor2, smoothstep(0.1, 0.7, noise));

      // Create the white-hot core of the explosion
      float d = length(vUv - vec2(0.5));
      vec3 coreColor = vec3(1.0) * (1.0-smoothstep(0.0,0.1,d));

      // Combine the core and the nebula
      float shell = exp(-abs(d-.08-.065*uTime+.026*noise)*75.);
      vec3 finalColor = nebulaColor + coreColor + shell*vec3(.25,.17,.31);

      // Animate the lifecycle: expand, hold, then fade out gracefully
      float alpha = (1.0-smoothstep(0.0,0.5,d)) * smoothstep(0.0, 0.5, uTime) * (1.0 - smoothstep(3.5, 5.0, uTime));

      gl_FragColor = vec4(finalColor, alpha);
      #endif
    }
  `;
export function TheAnomaly({ flight, third }: { flight: { current: number }; third: boolean }) {
  const solid = useRef<Mesh>(null);
  const blast = useRef<Mesh>(null);
  const material = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new Color("#6a82fb") },
        uColor2: { value: new Color("#fc5c7d") },
      },
    }),
    []
  );
  useFrame(({ camera }) => {
    const t = flight.current;
    if (solid.current) {
      solid.current.visible = t < impact;
      solid.current.rotation.set(0.012 * t, 0.03 * t, 0);
    }
    if (blast.current) {
      blast.current.visible = t >= impact && t < settled;
      if (third) blast.current.quaternion.copy(camera.quaternion);
      else blast.current.quaternion.identity();
    }
    material.uniforms.uTime.value = t - impact;
  });
  return (
    <>
      <mesh
        ref={solid}
        scale={5}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="white"
          roughness={0.2}
          metalness={0.5}
        />
      </mesh>
      <mesh
        ref={blast}
        frustumCulled={false}
        renderOrder={5}
      >
        {third ? <planeGeometry args={[32, 32]} /> : <sphereGeometry args={[30, 64, 64]} />}
        <shaderMaterial
          key={third ? "observer" : "pilot"}
          defines={third ? { OBSERVER: 1 } : {}}
          args={[material]}
          transparent
          depthWrite={false}
          side={third ? FrontSide : BackSide}
          vertexShader={`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={supernova}
        />
      </mesh>
    </>
  );
}
