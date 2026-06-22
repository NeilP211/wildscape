import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";
import { moonPhase } from "@/lib/moon";
import type { SunMoon } from "@/types/conditions";

interface SunResp {
  status: string;
  results: {
    sunrise: string;
    sunset: string;
    solar_noon: string;
    day_length: number;
  };
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getSunMoon(
  lat: number,
  lng: number,
  date: string = todayISO(),
): Promise<Cached<SunMoon>> {
  const moon = moonPhase(new Date(`${date}T12:00:00Z`));
  const moonPart = {
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    moonName: moon.name,
    moonEmoji: moon.emoji,
  };

  return cached<SunMoon>({
    key: `sun:${lat.toFixed(3)}:${lng.toFixed(3)}:${date}`,
    ttlMs: 6 * 3600_000,
    attribution: "Sun times by sunrise-sunset.org",
    // Moon is computed locally, so it is always available even on failure.
    fallback: {
      sunrise: null,
      sunset: null,
      solarNoon: null,
      dayLengthSec: null,
      ...moonPart,
    },
    fetcher: async () => {
      const url = `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${date}&formatted=0`;
      const r = await resilientFetch<SunResp>(url, { timeoutMs: 6000 });
      const res = r.results;
      // The API returns status OK with 1970 sentinels for invalid input.
      const sentinel = !res?.sunrise || res.sunrise.startsWith("1970-01-01");
      if (r.status !== "OK" || sentinel) throw new Error("no sun data");
      return {
        sunrise: res.sunrise,
        sunset: res.sunset,
        solarNoon: res.solar_noon,
        dayLengthSec: res.day_length,
        ...moonPart,
      };
    },
  });
}
