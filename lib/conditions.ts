import { describeWeather } from "@/lib/weather-codes";
import type {
  AirQuality,
  AlertItem,
  ConditionsSummary,
  FireItem,
  VisitVerdict,
  WeatherBundle,
} from "@/types/conditions";

function verdictFor(score: number): VisitVerdict {
  if (score >= 85) return "great";
  if (score >= 70) return "good";
  if (score >= 50) return "fair";
  if (score >= 30) return "caution";
  return "poor";
}

const HEADLINES: Record<VisitVerdict, string> = {
  great: "Great day to visit",
  good: "Good conditions",
  fair: "Fair, with caveats",
  caution: "Visit with caution",
  poor: "Maybe pick another day",
};

/** Deterministically synthesize a single "good to visit?" read from live data. */
export function synthesizeConditions(input: {
  weather: WeatherBundle;
  air: AirQuality;
  alerts: AlertItem[];
  fires: FireItem[];
}): ConditionsSummary {
  const { weather, air, alerts, fires } = input;
  let score = 100;
  const reasons: string[] = [];

  const current = weather.current;
  if (current) {
    const w = describeWeather(current.weatherCode);
    const penalty: Record<string, number> = {
      storm: 42,
      rain: 20,
      snow: 18,
      drizzle: 10,
      fog: 8,
      cloud: 3,
      clear: 0,
    };
    const p = penalty[w.group] ?? 0;
    if (p > 0) {
      score -= p;
      reasons.push(`${w.label} right now`);
    } else {
      reasons.push("Clear skies");
    }
    if (current.tempF >= 100) {
      score -= 16;
      reasons.push(`Extreme heat (${current.tempF}°F)`);
    } else if (current.tempF <= 20) {
      score -= 16;
      reasons.push(`Bitter cold (${current.tempF}°F)`);
    }
  } else {
    reasons.push("Live weather unavailable");
    score -= 5;
  }

  const today = weather.daily[0];
  if (today) {
    if (today.precipProbMax >= 70) {
      score -= 22;
      reasons.push(`${today.precipProbMax}% chance of precipitation today`);
    } else if (today.precipProbMax >= 40) {
      score -= 10;
    }
    if (today.uvIndexMax >= 9) {
      score -= 6;
      reasons.push("Very high UV");
    }
  }

  if (air.usAqi != null) {
    if (air.usAqi > 150) {
      score -= 40;
      reasons.push(`Unhealthy air (AQI ${air.usAqi})`);
    } else if (air.usAqi > 100) {
      score -= 20;
      reasons.push(`Air quality is poor for sensitive groups (AQI ${air.usAqi})`);
    } else if (air.usAqi > 50) {
      score -= 7;
    } else {
      reasons.push("Clean air");
    }
  }

  const seriousAlerts = alerts.filter((a) =>
    /closure|danger|warning|severe|extreme/i.test(`${a.category} ${a.severity ?? ""} ${a.title}`),
  );
  if (seriousAlerts.length > 0) {
    score -= Math.min(30, 15 * seriousAlerts.length);
    reasons.push(`${seriousAlerts.length} active alert${seriousAlerts.length > 1 ? "s" : ""}`);
  }

  const nearFire = fires.filter((f) => f.distanceKm <= 50);
  const midFire = fires.filter((f) => f.distanceKm > 50 && f.distanceKm <= 120);
  if (nearFire.length > 0) {
    score -= 30;
    reasons.push(`Active fire within 50 km`);
  } else if (midFire.length > 0) {
    score -= 12;
    reasons.push(`Active fire nearby`);
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const verdict = verdictFor(score);
  return {
    verdict,
    score,
    headline: HEADLINES[verdict],
    reasons: reasons.slice(0, 5),
  };
}
