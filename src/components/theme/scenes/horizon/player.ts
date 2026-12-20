import { type DayPhase, deriveDayPhase } from "@/lib/day";
import { compose, nextPhase, scenes, travelSeconds, type View } from "./journey";
import type { Artwork } from "./paint";
import type { Brush } from "./sprites";

export interface Status {
  phase: DayPhase;
  live: boolean;
  busy: boolean;
  returning: boolean;
  error?: boolean;
}
type Trip = { from: View; to: View; start: number };
function clock(fixed?: number): View {
  const now = new Date();
  const minutes =
    fixed ??
    now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60 + now.getMilliseconds() / 60000;
  return { phase: deriveDayPhase(minutes / 60), minutes };
}

export function player(c: Brush, notify: (status: Status) => void) {
  const canvas = c.canvas;
  let fixed: number | undefined;
  let reduced = true;
  let cropTop = 0;
  let deadline = 0;
  function resize() {
    const ratio = window.innerWidth / window.innerHeight;
    const h = ratio < 0.8 ? 648 : 360;
    const w = h === 648 ? 320 : Math.min(640, 2 * Math.ceil(180 * ratio));
    cropTop = h === 360 ? Math.max(0, Math.ceil((h - w / ratio) / 2)) : 0;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    draw();
  }
  const assets = new Map<DayPhase, Artwork>();
  let active: View | undefined;
  let trip: Trip | undefined;
  let override: View | undefined;
  let manual = false;
  let timer: number;
  let lastTime = 0;
  let reported: Status | undefined;
  let stopped = false;
  const report = (phase: DayPhase, livePhase: DayPhase, busy: boolean, error = false) => {
    const returning = !!override && nextPhase(phase) === livePhase;
    if (
      reported?.phase === phase &&
      reported.busy === busy &&
      reported.live === !override &&
      reported.returning === returning &&
      reported.error === error
    )
      return;
    reported = { phase, live: !override, busy, returning, error };
    notify(reported);
  };
  function release(phase: DayPhase) {
    const art = assets.get(phase);
    if (!art) return;
    for (const image of [art.sky, art.land]) image.onload = image.onerror = null;
    assets.delete(phase);
  }
  function get(phase: DayPhase) {
    const cached = assets.get(phase);
    if (cached) return cached;
    const load = (suffix: string) => {
      const image = new Image();
      image.onload = image.onerror = () => {
        // Settle the pair once: a late sibling must not clear a retry state.
        const pair = assets.get(phase);
        if (pair?.sky.complete && pair.land.complete) {
          pair.sky.onload = pair.sky.onerror = pair.land.onload = pair.land.onerror = null;
          draw();
        }
      };
      image.src = `/themes/horizon/${phase}${suffix}.webp`;
      return image;
    };
    const art = { sky: load("-sky"), land: load("") };
    assets.set(phase, art);
    return art;
  }
  function draw() {
    clearTimeout(timer);
    if (stopped || document.hidden) return;
    const now = performance.now();
    const live = clock(fixed);
    const target = override ?? live;
    const art = get(target.phase);
    const failed =
      (art.land.complete && !art.land.naturalWidth) || (art.sky.complete && !art.sky.naturalWidth);
    const ready = art.land.complete && art.sky.complete && !failed;
    const animate = !reduced && lastTime !== 0 && now - lastTime < 2000;
    if (failed) {
      if (manual) {
        override = active && active.phase !== live.phase ? active : undefined;
        release(target.phase);
      }
      manual = false;
      trip = undefined;
      report(active?.phase ?? live.phase, live.phase, false, true);
      timer = window.setTimeout(() => {
        release(target.phase);
        draw();
      }, 30000);
      return;
    }
    if (trip && trip.to.phase !== target.phase) trip = undefined;
    if (ready && !trip) {
      if (
        active &&
        active.phase !== target.phase &&
        animate &&
        nextPhase(active.phase) === target.phase &&
        (manual || target.minutes % 240 < 0.5)
      ) {
        trip = { from: active, to: target, start: now };
      } else active = target;
      manual = false;
    }
    lastTime = now;
    const progress = trip ? (now - trip.start) / (1000 * travelSeconds[trip.from.phase]) : 1;
    if (trip && progress >= 1) {
      active = target;
      trip = undefined;
    }
    const view = trip ? (progress < 0.5 ? trip.from : trip.to) : active;
    if (view) {
      if (canvas.dataset.dayPhase !== view.phase) canvas.dataset.dayPhase = view.phase;
      compose(c, get, trip?.from ?? view, reduced ? 0 : now / 1000, trip?.to, progress, cropTop);
    }
    const warm =
      !trip && !override && fixed === undefined && !reduced && target.minutes % 240 >= 238
        ? nextPhase(target.phase)
        : null;
    if (warm) get(warm);
    for (const key of assets.keys())
      if (key !== target.phase && key !== active?.phase && key !== warm) release(key);
    report(target.phase, live.phase, !!trip || !ready);
    // The image callbacks resume drawing once the first pair settles.
    if (!view) return;
    if (!reduced || fixed === undefined) {
      const rail = view.phase === "afternoon" || view.phase === "late-night";
      // Keep small timer overruns from accumulating; skip missed frames
      // after a long task or a suspended tab.
      const interval = 1000 / (rail || trip ? 32 : 24);
      deadline = (!animate || Math.abs(now - deadline) > interval / 2 ? now : deadline) + interval;
      const delay = reduced ? 60000 - (live.minutes % 1) * 60000 : deadline - performance.now();
      timer = window.setTimeout(draw, Math.max(4, delay));
    }
  }
  function resume() {
    lastTime = 0;
    trip = undefined;
    manual = false;
    draw();
  }
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("resize", resize);
  return {
    configure(minutes: number | undefined, value: boolean) {
      if (fixed !== minutes) override = undefined;
      fixed = minutes;
      reduced = value;
      lastTime = 0;
      trip = undefined;
      manual = false;
      resize();
    },
    advance() {
      if (reported?.error && (!active || (!override && active.phase !== clock(fixed).phase))) {
        release(clock(fixed).phase);
        draw();
        return;
      }
      if (!active || trip || reported?.busy) return;
      const phase = nextPhase(active.phase);
      if (reported?.error) release(phase);
      override =
        phase === clock(fixed).phase ? undefined : { phase, minutes: scenes[phase].minutes };
      manual = true;
      draw();
    },
    dispose() {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("resize", resize);
      for (const phase of assets.keys()) release(phase);
    },
  };
}
