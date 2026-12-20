import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDayPhase } from "@/hooks/useDayPhase";
import { greetingForPhase } from "@/lib/day";

function mockHour(hour: number) {
  vi.setSystemTime(new Date(2024, 0, 1, hour, 0, 0));
}

describe("useDayPhase", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("changes greetings at the boundary rather than one minute after mount", () => {
    vi.setSystemTime(new Date(2024, 0, 1, 19, 59, 59, 995));
    const { result } = renderHook(() => useDayPhase());
    expect(result.current.phase).toBe("evening");
    act(() => vi.advanceTimersByTime(5));
    expect(result.current.phase).toBe("night");
  });

  it("catches up after a hidden tab resumes in a different local hour", () => {
    mockHour(23);
    const { result } = renderHook(() => useDayPhase());
    mockHour(4);
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(result.current.phase).toBe("early-morning");
  });

  it("returns late-night phase", () => {
    mockHour(2);
    const { result } = renderHook(() => useDayPhase());
    expect(result.current.phase).toBe("late-night");
  });
  it("returns morning phase", () => {
    mockHour(9);
    const { result } = renderHook(() => useDayPhase());
    expect(result.current.phase).toBe("morning");
  });
  it("returns afternoon phase", () => {
    mockHour(13);
    const { result } = renderHook(() => useDayPhase());
    expect(result.current.phase).toBe("afternoon");
  });
  it("returns evening phase", () => {
    mockHour(19);
    const { result } = renderHook(() => useDayPhase());
    expect(result.current.phase).toBe("evening");
  });
});

it("uses the night greeting before midnight", () => {
  expect(greetingForPhase("night")).toBe("Good night, but are you sleeping soon?");
});
