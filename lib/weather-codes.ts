/** WMO weather interpretation codes used by Open-Meteo. */

export interface WeatherCode {
  label: string;
  emoji: string;
  /** Coarse grouping used for "good to visit" scoring. */
  group: "clear" | "cloud" | "fog" | "drizzle" | "rain" | "snow" | "storm";
}

const MAP: Record<number, WeatherCode> = {
  0: { label: "Clear sky", emoji: "☀️", group: "clear" },
  1: { label: "Mainly clear", emoji: "🌤️", group: "clear" },
  2: { label: "Partly cloudy", emoji: "⛅", group: "cloud" },
  3: { label: "Overcast", emoji: "☁️", group: "cloud" },
  45: { label: "Fog", emoji: "🌫️", group: "fog" },
  48: { label: "Rime fog", emoji: "🌫️", group: "fog" },
  51: { label: "Light drizzle", emoji: "🌦️", group: "drizzle" },
  53: { label: "Drizzle", emoji: "🌦️", group: "drizzle" },
  55: { label: "Dense drizzle", emoji: "🌧️", group: "drizzle" },
  56: { label: "Freezing drizzle", emoji: "🌧️", group: "drizzle" },
  57: { label: "Freezing drizzle", emoji: "🌧️", group: "drizzle" },
  61: { label: "Light rain", emoji: "🌦️", group: "rain" },
  63: { label: "Rain", emoji: "🌧️", group: "rain" },
  65: { label: "Heavy rain", emoji: "🌧️", group: "rain" },
  66: { label: "Freezing rain", emoji: "🌧️", group: "rain" },
  67: { label: "Freezing rain", emoji: "🌧️", group: "rain" },
  71: { label: "Light snow", emoji: "🌨️", group: "snow" },
  73: { label: "Snow", emoji: "❄️", group: "snow" },
  75: { label: "Heavy snow", emoji: "❄️", group: "snow" },
  77: { label: "Snow grains", emoji: "🌨️", group: "snow" },
  80: { label: "Rain showers", emoji: "🌦️", group: "rain" },
  81: { label: "Rain showers", emoji: "🌧️", group: "rain" },
  82: { label: "Violent rain showers", emoji: "⛈️", group: "rain" },
  85: { label: "Snow showers", emoji: "🌨️", group: "snow" },
  86: { label: "Heavy snow showers", emoji: "❄️", group: "snow" },
  95: { label: "Thunderstorm", emoji: "⛈️", group: "storm" },
  96: { label: "Thunderstorm with hail", emoji: "⛈️", group: "storm" },
  99: { label: "Thunderstorm with heavy hail", emoji: "⛈️", group: "storm" },
};

const UNKNOWN: WeatherCode = { label: "Unknown", emoji: "🌡️", group: "cloud" };

export function describeWeather(code: number | null | undefined): WeatherCode {
  if (code == null) return UNKNOWN;
  return MAP[code] ?? UNKNOWN;
}
