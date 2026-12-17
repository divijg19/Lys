import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { Vector2, Vector3, Vector4 } from "three";
import { usePointerSurface } from "@/hooks/usePointerSurface";
import { createNoiseTexture } from "@/lib/noiseTexture";
import { cssVarToThreeColor } from "@/lib/threeColor";
import { vista } from "../ThemeVista";
import { useAmbientFrames } from "../useAmbientFrames";
import { waveSpeed } from "./ethereal/koi";
import { newSchool, SpiritSchool } from "./ethereal/SpiritSchool";

// Displace in clip-space depth so the same UV is under the pointer at every height.
const vertex = `
  uniform vec2 aspect;
  uniform vec3 cursor;
  uniform vec4 waves[8];
  uniform float time;
  uniform sampler2D field;
  varying vec3 surface;
  varying vec2 st;
  float heightAt(vec2 p){
    vec2 drift=vec2(time*.008,time*.005);
    float h=texture2D(field,p*.14+drift).r-.5;
    h+=.24*(texture2D(field,p*.32-drift).g-.5);
    return h*.14+.045*sin(5.*p.x+3.*p.y+time*.26+sin(p.y*5.-time*.18));
  }
  void main(){
    st=uv;
    vec2 p=(uv-.5)*aspect;
    float h=heightAt(p);
    vec2 slope=(vec2(heightAt(p+vec2(.003,0.)),heightAt(p+vec2(0.,.003)))-h)/.003;
    vec2 d=(uv-cursor.xy)*aspect;
    float r2=dot(d,d);
    float well=-.058*exp(-r2*170.)*cursor.z;
    float ridge=.022*exp(-r2*54.)*cursor.z;
    h+=well+ridge;
    slope-=2.*d*(170.*well+54.*ridge);
    for(int i=0;i<8;i++){
      vec4 wave=waves[i];
      float age=time-wave.z;
      if(age<0. || age>2.5)continue;
      vec2 delta=(uv-wave.xy)*aspect;
      float radius=length(delta);
      float front=radius-age*${waveSpeed};
      float width=110.+90.*exp(-age*2.);
      float strength=.013*exp(-front*front*width-age*1.25)*(1.-smoothstep(2.,2.5,age));
      float phase=front*61.;
      h-=strength*cos(phase);
      slope+=strength*(61.*sin(phase)+2.*width*front*cos(phase))*delta/max(radius,.008);
    }
    surface=vec3(slope,h);
    gl_Position=vec4(position.xy,-h,1.);
  }`;
const fragment = `
  uniform vec3 lavender,mist,rose;
  varying vec3 surface;
  varying vec2 st;
  void main(){
    vec3 n=normalize(vec3(-surface.xy,1.));
    float flow=st.x*.72+st.y*.28+surface.z*2.+.11*sin(5.*st.y+surface.z*9.);
    vec3 silk=mix(lavender,mist,smoothstep(.12,.83,flow));
    silk=mix(silk,rose,.68*smoothstep(.1,.96,st.y-st.x*.43+n.x*.43));
    float light=dot(n,normalize(vec3(-.45,.69,.68)));
    float crest=pow(max(0.,dot(n,normalize(vec3(-.21,.32,1.)))),20.);
    vec3 pearl=vec3(.98,.96,1.);
    vec3 c=mix(silk,pearl,clamp(.08+.49*light+surface.z,.04,.86));
    c+=crest*vec3(.32,.29,.23)+vec3(.07,.04,.11)*n.x;
    c+=vec3(.12,.13,.16)*pow(1.-abs(sin(22.*surface.z+1.7*n.x)),4.);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`;

export function FlowingPlane({ still }: { still: boolean }) {
  const size = useThree((s) => s.size);
  const idle = useRef(75);
  const wake = useAmbientFrames(still, idle);
  const school = useMemo(newSchool, []);
  const next = useRef(0);
  const material = useMemo(
    () => ({
      uniforms: {
        time: { value: 0 },
        aspect: { value: new Vector2() },
        cursor: { value: new Vector3(0.5, 0.5, 0) },
        waves: { value: Array.from({ length: 8 }, () => new Vector4(0, 0, -4, 0)) },
        field: { value: createNoiseTexture(128) },
        lavender: { value: cssVarToThreeColor("--primary") },
        mist: { value: cssVarToThreeColor("--secondary") },
        rose: { value: cssVarToThreeColor("--accent") },
      },
    }),
    []
  );
  const u = material.uniforms;
  useEffect(() => () => u.field.value.dispose(), [u]);
  const ripple = useCallback(
    (x: number, y: number) => {
      u.waves.value[next.current].set(x, y, u.time.value, 1);
      next.current = (next.current + 1) % u.waves.value.length;
    },
    [u]
  );
  const tap = useCallback(
    (x: number, y: number) => {
      if (vista.active) {
        // Later instances draw over earlier ones where paths cross.
        for (let i = school.length - 1; i >= 0; i--) {
          const fish = school[i];
          if (!fish.hits(x, y, size.width, size.height)) continue;
          if (fish.jump(ripple)) wake(3.6);
          return;
        }
      }
      ripple(x, y);
    },
    [school, size, ripple, wake]
  );
  const pointer = usePointerSurface(still, wake, tap);
  const short = Math.min(size.width, size.height);
  const grid = short < 500 ? 64 : 96;
  useFrame((_, delta) => {
    idle.current = vista.active ? 35 : 75;
    u.aspect.value.set(size.width / short, size.height / short);
    const c = u.cursor.value;
    if (still) {
      c.z = 0;
      for (const wave of u.waves.value) wave.z = -4;
      return;
    }
    const dt = Math.min(delta, 0.12);
    u.time.value += dt;
    const p = pointer.current;
    const follow = c.z < 0.01 ? 1 : 1 - Math.exp(-dt * 22);
    c.x += (p.x - c.x) * follow;
    c.y += (p.y - c.y) * follow;
    c.z += (Number(p.active) - c.z) * (1 - Math.exp(-dt * (p.active ? 18 : 9)));
  });
  return (
    <>
      <mesh frustumCulled={false}>
        <planeGeometry
          args={[
            2,
            2,
            Math.min(220, Math.ceil((grid * size.width) / short)),
            Math.min(220, Math.ceil((grid * size.height) / short)),
          ]}
        />
        <shaderMaterial
          args={[material]}
          vertexShader={vertex}
          fragmentShader={fragment}
        />
      </mesh>
      {!still && (
        <SpiritSchool
          school={school}
          pond={u}
          ripple={ripple}
          wake={wake}
        />
      )}
    </>
  );
}
