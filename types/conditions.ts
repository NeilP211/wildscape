/** Shared normalized types for live-conditions data across sources. */

export interface CurrentWeather {
  tempF: number;
  feelsLikeF: number;
  humidity: number;
  windMph: number;
  weatherCode: number;
  isDay: boolean;
}

export interface ForecastDay {
  date: string; // YYYY-MM-DD
  weatherCode: number;
  highF: number;
  lowF: number;
  uvIndexMax: number;
  precipProbMax: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherBundle {
  current: CurrentWeather | null;
  daily: ForecastDay[];
  timezone: string;
}

export interface AirQuality {
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  ozone: number | null;
}

export interface SunMoon {
  sunrise: string | null;
  sunset: string | null;
  solarNoon: string | null;
  dayLengthSec: number | null;
  moonPhase: number;
  moonIllumination: number;
  moonName: string;
  moonEmoji: string;
}

export interface AlertItem {
  id: string;
  title: string;
  category: string;
  description: string;
  severity?: string;
  source: "NPS" | "NWS";
  url?: string;
  effective?: string;
  expires?: string;
}

export interface FireItem {
  lat: number;
  lng: number;
  distanceKm: number;
  brightnessK: number | null;
  frpMw: number | null;
  confidence: string;
  acquiredAt: string;
}

export interface QuakeItem {
  id: string;
  mag: number | null;
  place: string;
  time: number; // epoch ms
  url: string;
  depthKm: number | null;
  distanceKm: number;
}

/** Synthesized "good to visit?" read. */
export type VisitVerdict = "great" | "good" | "fair" | "caution" | "poor";

export interface ConditionsSummary {
  verdict: VisitVerdict;
  score: number; // 0..100
  headline: string;
  reasons: string[];
}
