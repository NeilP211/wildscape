import { describe, it, expect, afterEach, vi } from "vitest";
import { formatClock, isToday } from "@/lib/format";

describe("isToday", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("uses the park's calendar day, not the UTC one", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    // 01:30 UTC on Dec 20 is still the evening of Dec 19 in Utah.
    vi.setSystemTime(new Date("2026-12-20T01:30:00Z"));
    expect(isToday("2026-12-19", "America/Denver")).toBe(true);
    expect(isToday("2026-12-20", "America/Denver")).toBe(false);
  });
});

describe("formatClock", () => {
  it("converts offset timestamps into the park's time zone", () => {
    // sunrise-sunset.org answers in UTC: Zion's 7:41 AM sunrise arrives as 14:41Z.
    expect(formatClock("2026-12-19T14:41:27+00:00", "America/Denver")).toBe("7:41 AM");
    expect(formatClock("2026-12-20T00:17:12+00:00", "America/Denver")).toBe("5:17 PM");
  });

  it("shows naive local times as-is", () => {
    expect(formatClock("2026-12-19T07:41", "America/Denver")).toBe("7:41 AM");
    expect(formatClock("2026-06-22T17:05")).toBe("5:05 PM");
  });

  it("returns a placeholder for missing input", () => {
    expect(formatClock(null)).toBe("--");
  });
});
