import { type Brush, glow, line, person, stride } from "./sprites";

const { round, sin, cos, PI } = Math;
export function ease(n: number) {
  const u = Math.min(1, Math.max(0, n));
  return u * u * (3 - 2 * u);
}

// The offline elevation rises one pixel every eight pixels toward the
// left. A coach is an integral number of steps, including its coupling.
export const railY = (x: number) => 224 + round(x / 8);
export const coachLength = 264;
export function trainPose(seconds: number) {
  const t = (seconds + 28) % 94;
  // Integrate a smoothstep velocity ramp into constant-speed cruising.
  function travel(time: number) {
    const u = Math.min(1, time / 9);
    return 9 * u ** 3 * (1 - u / 2) + Math.max(0, time - 9);
  }
  const x = 340 + round(t < 26 ? -52 * travel(26 - t) : 58 * travel(Math.max(0, t - 53)));
  return { x, door: ease((t - 29) / 2) * ease((53 - t) / 2), t };
}

// Seconds measured outward from the carriage interior. Reverse the route
// for boarding, keeping the same tread contacts in both directions.
export function passengerPose(seconds: number, inward: boolean, portrait = false) {
  const row = inward ? 1 : 0;
  const entry = Math.min(1, seconds / 1.5);
  if (seconds < 1.9) {
    const x = -40 * (1 - ease(entry));
    const walked = inward ? -x : 40 + x;
    return {
      row,
      x,
      y: -19,
      scale: 1,
      frame: entry === 1 ? 12 : stride(portrait ? walked / 0.55 : walked),
    };
  }
  if (seconds < 4.3) {
    const step = (seconds - 1.9) / 0.7;
    const frame = Math.min(portrait ? 12 : 13, round(step * 4));
    return {
      row: row + 3,
      x: Math.min(9, step * 3),
      y: -19 + Math.min(30, step * 10),
      scale: 1,
      frame,
    };
  }
  const t = seconds - 4.3;
  if (portrait) {
    // Follow the open platform to the right, clear of the luggage and hedge.
    // Integrate the projected scale so each planted shoe travels a constant
    // distance in sprite space. The platform poses use 0.55 horizontal reach.
    const walked = 34 * (t - 0.32 * (1 - Math.exp(-t / 0.32)));
    const scale = Math.exp(walked / 600);
    const across = 600 * (scale - 1);
    const beat = stride(walked / 0.55);
    return {
      row,
      x: 9 + across,
      // Cross the safety strip, then walk parallel to the 1:8 platform edge.
      y: 11 + across / 8 + 34 * (1 - Math.exp(-across / 22)),
      scale,
      frame: walked < 1 ? 12 : inward ? (12 - beat) % 12 : beat,
    };
  }
  const distance = (23 * t * t) / (t + 0.4) + 3.5 * t * t;
  const scale = 1 + distance / 300;
  const walked = 300 * Math.hypot(1, 0.6) * Math.log(scale);
  return {
    row,
    x: 9 + distance * 0.6,
    y: 11 + distance,
    scale,
    frame: walked < 2 ? 12 : stride(walked),
  };
}

function train(
  c: Brush,
  art: HTMLImageElement,
  x: number,
  door: number,
  night: boolean,
  t: number
) {
  const inset = round(door * 16);
  for (let i = 2; i >= 0; i--) {
    const left = x - i * coachLength - 256;
    if (left > 648 || left + 320 < 0) continue;
    const base = railY(left);
    c.save();
    c.translate(left, base);
    if (i < 2) {
      c.drawImage(art, 436, 780, 105, 123, -8, -133, 105, 123);
    }
    const width = i === 0 ? 320 : 256;
    const rear = i === 2 ? 36 : 0;
    if (rear) c.drawImage(art, 545, 720, rear + 5, 184, -5, -148, rear + 5, 184);
    c.drawImage(art, rear, 720, width - rear, 184, rear, -148, width - rear, 184);
    if (i) c.drawImage(art, 436, 724, 64, 47, 256, -118, 64, 47);
    for (const start of [36, 186]) {
      if (!inset) {
        c.drawImage(
          art,
          start === 36 ? 368 : 402,
          724,
          32,
          71,
          start,
          -90 + round(start / 8),
          32,
          71
        );
        continue;
      }
      for (let j = 0; j < 16 - inset; j++) {
        for (const side of [j, 31 - j]) {
          const u = start + side;
          c.drawImage(
            art,
            360 + side + (side < 16 ? inset : -inset),
            455,
            1,
            66,
            u,
            -90 + round(u / 8),
            1,
            66
          );
        }
      }
    }
    c.restore();
  }
  if (x < -84 || x > 640) return;
  for (const dx of [17, 46]) {
    const u = x + dx;
    glow(c, u, railY(x) - 39 - round((dx * 10) / 64), 16, "#ffdf9e", night ? 0.9 : 0.35);
    if (night) {
      c.fillStyle = "#ffb55785";
      for (let j = 0; j < 37; j++)
        c.fillRect(
          round(u - 10 + 7 * sin(j + t)),
          railY(u) + 27 + 2 * j,
          round(13 + 9 * sin(j + t * 3)),
          1
        );
    }
  }
}

export function railway(
  c: Brush,
  art: HTMLImageElement,
  t: number,
  night: boolean,
  minutes: number
) {
  const pose = trainPose(t);
  for (const [angle, len] of [
    [(minutes * PI) / 360, 13],
    [(minutes * PI) / 30, 18],
  ]) {
    line(c, "#23162b", 280, 65, 280 + sin(angle) * len, 65 - cos(angle) * len, 2);
  }
  c.fillStyle = "#b53536";
  c.fillRect(278, 63, 5, 5);
  if (night) {
    glow(c, 280, 65, 50, "#ffbc6b", 0.3);
    glow(c, 557, 124, 13, "#ffce71", 0.6 * Math.max(0, sin((t * PI) / 13)) ** 32);
  } else {
    for (let i = 0; i < 82; i++) {
      c.fillStyle = "#e2ffff99";
      c.fillRect(
        254 + round((t * 5 + i * 43) % 386),
        166 + ((i * 13) % 38),
        5 + round(4 * sin(i + t)),
        1
      );
    }
  }
  line(c, "#201e35", 0, 74, 640, 154, 2);
  train(c, art, pose.x, pose.door, night, t);
  if (pose.door > 0) {
    for (const dx of [54, 204]) {
      const x = pose.x - dx;
      for (let i = 0; i < 3; i++) {
        const y = railY(x) - 21 + round((i + 1) * 10 * pose.door);
        line(c, "#231c35", x - 16, y - 2, x + 16, y + 2, 6);
        line(c, "#f4bb66", x - 16, y - 4, x + 16, y, 2);
      }
    }
  }
  // Cross the sill in opposite directions, with space between the passengers.
  for (const inward of [false, true]) {
    const seconds = inward ? 51 - pose.t : pose.t - 31;
    if (seconds < 0 || seconds >= 10) continue;
    const portrait = c.canvas.height > 360;
    const passenger = passengerPose(seconds, inward, portrait);
    const sill = pose.x - 54;
    c.save();
    if (seconds < 1.9) {
      c.beginPath();
      c.rect(sill - 15, railY(sill) - 86, 31, 67);
      c.clip();
    }
    person(
      c,
      art,
      passenger.row,
      passenger.frame,
      sill + passenger.x,
      railY(sill) + passenger.y,
      passenger.scale,
      false,
      portrait ? -5 : 0
    );
    c.restore();
  }
  c.save();
  const inset = round(Math.max(0, 640 - c.canvas.width) * 0.3);
  c.translate(inset, 0);
  c.drawImage(art, 430, 360, 210, 360, 0, 0, 210, 360);
  person(c, art, 2, t % 14 < 3 ? (t % 14) * 2.5 : 0, 116, 313, 1.12);
  c.drawImage(art, 0, 360, 72, 62, 89, 259, 72, 62);
  if (night) {
    glow(c, 30, 227, 69, "#ffa447", 0.35);
    glow(c, 115, 85, 46, "#ffbc52", 0.24);
    for (let i = 0; i < 8; i++) {
      const x = 22 + 19 * i;
      const y = 110 - round(x * 0.57);
      const age = (t * 0.41 + i * 0.723) % 1;
      c.fillStyle = "#acdafaad";
      if (age < 0.64) c.fillRect(x, y, 2, round(1 + 5 * age));
      else c.fillRect(x, y + round(920 * (age - 0.64) ** 2), 1, 6);
    }
  }
  c.restore();
  if (night) {
    for (let j = 0; j < 162; j++) {
      const age = (t * 0.84 + j * 0.618) % 1;
      const x = round((j * 89 + 640 - age * 29) % 640);
      const ground = round(206 + x * 0.27 + (j % 9) * 8);
      const roof = Math.max(0, 111 - x * 0.43);
      const y = round(roof + age * (ground - roof) * 1.25);
      if ((x < 194 + inset && y > 146) || (Math.abs(x - 280) < 32 && y < 95)) continue;
      if (age < 0.8) {
        c.fillStyle = "#bccdff54";
        c.fillRect(x, y, 1, 7);
      } else {
        const radius = (age - 0.8) * 44;
        c.strokeStyle = `rgba(255,211,166,${2 * (1 - age)})`;
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(x, ground, radius * 2, radius * 0.38, 0, 0, 2 * PI);
        c.stroke();
      }
    }
  } else {
    for (let i = 0; i < 95; i++) {
      const x = inset + ((i * 7) % 180),
        y = 353 + sin((x - inset) / 29) * 11;
      line(c, "#95b844", x, y, x + sin(t * 2 + x * 0.06) * 8, y - 23 - (i % 13));
    }
  }
}
