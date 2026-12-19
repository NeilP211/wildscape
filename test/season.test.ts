import { describe, it, expect } from "vitest";
import { bestTime, MONTHS } from "@/lib/season";
import { makePark } from "./helpers";

describe("bestTime", () => {
  it("returns a 12-month suitability curve", () => {
    const { months } = bestTime(makePark({ parkCode: "x", fullName: "X", region: "Southwest" }));
    expect(months).toHaveLength(12);
    months.forEach((m) => {
      expect(m.score).toBeGreaterThanOrEqual(0);
      expect(m.score).toBeLessThanOrEqual(100);
      expect(MONTHS).toContain(m.month);
    });
  });

  it("recommends peak months", () => {
    const { peakMonths, recommendation } = bestTime(makePark({ parkCode: "x", fullName: "X", region: "Mountain West" }));
    expect(peakMonths.length).toBeGreaterThanOrEqual(2);
    expect(recommendation.length).toBeGreaterThan(0);
    // Mountain West should peak in summer
    expect(peakMonths.some((m) => ["Jun", "Jul", "Aug"].includes(m))).toBe(true);
  });

  it("does not name a window that spans off-peak months", () => {
    // Southwest peaks in spring and October; its hot summer months score lowest.
    expect(bestTime(makePark({ parkCode: "x", fullName: "X", region: "Southwest" })).recommendation).toBe(
      "Conditions are typically best around Mar through May and Oct.",
    );
    // Peaks that wrap the new year stay together instead of covering the whole year.
    expect(bestTime(makePark({ parkCode: "x", fullName: "X", region: "Territories" })).recommendation).toBe(
      "Conditions are typically best around Dec through Jan and Mar through Apr.",
    );
    expect(bestTime(makePark({ parkCode: "x", fullName: "X", region: "Mountain West" })).recommendation).toBe(
      "Conditions are typically best around Jun through Sep.",
    );
  });

  it("flags exactly one month as the current month", () => {
    const { months } = bestTime(makePark({ parkCode: "x", fullName: "X" }));
    expect(months.filter((m) => m.current)).toHaveLength(1);
  });
});
