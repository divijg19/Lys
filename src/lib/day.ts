export const phases = [
  "late-night",
  "early-morning",
  "morning",
  "afternoon",
  "evening",
  "night",
] as const;
export type DayPhase = (typeof phases)[number];

export function deriveDayPhase(hour: number) {
  return phases[Math.floor(hour / 4)];
}

const greetings: Record<DayPhase, string> = {
  "late-night": "Still awake?",
  "early-morning": "Up with the sun?",
  morning: "Good morning, let's get started!",
  afternoon: "Good afternoon, hope you're doing well!",
  evening: "Good evening, winding down for the day?",
  night: "Good night, but are you sleeping soon?",
};

export function greetingForPhase(phase: DayPhase) {
  return greetings[phase];
}
