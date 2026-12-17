"use client";
import "./installThreeConsole";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  type BufferAttribute,
  type Points,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { isBackground } from "@/lib/interactionSurface";
import { isScrollLocked } from "@/lib/scrollLock";
import { disturb, pickStar, projection } from "../effects/dark/stars";
import { SoftPointsMaterial } from "../effects/SoftPointsMaterial";
import { seedStars } from "../effects/Starfield";
import { SceneCanvas } from "../SceneCanvas";
import { vista } from "../ThemeVista";
import { useAmbientFrames } from "../useAmbientFrames";

const particles = 64;
function Sky({ still }: { still: boolean }) {
  const cloud = useRef<Points>(null);
  const attribute = useRef<BufferAttribute>(null);
  const camera = useThree((s) => s.camera);
  const canvas = useThree((s) => s.gl.domElement);
  const wake = useAmbientFrames(still);
  const state = useMemo(() => {
    const seed = seedStars(2400, 1.2);
    return {
      seed,
      positions: seed.slice(),
      viewport: new Vector2(),
      visit: vista.visit,
      changed: false,
      drag: -1,
      moving: new Map<number, Vector3>(),
      bursts: Array.from({ length: 8 }, () => new Vector4(0, 0, 2, 1)),
      next: 0,
      vertices: new Float32Array((particles * 8 + 12) * 3),
      held: new Vector3(),
      local: new Vector3(),
      trail: Array.from({ length: 12 }, () => new Vector4(0, 0, 1, 0)),
    };
  }, []);
  useEffect(() => {
    if (still) return;
    const events = new AbortController();
    const opts = { passive: true, signal: events.signal };
    let press:
      | {
          id: number;
          index: number;
          depth: number;
          x: number;
          y: number;
          time: number;
          dragged: boolean;
        }
      | undefined;
    const cancel = () => {
      press = undefined;
      state.drag = -1;
    };
    const canAct = () =>
      state.visit === vista.visit && !isScrollLocked() && !canvas.style.visibility;
    function select(x: number, y: number, radius: number) {
      const rect = canvas.getBoundingClientRect();
      if (!cloud.current) return;
      const matrix = projection(camera, cloud.current.matrixWorld);
      return pickStar(
        state.positions,
        matrix,
        rect.width,
        rect.height,
        x - rect.left,
        y - rect.top,
        radius
      );
    }
    function burst(index: number) {
      if (index < 0 || !cloud.current) return;
      const matrix = projection(camera, cloud.current.matrixWorld);
      const point = new Vector3().fromArray(state.positions, index).applyMatrix4(matrix);
      const power = Math.min(1.3, 0.72 + 2 * (1 - point.z));
      disturb(
        state.positions,
        state.moving,
        matrix,
        index,
        canvas.width / canvas.height,
        0.32 * power,
        1.1 * power
      );
      state.bursts[state.next].set(point.x, point.y, 0, power);
      state.next = (state.next + 1) % state.bursts.length;
      state.moving.delete(index);
      // Outside the far plane at any rotation. Restore from the seed on the next visit.
      state.positions[index] = 10000;
      state.changed = true;
      if (attribute.current) attribute.current.needsUpdate = true;
      wake(0.85);
    }
    window.addEventListener(
      "vista-action",
      () => {
        if (canAct()) burst(select(innerWidth / 2, innerHeight / 2, Infinity)?.index ?? -1);
      },
      opts
    );
    window.addEventListener(
      "pointerdown",
      (e) => {
        cancel();
        if (!canAct() || e.button !== 0 || !e.isPrimary || !isBackground(e.target)) return;
        const hit = select(e.clientX, e.clientY, e.pointerType === "touch" ? 22 : 10);
        if (hit && hit.index >= 0)
          press = {
            ...hit,
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            time: e.timeStamp,
            dragged: false,
          };
      },
      opts
    );
    window.addEventListener(
      "pointermove",
      (e) => {
        if (!press || press.id !== e.pointerId || !cloud.current) return;
        if (!canAct() || !isBackground(e.target)) return cancel();
        if (!press.dragged) {
          const dx = Math.abs(press.x - e.clientX);
          const dy = Math.abs(press.y - e.clientY);
          if (Math.hypot(dx, dy) < 6) return;
          if (!vista.active) return cancel();
          if (e.pointerType === "touch" && dy > dx) return cancel();
        }
        const { index, depth } = press;
        const rect = canvas.getBoundingClientRect();
        const target = state.local.set(
          ((e.clientX - rect.left) * 2) / rect.width - 1,
          1 - ((e.clientY - rect.top) * 2) / rect.height,
          depth
        );
        state.held.copy(target);
        target.unproject(camera);
        cloud.current.worldToLocal(target);
        const velocity = state.moving.get(index) ?? new Vector3();
        velocity
          .fromArray(state.positions, index)
          .sub(target)
          .multiplyScalar(-1000 / Math.max(16, e.timeStamp - press.time))
          .clampLength(0, 1.4);
        state.moving.set(index, velocity);
        state.drag = index;
        press.dragged = true;
        press.time = e.timeStamp;
        target.toArray(state.positions, index);
        state.changed = true;
        wake(0.5);
      },
      opts
    );
    window.addEventListener(
      "pointerup",
      (e) => {
        if (
          press &&
          e.pointerId === press.id &&
          !press.dragged &&
          canAct() &&
          isBackground(e.target) &&
          Math.hypot(press.x - e.clientX, press.y - e.clientY) < 6
        )
          burst(press.index);
        cancel();
      },
      opts
    );
    for (const event of ["scroll", "pointercancel", "blur", "resize"])
      window.addEventListener(event, cancel, opts);
    window.addEventListener(
      "pointerout",
      (e) => {
        if (!e.relatedTarget) cancel();
      },
      opts
    );
    return () => {
      cancel();
      events.abort();
    };
  }, [still, camera, canvas, state, wake]);
  useFrame(({ size }, delta) => {
    if (!cloud.current || !attribute.current) return;
    const dt = Math.min(delta, 0.12);
    if (state.visit !== vista.visit || still) {
      state.visit = vista.visit;
      if (state.changed) {
        state.positions.set(state.seed);
        state.moving.clear();
        state.changed = false;
        attribute.current.needsUpdate = true;
        for (const b of state.bursts) b.z = 2;
        for (const dot of state.trail) dot.z = 1;
      }
    }
    if (still) return;
    wake(0.05);
    state.viewport.set(canvas.width, canvas.height);
    cloud.current.rotation.x -= dt / 40;
    cloud.current.rotation.y -= dt / 60;
    for (let i = state.trail.length - 1; i >= 0; i--) {
      const dot = state.trail[i];
      if (i) dot.copy(state.trail[i - 1]);
      else if (state.drag >= 0) dot.set(state.held.x, state.held.y, 0, 0);
      dot.z += dt;
    }
    if (state.drag >= 0)
      disturb(
        state.positions,
        state.moving,
        projection(camera, cloud.current.matrixWorld),
        state.drag,
        size.width / size.height,
        0.15,
        dt * 1.8
      );
    if (state.moving.size) attribute.current.needsUpdate = true;
    for (const [index, v] of state.moving) {
      if (index === state.drag) {
        state.local.copy(state.held).unproject(camera);
        cloud.current.worldToLocal(state.local).toArray(state.positions, index);
        continue;
      }
      v.multiplyScalar(Math.exp(-4 * dt));
      let error = 0;
      for (let j = 0; j < 3; j++) {
        const i = index + j;
        state.positions[i] +=
          v.getComponent(j) * dt + (state.seed[i] - state.positions[i]) * (1 - Math.exp(-dt));
        error += Math.abs(state.positions[i] - state.seed[i]);
      }
      if (error < 0.0005 && v.lengthSq() < 0.0001) {
        state.positions.set(state.seed.subarray(index, index + 3), index);
        state.moving.delete(index);
      }
    }

    for (const b of state.bursts) {
      b.z += dt;
    }
  });
  return (
    <>
      <group rotation={[0, 0, Math.PI / 4]}>
        <points
          ref={cloud}
          frustumCulled={false}
        >
          <bufferGeometry>
            <bufferAttribute
              ref={attribute}
              attach="attributes-position"
              args={[state.positions, 3]}
            />
          </bufferGeometry>
          <SoftPointsMaterial
            size={0.005}
            color="#ffffff"
            transparent
            depthWrite={false}
          />
        </points>
      </group>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[state.vertices, 3]}
          />
        </bufferGeometry>
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          uniforms={{
            bursts: { value: state.bursts },
            trail: { value: state.trail },
            viewportSize: { value: state.viewport },
          }}
          vertexShader={`uniform vec4 bursts[8],trail[12];uniform vec2 viewportSize;
          varying float alpha,age;
          void main(){
            int id=gl_VertexID;
            age=-1.;
            if(id>=${particles * 8}){
              vec4 p=trail[id-${particles * 8}];
              gl_Position=vec4(p.xy,0.,1.);alpha=max(0.,1.-p.z*4.);gl_PointSize=4.*alpha+1.;return;
            }
            vec4 b=bursts[id/${particles}];
            float t=min(1.,b.z*.65);
            alpha=1.-t;
            gl_Position=vec4(b.xy,0.,1.);
            if(id%${particles}==0){
              age=t;gl_PointSize=min(240.,viewportSize.y*.35*b.w);
            }else{
              float a=float(id)*2.4;
              float r=(1.-pow(1.-t,4.))*(.04+.26*fract(a*.73))*b.w;
              gl_Position.xy+=vec2(cos(a)*viewportSize.y/viewportSize.x,sin(a))*r;
              gl_PointSize=1.+4.*alpha*fract(a*.33);
              alpha*=.52;
            }
          }`}
          fragmentShader={`varying float alpha,age;
          void main(){
            vec2 p=2.*gl_PointCoord-1.;
            float d=length(p);
            vec3 c=vec3(.82,.9,1.)*(1.-smoothstep(.1,1.,d));
            if(age>=0.){
              float a=atan(p.y,p.x+.001);
              float shell=1.-pow(1.-age,4.);
              float plasma=d+.028*sin(a*7.+age*9.)+.018*sin(a*13.-d*23.);
              c=vec3(.38,.58,1.)*exp(-abs(d-shell)*65.);
              c+=vec3(1.,.43,.21)*exp(-abs(plasma-.65*shell)*12.);
              c+=vec3(.58,.72,1.)*exp(-d*5.)*3.;
              c+=vec3(4.)*exp(-d*15.-age*5.)+vec3(1.7)*exp(-abs(p.y)*90.-age*14.);
              c*=1.-smoothstep(.78,1.,d);
            }
            gl_FragColor=vec4(c,alpha);
          }`}
        />
      </points>
    </>
  );
}
export default function DarkScene() {
  const still = usePrefersReducedMotion();
  return (
    <SceneCanvas
      frameloop="demand"
      camera={{ position: [0, 0, 1] }}
      style={{ background: "#030304" }}
    >
      <Sky still={still} />
    </SceneCanvas>
  );
}
