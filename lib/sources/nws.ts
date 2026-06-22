import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";
import type { AlertItem } from "@/types/conditions";

export interface NwsPeriod {
  name: string;
  startTime: string;
  isDaytime: boolean;
  temperature: number;
  temperatureUnit: string;
  shortForecast: string;
  detailedForecast: string;
  icon: string;
  windSpeed: string;
  windDirection: string;
  precipProb: number | null;
}

interface PointsResp {
  properties: { forecast: string };
}
interface ForecastResp {
  properties: {
    periods: {
      name: string;
      startTime: string;
      isDaytime: boolean;
      temperature: number;
      temperatureUnit: string;
      shortForecast: string;
      detailedForecast: string;
      icon: string;
      windSpeed: string;
      windDirection: string;
      probabilityOfPrecipitation: { value: number | null };
    }[];
  };
}

/** NWS is US-only and requires a User-Agent (added by resilientFetch). Outside
 *  the US it 404s; we degrade to an empty forecast. */
export async function getNwsForecast(lat: number, lng: number): Promise<Cached<NwsPeriod[]>> {
  const rlat = lat.toFixed(4);
  const rlng = lng.toFixed(4);
  return cached<NwsPeriod[]>({
    key: `nws:fc:${rlat}:${rlng}`,
    ttlMs: 30 * 60_000,
    attribution: "Forecast by the U.S. National Weather Service",
    fallback: [],
    note: "A detailed NWS forecast is unavailable here (it covers the U.S. only).",
    fetcher: async () => {
      const points = await resilientFetch<PointsResp>(
        `https://api.weather.gov/points/${rlat},${rlng}`,
        { timeoutMs: 7000, acceptHeader: "application/geo+json" },
      );
      const forecastUrl = points.properties?.forecast;
      if (!forecastUrl) throw new Error("no forecast url");
      const fc = await resilientFetch<ForecastResp>(forecastUrl, {
        timeoutMs: 7000,
        acceptHeader: "application/geo+json",
      });
      return (fc.properties.periods || []).map((p) => ({
        name: p.name,
        startTime: p.startTime,
        isDaytime: p.isDaytime,
        temperature: p.temperature,
        temperatureUnit: p.temperatureUnit,
        shortForecast: p.shortForecast,
        detailedForecast: p.detailedForecast,
        icon: p.icon,
        windSpeed: p.windSpeed,
        windDirection: p.windDirection,
        precipProb: p.probabilityOfPrecipitation?.value ?? null,
      }));
    },
  });
}

interface AlertsResp {
  features: {
    id: string;
    properties: {
      event: string;
      severity: string;
      headline: string;
      description: string;
      effective: string;
      expires: string;
    };
  }[];
}

export async function getNwsAlerts(lat: number, lng: number): Promise<Cached<AlertItem[]>> {
  const rlat = lat.toFixed(4);
  const rlng = lng.toFixed(4);
  return cached<AlertItem[]>({
    key: `nws:alerts:${rlat}:${rlng}`,
    ttlMs: 10 * 60_000,
    attribution: "Alerts by the U.S. National Weather Service",
    fallback: [],
    fetcher: async () => {
      const r = await resilientFetch<AlertsResp>(
        `https://api.weather.gov/alerts/active?point=${rlat},${rlng}`,
        { timeoutMs: 7000, acceptHeader: "application/geo+json" },
      );
      return (r.features || []).map((f) => ({
        id: f.id,
        title: f.properties.event,
        category: f.properties.severity || "Advisory",
        description: f.properties.headline || f.properties.description || "",
        severity: f.properties.severity,
        source: "NWS" as const,
        effective: f.properties.effective,
        expires: f.properties.expires,
      }));
    },
  });
}
