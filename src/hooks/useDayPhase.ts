"use client";

/**
 * @file useDayPhase.ts
 * @description Provides a unified source of truth for the current time-of-day
 * phase and its associated greeting. This allows UI (Hero) and theming
 * backgrounds (e.g., HorizonScene) to stay visually and semantically in sync.
 */
import { createContext, useContext, useEffect, useState } from "react";

import { type DayPhase, deriveDayPhase, greetingForPhase } from "@/lib/day";

export { type DayPhase, deriveDayPhase, greetingForPhase };
export interface DayPhaseInfo {
  phase: DayPhase;
  greeting: string;
  hour: number;
  /**
   * Whether the visitor's real local time has been read yet.
   *
   * `false` on the server and on the first client render, `true` from the mount effect onward.
   * See {@link useDayPhase} for why the clock cannot be read during render.
   */
  hydrated: boolean;
}

/**
 * Deterministic state used before the clock has been read.
 *
 * Fixed rather than computed, because anything derived from the current time differs between a
 * server in one timezone and a visitor in another. `morning` is the neutral default and is on
 * screen for at most one commit.
 */
const BEFORE_HYDRATION: DayPhaseInfo = {
  phase: "morning",
  greeting: greetingForPhase("morning"),
  hour: -1,
  hydrated: false,
};

/**
 * useDayPhase
 *
 * Provides reactive time-of-day information, refreshed every minute.
 *
 * ## Why the clock is not read during render
 *
 * This previously computed `new Date().getHours()` in a `useState` initialiser, which runs on the
 * server during SSR and again on the client during hydration. The two can legitimately disagree:
 * the host is in UTC (or whatever it is configured for) and the visitor is wherever they are.
 * Across a phase boundary the greeting rendered as different *text*, so React could not
 * reconcile the tree and raised hydration error #418 on every page load of every theme --
 * discarding the server HTML and re-rendering the client.
 *
 * The clock is therefore read in an effect: deterministic on both sides during hydration, then
 * corrected immediately on mount. Consumers that render the greeting as visible text should gate
 * on `hydrated` rather than assuming the value is real.
 */
export const PreviewTime = createContext<number | undefined>(undefined);
export function useDayPhase(): DayPhaseInfo {
  const minutes = useContext(PreviewTime);
  const [info, setInfo] = useState<DayPhaseInfo>(BEFORE_HYDRATION);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const read = () => {
      clearTimeout(timer);
      const now = new Date();
      const hour = minutes === undefined ? now.getHours() : Math.floor(minutes / 60);
      const phase = deriveDayPhase(hour);
      setInfo((prev) =>
        prev.hour === hour
          ? prev
          : { phase, hour, greeting: greetingForPhase(phase), hydrated: true }
      );
      timer = setTimeout(read, 60000 - now.getSeconds() * 1000 - now.getMilliseconds());
    };
    read();
    document.addEventListener("visibilitychange", read);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", read);
    };
  }, [minutes]);
  return info;
}
