import { describe, it, expect } from "vitest";
import { aqiCategory } from "@/lib/aqi";
import { describeWeather } from "@/lib/weather-codes";

describe("aqi", () => {
  it("classifies boundaries correctly", () => {
    expect(aqiCategory(0).tone).toBe("good");
    expect(aqiCategory(50).tone).toBe("good");
    expect(aqiCategory(51).tone).toBe("moderate");
    expect(aqiCategory(120).tone).toBe("usg");
    expect(aqiCategory(180).tone).toBe("unhealthy");
    expect(aqiCategory(250).tone).toBe("veryUnhealthy");
    expect(aqiCategory(400).tone).toBe("hazardous");
  });

  it("handles unknown values", () => {
    expect(aqiCategory(null).label).toBe("Unknown");
    expect(aqiCategory(undefined).label).toBe("Unknown");
  });
});

describe("weather codes", () => {
  it("maps known WMO codes", () => {
    expect(describeWeather(0).group).toBe("clear");
    expect(describeWeather(95).group).toBe("storm");
    expect(describeWeather(71).group).toBe("snow");
  });
  it("falls back for unknown codes", () => {
    expect(describeWeather(999).label).toBe("Unknown");
    expect(describeWeather(null).label).toBe("Unknown");
  });
});
