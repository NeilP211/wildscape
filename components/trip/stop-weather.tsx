"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson, type ConditionsResponse } from "@/lib/client";
import { describeWeather } from "@/lib/weather-codes";

export function StopWeather({ parkCode, date }: { parkCode: string; date?: string }) {
  const { data } = useQuery({
    queryKey: ["conditions", parkCode],
    queryFn: () => fetchJson<ConditionsResponse>(`/api/conditions/${parkCode}`),
    staleTime: 5 * 60_000,
  });

  const daily = data?.weather?.data?.daily;
  if (!daily?.length) return null;

  const day = date ? daily.find((d) => d.date === date) : daily[0];
  if (!day) {
    return date ? <span className="text-xs text-ink-faint">Forecast available closer to your date</span> : null;
  }

  const w = describeWeather(day.weatherCode);
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-1 text-xs" title={`${w.label} on ${day.date}`}>
      <span aria-hidden="true">{w.emoji}</span>
      <span className="font-medium text-ink">{day.highF}° / {day.lowF}°</span>
    </span>
  );
}
