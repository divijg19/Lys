"use client";

import "../../scenes/installThreeConsole";
import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Color,
  type InstancedMesh,
  Matrix4,
  Texture,
  Vector2,
  Vector4,
} from "three";
import { isScrollLocked } from "@/lib/scrollLock";
import { createPRNG, seedHash } from "@/lib/utils";
import { adaptiveQuality, initialQuality, quality } from "../../quality";
import { SceneCanvas } from "../../SceneCanvas";
import { buildCity, displays, lamps, lampX } from "./city";
import { advance, journey, pose, reveal } from "./journey";
import { walkFragment, walkVertex } from "./pedestrians";
import * as shader from "./shaders";

type View = { path: string; frozen: boolean };

function lighting() {
  return {
    ads: { value: new Texture() },
    // Fiber copies uniform wrappers; mutate the shared vector, not the wrappers.
    signals: { value: new Vector4(0, 0, 1, 1) },
    // Quality tier and the station of the project-linked sign.
    district: { value: new Vector2(initialQuality, 0) },
    accent: { value: new Color() },
    sources: { value: Array.from({ length: 4 }, () => new Vector4()) },
  };
}
type Lights = ReturnType<typeof lighting>;

function buildHalos() {
  const data = lamps.flatMap(({ at, side, bottom, hue }) => [
    side * lampX,
    bottom + (bottom > 4 ? 3 : 1.8),
    -at + 0.16,
    4,
    bottom > 4 ? 11 : 7,
    1,
    hue,
    at,
    0,
  ]);
  for (const at of [50, 58, 66, 88]) {
    data.push(at % 4 ? 3.7 : -3.7, 1.4, -at, 3.6, 4, 1, 0, at, 1);
  }
  for (const [x, y, z, w, h, id] of displays)
    data.push(x, y + h / 2, -z + 0.14, w * 1.8, h * 2.6, 1, id === 3 ? 2 : id % 2, z, 2);
  // Soft additive light at the observation deck and on the waterfront.
  data.push(-9, 21, -199, 38, 9, 1, 2, 199, 2);
  for (const x of [-14.8, -3.2]) {
    data.push(x, x < -9 ? 43 : 38, -201, 13, 8, 1, 2, 201, 2);
  }
  data.push(-28, -5, -140, 60, 18, 1, 0, 140, 2);
  data.push(32, -2, -142, 54, 23, 1, 1, 142, 2);
  data.push(0, -8, -150, 45, 5, 1, 2, 150, 2);
  return new Float32Array(data);
}

// All repeated volumes share a box and all halos share a plane. Only the
// instance transforms and three material parameters differ between objects.
function Batch({
  layer = "street",
  uniforms,
}: {
  layer?: "street" | "skyline" | "halo";
  uniforms: Lights;
}) {
  const halo = layer === "halo";
  const skyline = layer === "skyline";
  const mesh = useRef<InstancedMesh>(null);
  const data = useMemo(() => (halo ? buildHalos() : buildCity(skyline)), [halo, skyline]);
  const count = data.length / 9;
  const styles = useMemo(() => {
    const result = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) result.set(data.subarray(i * 9 + 6, i * 9 + 9), i * 3);
    return result;
  }, [count, data]);
  useLayoutEffect(() => {
    const batch = mesh.current;
    if (!batch) return;
    const matrix = new Matrix4();
    for (let i = 0; i < data.length; i += 9) {
      matrix
        .makeScale(data[i + 3], data[i + 4], data[i + 5])
        .setPosition(data[i], data[i + 1], data[i + 2]);
      batch.setMatrixAt(i / 9, matrix);
    }
    batch.instanceMatrix.needsUpdate = true;
  }, [data]);
  const Geometry = halo ? "planeGeometry" : "boxGeometry";
  return (
    <instancedMesh
      ref={mesh}
      renderOrder={skyline ? 1 : 0}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <Geometry>
        <instancedBufferAttribute
          attach="attributes-style"
          args={[styles, 3]}
        />
      </Geometry>
      {halo ? (
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          uniforms={uniforms}
          vertexShader={shader.glowVertex}
          fragmentShader={shader.glowFragment}
        />
      ) : (
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={shader.facadeVertex}
          fragmentShader={skyline ? shader.skylineFragment : shader.facadeFragment}
        />
      )}
    </instancedMesh>
  );
}

type RainRef = RefObject<InstancedMesh | null>;
function Rain({ uniforms, rain }: { uniforms: Lights; rain: RainRef }) {
  const drops = useMemo(() => Float32Array.from({ length: 3000 }, createPRNG(219)), []);
  return (
    <instancedMesh
      ref={rain}
      args={[undefined, undefined, 1000]}
      frustumCulled={false}
    >
      <planeGeometry>
        <instancedBufferAttribute
          attach="attributes-drop"
          args={[drops, 3]}
        />
      </planeGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        uniforms={uniforms}
        vertexShader={shader.rainVertex}
        fragmentShader={shader.rainFragment}
      />
    </instancedMesh>
  );
}

function Rig({ path, frozen, uniforms, rain }: { uniforms: Lights; rain: RainRef } & View) {
  const signals = uniforms.signals.value;
  const invalidate = useThree((s) => s.invalidate);
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    const atlas = uniforms.ads.value;
    const image = new Image();
    image.onload = () => {
      atlas.image = image;
      atlas.needsUpdate = true;
      invalidate();
    };
    image.src = "/assets/images/night-signs.png";
    return () => {
      image.onload = null;
      atlas.dispose();
    };
  }, [uniforms, invalidate]);
  const accent = useMemo(() => new Color(), []);
  const motion = useRef({ t: 0, target: 0, look: 0, x: 0, tilt: 0, y: 0, project: 0 });
  const backdrop = useRef<HTMLElement | null>(null);
  const idle = useRef<number | undefined>(undefined);
  const sample = useMemo(adaptiveQuality, []);
  const budget = useRef({ active: false, level: initialQuality, idle: 75, width: 0, height: 0 });
  useLayoutEffect(() => {
    const layer = canvas.closest<HTMLElement>("[data-night-city]");
    backdrop.current = layer;
    return () => {
      layer?.style.removeProperty("--city-scrim");
    };
  }, [canvas]);
  useLayoutEffect(() => {
    const m = motion.current;
    budget.current.width = 0;
    const main = document.querySelector("main");
    let map: (y: number) => number;
    function scroll() {
      m.target = map(window.scrollY);
      invalidate();
    }
    function measure() {
      map = journey(
        path,
        Array.from(
          document.querySelectorAll("main > section"),
          (el) => el.getBoundingClientRect().top + window.scrollY
        ),
        document.documentElement.scrollHeight,
        window.innerHeight
      );
      scroll();
    }
    measure();
    m.t = m.target = frozen ? (path.startsWith("/projects") ? 0.7 : 1) : m.target;
    m.x = m.look = m.y = m.tilt = m.project = signals.y = 0;
    signals.w = signals.z = 1;
    if (frozen) return;
    const observer = new ResizeObserver(measure);
    if (main) observer.observe(main);
    for (const section of document.querySelectorAll("main > section")) observer.observe(section);
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    window.addEventListener("scroll", scroll, options);
    window.addEventListener("resize", measure, options);
    const resume = () => {
      m.look = m.tilt = 0;
      budget.current.active = false;
      if (!document.hidden) invalidate();
    };
    document.addEventListener("visibilitychange", resume, options);
    const lock = new MutationObserver(resume);
    lock.observe(document.body, { attributeFilter: ["style"] });
    const fine = window.matchMedia("(pointer:fine)");
    window.addEventListener(
      "pointermove",
      (e) => {
        if (!fine.matches || e.pointerType !== "mouse") return;
        const blocked = e.target instanceof Element && e.target.closest("form,nav,[role=dialog]");
        m.look = blocked ? 0 : (e.clientX / window.innerWidth - 0.5) * 0.045;
        m.tilt = blocked ? 0 : (0.5 - e.clientY / window.innerHeight) * 0.033;
        invalidate();
      },
      options
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => {
        m.look = m.tilt = m.project = 0;
        invalidate();
      },
      options
    );
    let skill: Element | null = null;
    function highlight(event: Event) {
      const target = event.target instanceof Element ? event.target : null;
      const next = target?.closest("[data-skill-card]") ?? null;
      if (next && next !== skill) signals.z = 0;
      skill = next;
      const link = target
        ?.closest("article")
        ?.querySelector<HTMLAnchorElement>('a[href^="/projects/"]');
      m.project = link ? 1 : 0;
      if (link) {
        accent.setHSL(0.48 + (seedHash(link.pathname) % 430) / 1000, 0.93, 0.68);
        const station = -pose(m.target).z + 6;
        uniforms.district.value.y =
          lamps.find((l) => l.at > station)?.at ?? lamps[lamps.length - 1].at;
      }
      invalidate();
    }
    window.addEventListener("focusin", highlight, options);
    window.addEventListener("pointerover", highlight, options);
    window.addEventListener(
      "lys:message-sent",
      () => {
        signals.w = 0;
        invalidate();
      },
      options
    );
    return () => {
      events.abort();
      observer.disconnect();
      lock.disconnect();
    };
  }, [path, frozen, invalidate, signals, accent, uniforms]);

  useEffect(
    () => () => {
      window.clearTimeout(idle.current);
    },
    []
  );
  useFrame(({ camera, size, setDpr, viewport }, dt) => {
    window.clearTimeout(idle.current);
    const b = budget.current;
    const level = frozen
      ? initialQuality
      : b.active
        ? sample(dt)
        : idle.current !== undefined
          ? sample(dt - b.idle / 1000, false)
          : b.level;
    idle.current = undefined;
    if (b.level !== level || b.width !== size.width || b.height !== size.height) {
      const q = quality(level, size.width, size.height, window.devicePixelRatio);
      uniforms.district.value.x = level;
      if (viewport.dpr !== q.dpr) setDpr(q.dpr);
      if (rain.current) rain.current.count = q.drops;
      Object.assign(b, { level, idle: q.idle, width: size.width, height: size.height });
    }
    b.active = false;
    const m = motion.current;
    const delta = Math.min(0.12, dt);
    m.t = advance(m.t, m.target, delta);
    m.x = advance(m.x, m.look, delta);
    const vista = path === "/" && !frozen ? reveal(m.t) : 0;
    m.y = advance(m.y, m.tilt * vista, delta);
    const opacity = String(1 - vista ** 3);
    const layer = backdrop.current;
    if (layer && layer.style.getPropertyValue("--city-scrim") !== opacity)
      layer.style.setProperty("--city-scrim", opacity);
    const p = pose(m.t);
    camera.position.set(p.x, p.y, p.z);
    camera.rotation.set(p.pitch + m.y, -m.x * (1 + vista), 0, "YXZ");
    const start = Math.min(
      lamps.length - 4,
      lamps.findIndex((l) => l.at >= -p.z)
    );
    uniforms.sources.value.forEach((v, i) => {
      const l = lamps[(start < 0 ? lamps.length - 4 : start) + i];
      v.set(l.side * lampX, -l.at, l.bottom + (l.bottom > 4 ? 3 : 1.8), l.hue);
    });
    if (frozen || document.hidden || isScrollLocked() || canvas.style.visibility === "hidden")
      return;
    signals.x += delta;
    signals.z = Math.min(1, signals.z + delta);
    signals.w = Math.min(1, signals.w + delta * 0.65);
    signals.y += (m.project - signals.y) * (1 - Math.exp(-delta * 6));
    uniforms.accent.value.lerp(accent, 1 - Math.exp(-delta * 8));
    if (
      m.t !== m.target ||
      m.x !== m.look ||
      m.y !== m.tilt * vista ||
      Math.abs(m.project - signals.y) > 0.01 ||
      signals.w < 1 ||
      signals.z < 1
    ) {
      b.active = true;
      invalidate();
    } else if (b.idle) idle.current = window.setTimeout(invalidate, b.idle);
  });
  return null;
}

export default function World(view: View) {
  const uniforms = useMemo(lighting, []);

  const rain = useRef<InstancedMesh>(null);
  return (
    <SceneCanvas
      frameloop="demand"
      dpr={[1, 1.25]}
      gl={{ antialias: false, alpha: false }}
      camera={{ fov: 62, near: 0.12, far: 400 }}
    >
      <Rig
        {...view}
        uniforms={uniforms}
        rain={rain}
      />
      <mesh
        frustumCulled={false}
        renderOrder={3}
      >
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={shader.skyVertex}
          fragmentShader={shader.skyFragment}
        />
      </mesh>
      <Batch uniforms={uniforms} />
      <Batch
        layer="skyline"
        uniforms={uniforms}
      />
      <mesh
        renderOrder={2}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -26, -182]}
      >
        <planeGeometry args={[240, 144]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={shader.streetVertex}
          fragmentShader={shader.waterFragment}
        />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -55.5]}
      >
        <planeGeometry args={[16, 111]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={shader.streetVertex}
          fragmentShader={shader.streetFragment}
        />
      </mesh>
      <Batch
        layer="halo"
        uniforms={uniforms}
      />
      {!view.frozen && (
        <instancedMesh
          frustumCulled={false}
          args={[undefined, undefined, 48]}
        >
          <planeGeometry />
          <shaderMaterial
            transparent
            depthWrite={false}
            uniforms={uniforms}
            vertexShader={walkVertex}
            fragmentShader={walkFragment}
          />
        </instancedMesh>
      )}
      {!view.frozen && (
        <Rain
          uniforms={uniforms}
          rain={rain}
        />
      )}
    </SceneCanvas>
  );
}
