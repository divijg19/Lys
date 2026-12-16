// Budget pixels as well as DPR: a 4K screen at 1x is still four 1080p frames.
const tiers = [
  { pixels: 260_000, dpr: 0.6, drops: 0, idle: 0 },
  { pixels: 880_000, dpr: 0.9, drops: 260, idle: 115 },
  { pixels: 1_600_000, dpr: 1.25, drops: 620, idle: 75 },
  { pixels: 2_400_000, dpr: 1.5, drops: 1000, idle: 58 },
];
export const initialQuality = 2;

export function quality(level: number, width: number, height: number, device: number) {
  const tier = tiers[level];
  const compact = width < 768;
  return {
    dpr: Math.min(
      device,
      compact ? 1.15 : 1.5,
      tier.dpr,
      Math.sqrt(tier.pixels / (width * height))
    ),
    drops: compact ? Math.round(tier.drops * 0.45) : tier.drops,
    idle: compact && tier.idle ? Math.max(100, tier.idle) : tier.idle,
  };
}

// Measure only consecutive active frames. Demand-loop sleeps and the first
// shader compilation are not evidence that the GPU cannot sustain a tier.
export function adaptiveQuality() {
  let level = initialQuality;
  let score = 0;
  let cooldown = 0;
  let stalled = 0;
  return (seconds: number, active = true) => {
    // A sequence of severe stalls (e.g. software rasterisation) warrants
    // interaction-only rendering. Ignore isolated pauses and idle sleep time.
    stalled = seconds > 0.1 ? stalled + 1 : 0;
    if (stalled === 4 && level !== 0) {
      level = 0;
      score = 0;
      cooldown = 4;
    }
    if (!active) return level;
    if (cooldown > 0) {
      cooldown -= seconds;
      return level;
    }
    if (seconds > 0.026) score = Math.min(0, score) - 1;
    else if (seconds < 0.019) score = Math.max(0, score) + 1;
    else score = 0;
    if ((score <= -12 && level > 1) || (score >= 120 && level < tiers.length - 1)) {
      level += score < 0 ? -1 : 1;
      score = 0;
      cooldown = 4;
    }
    return level;
  };
}
