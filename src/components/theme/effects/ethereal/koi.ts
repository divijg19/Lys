import { MathUtils, Vector2, type Vector3, Vector4 } from "three";

export const waveSpeed = 0.39;
export interface Pond {
  time: { value: number };
  cursor: { value: Vector3 };
  waves: { value: Vector4[] };
}

type Phase = "swim" | "leap" | "ascend" | "orb" | "gone";
type Ripple = (x: number, y: number) => void;
export class Koi {
  // UV centre, heading, length in CSS px. These same coordinates drive picking.
  pose = new Vector4(0, 0, 0, 0);
  // opacity, tail phase, elevation, dissolution
  light = new Vector4(0, 0, 0, 0);
  phase: Phase = "swim";
  touched = false;
  private age = 0;
  private path = 0;
  private fromX = 0;
  private fromY = 0;
  private water = new Vector2();
  private velocity = new Vector2();
  private desired = new Vector2();
  constructor(readonly id: number) {}
  reset() {
    this.pose.set(0, 0, 0, 0);
    this.light.set(0, 0, 0, 0);
    this.phase = "swim";
    this.touched = false;
    this.age = 0;
    this.path = 0;
    this.velocity.set(0, 0);
  }
  jump(ripple: Ripple) {
    if (this.phase !== "swim" || this.light.x < 0.25) return false;
    this.phase = this.touched ? "ascend" : "leap";
    this.touched = true;
    this.age = 0;
    ripple(this.pose.x, this.pose.y);
    return true;
  }
  hits(x: number, y: number, width: number, height: number) {
    if (this.light.x < 0.25 || this.phase === "orb" || this.phase === "gone") return false;
    const dx = (x - this.pose.x) * width,
      dy = (y - this.pose.y) * height;
    const c = Math.cos(this.pose.z),
      s = Math.sin(this.pose.z);
    const along = dx * c + dy * s;
    const across = dy * c - dx * s;
    return (
      Math.hypot(Math.max(0, Math.abs(along) - 0.32 * this.pose.w), across) <
      Math.max(22, this.pose.w * 0.28)
    );
  }
  private avoid(
    x: number,
    y: number,
    width: number,
    height: number,
    range: number,
    speed: number,
    front = 0
  ) {
    const dx = (this.water.x - x) * width,
      dy = (this.water.y - y) * height;
    const d = Math.hypot(dx, dy);
    const gap = Math.abs(d - front);
    if (!d || gap >= range) return;
    const force = (speed * (1 - MathUtils.smoothstep(gap, 0, range))) / d;
    this.desired.x += dx * force;
    this.desired.y += dy * force;
  }
  step(
    dt: number,
    elapsed: number,
    width: number,
    height: number,
    ripple: Ripple,
    pond?: Pond,
    school?: Koi[]
  ) {
    this.age += dt;
    if (this.phase === "gone") return;
    const p = this.pose,
      l = this.light;
    if (this.phase === "orb") {
      const t = Math.min(1, this.age / 4.5);
      p.x =
        MathUtils.lerp(this.fromX, this.fromX < 0.5 ? -0.22 : 1.22, t * t) +
        0.018 * Math.sin(t * 11);
      p.y = this.fromY + 0.16 * t + 0.024 * Math.sin(t * 8);
      l.x = 1 - MathUtils.smoothstep(t, 0.8, 1);
      if (t === 1) this.phase = "gone";
      return;
    }
    const final = this.phase === "ascend";
    const jumping = final || this.phase === "leap";
    this.path += dt * (jumping ? 2.3 : 1);
    const a = this.path * (0.19 + 0.016 * this.id) + this.id * 1.62 + 0.47;
    const b = 1.42 * a + this.id * 2.2;
    const length = MathUtils.clamp(Math.min(width, height) * 0.12, 46, 68);
    const lift = jumping ? Math.sin(Math.min(1, this.age / 1.04) * Math.PI) : 0;
    const x = 0.5 + 0.34 * Math.cos(a),
      y = 0.47 + 0.25 * Math.sin(b);
    if (!p.w) this.water.set(x, y);
    const v = this.velocity;
    this.desired
      .set((x - this.water.x) * width, (y - this.water.y) * height)
      .clampLength(0, jumping ? 130 : 48);
    if (pond && !jumping) {
      const cursor = pond.cursor.value;
      this.avoid(cursor.x, cursor.y, width, height, 150, 185 * cursor.z);
      for (const wave of pond.waves.value) {
        const age = pond.time.value - wave.z;
        if (age < 0 || age > 2.5) continue;
        this.avoid(
          wave.x,
          wave.y,
          width,
          height,
          70,
          230 * Math.exp(-age),
          age * waveSpeed * Math.min(width, height)
        );
      }
      for (const other of school ?? []) {
        if (other !== this && other.phase === "swim" && other.light.x > 0.2)
          this.avoid(other.pose.x, other.pose.y, width, height, length * 1.35, 80);
      }
    }
    const margin = length * 0.8;
    if (this.water.x * width < margin || (1 - this.water.x) * width < margin)
      this.desired.x = this.water.x < 0.5 ? 65 : -65;
    if (this.water.y * height < margin || (1 - this.water.y) * height < margin)
      this.desired.y = this.water.y < 0.5 ? 65 : -65;
    // Limited acceleration lets a quick pointer catch a fish before it can turn.
    v.lerp(this.desired.clampLength(0, jumping ? 130 : 105), 1 - Math.exp(-dt * 5));
    this.water.x += (v.x * dt) / width;
    this.water.y += (v.y * dt) / height;
    p.x = this.water.x;
    p.y =
      this.water.y + lift * Math.min((length * (final ? 1.5 : 0.98)) / height, 0.94 - this.water.y);
    const turn = Math.atan2(v.y, v.x) - p.z;
    p.z += MathUtils.clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -5 * dt, 5 * dt);
    p.w = length * (1 + lift * 0.22);
    l.set(
      MathUtils.smoothstep(elapsed, this.id * 0.38, this.id * 0.38 + 1.2),
      this.path * 4 + this.id,
      lift,
      final ? MathUtils.smoothstep(this.age, 0.32, 0.68) : 0
    );
    if (final && this.age >= 0.68) {
      this.phase = "orb";
      this.fromX = p.x;
      this.fromY = p.y;
      this.age = 0;
    } else if (this.phase === "leap" && this.age >= 1.04) {
      this.phase = "swim";
      ripple(p.x, p.y);
    }
  }
}
