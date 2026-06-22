import { describe, it, expect } from "vitest";
import { synthesizeConditions } from "@/lib/conditions";
import type { WeatherBundle } from "@/types/conditions";

const clearWeather: WeatherBundle = {
  timezone: "America/Los_Angeles",
  current: { tempF: 70, feelsLikeF: 70, humidity: 40, windMph: 5, weatherCode: 0, isDay: true },
  daily: [{ date: "2026-06-22", weatherCode: 0, highF: 78, lowF: 55, uvIndexMax: 6, precipProbMax: 5, sunrise: "", sunset: "" }],
};

describe("synthesizeConditions", () => {
  it("gives a high score for clear, clean conditions", () => {
    const s = synthesizeConditions({ weather: clearWeather, air: { usAqi: 20, pm25: 2, pm10: 3, ozone: 30 }, alerts: [], fires: [] });
    expect(s.score).toBeGreaterThanOrEqual(85);
    expect(s.verdict).toBe("great");
  });

  it("penalizes storms and bad air", () => {
    const stormy: WeatherBundle = {
      ...clearWeather,
      current: { ...clearWeather.current!, weatherCode: 95 },
      daily: [{ ...clearWeather.daily[0], weatherCode: 95, precipProbMax: 90 }],
    };
    const s = synthesizeConditions({ weather: stormy, air: { usAqi: 180, pm25: 80, pm10: 90, ozone: 100 }, alerts: [], fires: [] });
    expect(s.score).toBeLessThan(50);
  });

  it("penalizes nearby fires and serious alerts", () => {
    const s = synthesizeConditions({
      weather: clearWeather,
      air: { usAqi: 20, pm25: 2, pm10: 3, ozone: 30 },
      alerts: [{ id: "1", title: "Road closure", category: "Closure", description: "", source: "NPS" }],
      fires: [{ lat: 0, lng: 0, distanceKm: 10, brightnessK: 300, frpMw: 5, confidence: "h", acquiredAt: "" }],
    });
    expect(s.score).toBeLessThan(85);
    expect(s.reasons.join(" ")).toMatch(/fire|alert/i);
  });

  it("clamps score between 0 and 100", () => {
    const s = synthesizeConditions({ weather: clearWeather, air: { usAqi: 500, pm25: 200, pm10: 200, ozone: 200 }, alerts: [], fires: [] });
    expect(s.score).toBeGreaterThanOrEqual(0);
    expect(s.score).toBeLessThanOrEqual(100);
  });
});
