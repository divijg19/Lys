export type Brush = CanvasRenderingContext2D;
const { round, sin, PI } = Math;
export function glow(c: Brush, x: number, y: number, r: number, color: string, alpha = 1) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, `${color}00`);
  c.globalAlpha = alpha;
  c.fillStyle = light;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.globalAlpha = 1;
}
export function line(
  c: Brush,
  color: string,
  x: number,
  y: number,
  X: number,
  Y: number,
  width = 1
) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(round(x), round(y));
  c.lineTo(round(X), round(Y));
  c.stroke();
}
// Six planted poses, three native pixels per pose (scripts/horizon/people.py).
export const stride = (distance: number) => round(Math.abs(distance) / 3) % 12;
export function person(
  c: Brush,
  art: HTMLImageElement,
  row: number,
  frame: number,
  x: number,
  y: number,
  scale: number,
  flip = false,
  shadowY = 0
) {
  const height = round(66 * scale);
  const width = round((44 * height) / 66);
  c.save();
  c.translate(round(x), round(y));
  c.scale(flip ? -1 : 1, 1);
  c.fillStyle = "#2215316b";
  c.beginPath();
  c.ellipse(0, shadowY * scale, 14 * scale, 3 * scale, 0, 0, PI * 2);
  c.fill();
  c.drawImage(
    art,
    44 * Math.floor(frame),
    art.naturalHeight - 360 - (row + 1) * 66,
    44,
    66,
    -round((width * 19) / 44),
    -round((height * 63) / 66),
    width,
    height
  );
  c.restore();
}

export function terrace(narrow: boolean) {
  return [[248, 254, 0.92, 0], narrow ? [195, 314, 1.17, 4.2] : [125, 310, 1.38, 4.2]];
}

export function streetPose(t: number, portrait = false) {
  const lap = t % 48;
  const uphill = lap >= 24;
  const time = uphill ? 48 - lap : lap;
  // Round the end of the shop along the quay before heading down the street.
  const angle = (Math.max(0, Math.min(1, (time - 2.5) / 2)) * PI) / 2;
  const approach = Math.max(0, Math.min(7, time - 4.5));
  const near = Math.max(0, time - 11.5);
  const depth = 6 * approach + (4 * approach ** 2) / 7 + 14 * near + (portrait ? near ** 2 : 0);
  // Ease by elapsed time, so growth doesn't accelerate with the approach.
  const far = Math.max(0, Math.min(1, (time - 2.5) / 9));
  return {
    x: 353 + 10.8 * Math.min(2.5, time) + 11 * sin(angle) + 0.12 * depth,
    y: 194 + 11 * (1 - Math.cos(angle)) + depth,
    scale: 0.46 + 0.79 * far * far * (3 - 2 * far),
    profile: time < 3.25,
    turn: time >= 3.25 && time < 3.75,
    uphill,
  };
}

export function servicePose(visit: number) {
  const progress = Math.max(0, Math.min(1, visit / 6, (16 - visit) / 6));
  const steps = Math.max(0, Math.min(1, (progress - 0.25) * 4));
  const terrace = Math.max(0, progress * 2 - 1);
  return {
    x: 157 + 93 * progress,
    y: 232 + 14 * steps - 6 * terrace,
    scale: 0.84 + 0.12 * steps,
    progress,
  };
}

export function cafe(c: Brush, art: HTMLImageElement, t: number, p: number, narrow: boolean) {
  const knead = Math.floor(t * 4) % 8;
  c.drawImage(art, 327 + knead * 35, 461, 34, 49, 39, 191, 30, 47);
  c.fillStyle = "#39204a40";
  c.beginPath();
  c.moveTo(0, 230);
  c.lineTo(307, 201);
  c.lineTo(260, 221);
  c.lineTo(0, 321 - round(60 * p));
  c.fill();
  // The awning's lower edge and the vine tips respond to the same gust.
  for (let x = 0; x < 286; x += 4) {
    const h = round(19 * (1 - x / 400));
    c.drawImage(art, x, 159, 4, h, x, 159, 4, h + round(sin(t * 2 + x * 0.06) * 1.5));
  }
  const walker = streetPose(t, narrow);
  c.save();
  c.beginPath();
  c.rect(366, 0, 274, narrow ? 504 : 360);
  c.clip();
  person(
    c,
    art,
    walker.profile ? 8 : walker.uphill ? 7 : 3,
    walker.turn ? 12 : stride(t * 32),
    walker.x,
    walker.y,
    walker.scale,
    walker.profile && walker.uphill
  );
  c.restore();
  for (const [x, y, delay] of [
    [324, 304, 1.4],
    [352, 319, 0],
    [290, 325, 3.7],
  ]) {
    const tick = (t + delay) % 6;
    const frame = tick < 1 ? Math.floor(tick * 8) : 0;
    const proximity = Math.hypot(x + 13 - walker.x, y + 18 - walker.y);
    const hop = Math.max(0, 1 - proximity / 112);
    c.drawImage(
      art,
      325 + frame * 36,
      360,
      36,
      24,
      x - round(hop * (22 + delay * 6)),
      y - round(8 * sin(hop * PI)),
      27,
      18
    );
  }
  // Approach from behind the terrace, keeping both diners in front.
  const lap = t % 36;
  const visit = lap % 18;
  const { x: waiterX, y: waiterY, scale, progress } = servicePose(visit);
  const returning = visit >= 9.5;
  const turning = Math.abs(visit - 9.5) < 0.35;
  const distance = 96 * progress;
  const jamb = 178;
  c.save();
  c.beginPath();
  c.rect(jamb, 0, 640 - jamb, 360);
  c.clip();
  person(
    c,
    art,
    returning && progress < 0.55 ? 6 : 2,
    progress < 1 ? stride(returning ? 96 - distance : distance) : turning ? 13 : 12,
    waiterX,
    waiterY,
    scale,
    returning
  );
  // A carried cup passes behind the diners with the tray.
  const lift = Math.min(1, Math.max(0, (visit - 7) / 1.5));
  const serve = lap < 18 ? lift : 1 - lift;
  const trayX = round(waiterX) + round(scale * (turning ? 0 : returning ? -12 : 12));
  const trayY = round(waiterY) - round(35 * scale);
  const cupX = round(257 * serve + (trayX - 3) * (1 - serve));
  const cupY = round(222 * serve + trayY * (1 - serve) - 6 * sin(PI * serve));
  const size = round(7 * (serve + scale * (1 - serve)));
  function cup() {
    c.fillStyle = "#fff4c1";
    c.fillRect(cupX, cupY - size, size, size);
    c.fillStyle = "#a23e23";
    c.fillRect(cupX + 1, cupY - size, size - 2, 2);
  }
  if (!serve) cup();
  c.restore();
  for (const [x, y, s, offset] of terrace(narrow)) {
    const rear = offset === 0;
    c.fillStyle = "#40253b73";
    c.beginPath();
    c.ellipse(x - 6, y, 74 * s, 8 * s, 0, 0, 2 * PI);
    c.fill();
    const top = y - round(61 * s);
    c.drawImage(art, 320, 520, 160, 80, x - round(80 * s), top, round(160 * s), round(80 * s));
    c.drawImage(art, 480, 520, 80, 80, x - round(40 * s), top, round(80 * s), round(80 * s));
    const sip = (t + offset) % 11;
    person(c, art, rear ? 4 : 0, sip < 3 ? sip * 2.6 : 0, x - 36 * s, y, s);
    const page = (t + offset * 2) % 8;
    person(c, art, rear ? 5 : 1, page < 1.5 ? page * 5 : 0, x + 36 * s, y, s, true);
    // Mask the back half of the tabletop at the hands.
    c.drawImage(art, 505, 520, 30, 30, x - round(15 * s), top, round(30 * s), round(30 * s));
    c.drawImage(
      art,
      480,
      550,
      80,
      50,
      x - round(40 * s),
      top + round(30 * s),
      round(80 * s),
      round(50 * s)
    );
    const edge = y - round(31 * s);
    if (rear) {
      c.fillStyle = "#f9dfae";
      c.fillRect(254, 222, 13, 2);
      if (lap < 8.5 || lap >= 25) continue;
    }
    for (let i = 0; i < 6; i++) {
      const age = (t * 0.55 + i / 6) % 1;
      c.fillStyle = `rgba(255,245,218,${0.62 * (1 - age)})`;
      c.fillRect(
        round(x + (rear ? 12 : -18 * s) + sin(age * 8 + t) * 3),
        round(edge - 9 - age * 18),
        2,
        3
      );
    }
  }
  // Lift the order off the tray during the pause, then leave it on the table.
  if (visit >= 6 && visit < 9.1) {
    const reach = Math.min(1, (9.1 - visit) / 0.6, visit - 6);
    const hand = round(255 + (cupX + 3 - 255) * reach);
    const height = round(207 + (cupY - 207) * reach);
    line(c, "#fff4c1", 254, 207, hand, height + 1, 4);
    c.fillStyle = "#ffb278";
    c.fillRect(hand - 2, height, 5, 4);
  }
  if (serve) cup();
  const cat = t % 21 < 2 ? Math.floor((t % 21) * 4) : 4;
  c.drawImage(art, 326 + cat * 38, 398, 38, 25, narrow ? 266 : 193, narrow ? 297 : 309, 42, 28);
  for (let i = 0; i < 34; i++) {
    const age = (t * 0.067 + i * 0.43) % 1;
    c.fillStyle = i % 2 ? "#ffda76" : "#ffb397";
    c.fillRect(
      round((i * 51 + age * 86 + sin(t + i) * 9) % 640),
      round(age * 360),
      2 + round(sin(t * 3 + i)),
      2
    );
  }
}

// Match the lane, near parapet and projected waterline in river.py.
export function laneY(x: number) {
  const bend = Math.max(0, x - 207);
  return round(101 + 0.055 * x + 0.00072 * x * x - (0.00208 + 0.000018 * bend) * bend ** 2);
}
export const bridgeDeck = (x: number) => laneY(x) + round(6 * (Math.max(0, x - 225) / 72) ** 2);
export const bridgeDepth = (x: number) => 63 - 0.16 * x;
export const bridgeLamps = [
  [121, 34],
  [215, 25],
  [274, 19],
] as const;
export function crossing(c: Brush, art: HTMLImageElement, t: number, p: number) {
  // Slow with distance, following the bend through the gate.
  const x = 393.75 - 411.75 * Math.exp(-0.052 * (t % 32));
  const scale = bridgeDepth(x) / 96;
  if (x < 307) {
    c.save();
    c.beginPath();
    const left = Math.max(0, round(x) - 18);
    const right = Math.min(302, round(x) + 18);
    c.moveTo(left, 0);
    for (let u = left; u < right; u++) {
      const y = bridgeDeck(u);
      c.lineTo(u, y);
      c.lineTo(u + 1, y);
    }
    c.lineTo(right, 0);
    c.clip();
    person(
      c,
      art,
      0,
      stride(31.2 * (t % 32)),
      x,
      laneY(x) + round(13 * scale * Math.min(1, Math.max(0, (297 - x) / 60))),
      scale
    );
    c.restore();
    // Only the ironwork projects above the parapet.
    for (const [u] of bridgeLamps) {
      if (Math.abs(u - x) > 22) continue;
      c.drawImage(art, u, 360, 24, 60, u - 12, bridgeDeck(u) - 58, 24, 60);
    }
  }
  for (let j = 0; j < 23; j++) {
    const age = (t * 1.35 + j * 0.62) % 1;
    c.fillStyle = j % 3 ? "#ffcc8ba1" : "#ffeddeae";
    c.fillRect(round(476 - (j % 6) - 27 * age), 159 + round(60 * age * age), 2, round(1 + age * 5));
  }
  const frame = Math.floor(t * 12) % 30;
  c.save();
  if (p < 0.5) c.filter = `brightness(${0.4 + 1.2 * p})`;
  c.drawImage(
    art,
    (frame % 6) * 100,
    424 + Math.floor(frame / 6) * 108,
    100,
    108,
    441,
    159,
    100,
    108
  );
  c.restore();
  for (let j = 0; j < 15; j++) {
    c.globalAlpha = 0.42 * (1 - j / 15);
    c.drawImage(
      art,
      (frame % 6) * 100,
      424 + Math.floor(frame / 6) * 108 + 102 - j * 3,
      74,
      2,
      441 + round(sin(t * 3 + j) * 4),
      263 + j * 2,
      74,
      2
    );
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 46; i++) {
    const age = (t * 1.8 + i * 0.092) % 1;
    c.fillStyle = "#ffe8aeaa";
    c.fillRect(
      round(464 + sin(i) * 13 - age * 11),
      round(258 - 31 * age * (1 - age) + sin(i * 5) * 3),
      3,
      1
    );
  }
  for (let j = 0; j < 12; j++) {
    const age = (t * 0.049 + j * 0.23) % 1;
    c.fillStyle = `rgba(255,221,190,${0.19 * (1 - p) * sin(age * PI)})`;
    c.beginPath();
    c.ellipse(age * 720 - 50, 243 + sin(j) * 22, 102, 5 + (j % 6), 0, 0, PI * 2);
    c.fill();
  }
}
