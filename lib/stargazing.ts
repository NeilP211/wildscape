import { describeWeather } from "@/lib/weather-codes";

export interface StargazingScore {
  score: number;
  rating: "Excellent" | "Good" | "Fair" | "Poor";
  factors: string[];
}

/**
 * Tonight's stargazing potential from data we already fetch: moon brightness,
 * cloud cover (tonight's weather code), and air quality. Light pollution is not
 * modeled (no free dataset bundled), so this reflects sky + moon conditions.
 */
export function stargazingScore(input: {
  moonIllumination: number;
  weatherCode: number | null | undefined;
  usAqi: number | null;
  alerts: number;
}): StargazingScore {
  let score = 100;
  const factors: string[] = [];

  const moonPenalty = Math.round(input.moonIllumination * 45);
  score -= moonPenalty;
  if (input.moonIllumination < 0.15) factors.push("Dark, moonless sky");
  else if (input.moonIllumination > 0.75) factors.push("Bright moon washes out stars");

  const group = describeWeather(input.weatherCode).group;
  const cloudPenalty: Record<string, number> = {
    clear: 0,
    cloud: 22,
    fog: 32,
    drizzle: 48,
    rain: 52,
    snow: 50,
    storm: 60,
  };
  const cp = cloudPenalty[group] ?? 20;
  score -= cp;
  if (cp === 0) factors.push("Clear skies forecast");
  else if (cp >= 45) factors.push("Cloud or precipitation expected");

  if (input.usAqi != null) {
    if (input.usAqi > 100) {
      score -= 18;
      factors.push("Hazy air");
    } else if (input.usAqi > 50) {
      score -= 6;
    } else {
      factors.push("Clean, transparent air");
    }
  }
  if (input.alerts > 0) score -= 8;

  score = Math.max(0, Math.min(100, score));
  const rating = score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Fair" : "Poor";
  return { score, rating, factors: factors.slice(0, 3) };
}
