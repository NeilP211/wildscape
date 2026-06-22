import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";
import { aqiCategory } from "@/lib/aqi";
import type { WeatherBundle, ForecastDay, AirQuality } from "@/types/conditions";

interface OMForecast {
  timezone: string;
  current?: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
    is_day: number;
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    uv_index_max: number[];
    precipitation_probability_max: number[];
    sunrise: string[];
    sunset: string[];
  };
  error?: boolean;
  reason?: string;
}

const ATTR = "Weather data by Open-Meteo.com (CC BY 4.0)";

export async function getWeather(lat: number, lng: number): Promise<Cached<WeatherBundle>> {
  return cached<WeatherBundle>({
    key: `om:wx:${lat.toFixed(3)}:${lng.toFixed(3)}`,
    ttlMs: 15 * 60_000,
    attribution: ATTR,
    fallback: { current: null, daily: [], timezone: "" },
    fetcher: async () => {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max,sunrise,sunset` +
        `&timezone=auto&forecast_days=7&temperature_unit=fahrenheit&wind_speed_unit=mph`;
      const r = await resilientFetch<OMForecast>(url, { timeoutMs: 8000 });
      if (r.error) throw new Error(r.reason || "open-meteo error");
      const d = r.daily;
      const daily: ForecastDay[] = d
        ? d.time.map((t, i) => ({
            date: t,
            weatherCode: d.weather_code[i],
            highF: Math.round(d.temperature_2m_max[i]),
            lowF: Math.round(d.temperature_2m_min[i]),
            uvIndexMax: d.uv_index_max[i],
            precipProbMax: d.precipitation_probability_max[i] ?? 0,
            sunrise: d.sunrise[i],
            sunset: d.sunset[i],
          }))
        : [];
      const c = r.current;
      const current = c
        ? {
            tempF: Math.round(c.temperature_2m),
            feelsLikeF: Math.round(c.apparent_temperature),
            humidity: Math.round(c.relative_humidity_2m),
            windMph: Math.round(c.wind_speed_10m),
            weatherCode: c.weather_code,
            isDay: c.is_day === 1,
          }
        : null;
      return { current, daily, timezone: r.timezone };
    },
  });
}

interface OMAir {
  current?: {
    us_aqi: number | null;
    pm2_5: number | null;
    pm10: number | null;
    ozone: number | null;
  };
  error?: boolean;
  reason?: string;
}

export async function getAirQuality(
  lat: number,
  lng: number,
): Promise<Cached<AirQuality & { category: ReturnType<typeof aqiCategory> }>> {
  const result = await cached<AirQuality>({
    key: `om:aq:${lat.toFixed(3)}:${lng.toFixed(3)}`,
    ttlMs: 30 * 60_000,
    attribution: ATTR,
    fallback: { usAqi: null, pm25: null, pm10: null, ozone: null },
    fetcher: async () => {
      const url =
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}` +
        `&current=us_aqi,pm2_5,pm10,ozone&timezone=auto`;
      const r = await resilientFetch<OMAir>(url, { timeoutMs: 8000 });
      if (r.error || !r.current) throw new Error(r.reason || "air-quality error");
      return {
        usAqi: r.current.us_aqi,
        pm25: r.current.pm2_5,
        pm10: r.current.pm10,
        ozone: r.current.ozone,
      };
    },
  });
  return { ...result, data: { ...result.data, category: aqiCategory(result.data.usAqi) } };
}
