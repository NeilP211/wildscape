import { describe, it, expect } from "vitest";
import { moonPhase } from "@/lib/moon";

describe("moon", () => {
  it("returns a valid phase and illumination", () => {
    const m = moonPhase(new Date("2026-06-22T12:00:00Z"));
    expect(m.phase).toBeGreaterThanOrEqual(0);
    expect(m.phase).toBeLessThanOrEqual(1);
    expect(m.illumination).toBeGreaterThanOrEqual(0);
    expect(m.illumination).toBeLessThanOrEqual(1);
    expect(typeof m.name).toBe("string");
    expect(m.emoji.length).toBeGreaterThan(0);
  });

  it("identifies a new moon near the known epoch", () => {
    const m = moonPhase(new Date("2000-01-06T18:14:00Z"));
    expect(m.name).toBe("New Moon");
    expect(m.illumination).toBeLessThan(0.05);
  });

  it("identifies a full moon about half a cycle later", () => {
    const m = moonPhase(new Date("2000-01-21T12:00:00Z"));
    expect(m.illumination).toBeGreaterThan(0.9);
  });
});
