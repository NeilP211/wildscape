"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson, type ConditionsResponse } from "@/lib/client";
import { describeWeather } from "@/lib/weather-codes";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { SourceNote } from "./section";
import { formatClock, dayName, isToday, relativeTime, formatDayLength } from "@/lib/format";
import { stargazingScore } from "@/lib/stargazing";
import { cn } from "@/lib/cn";
import type { VisitVerdict } from "@/types/conditions";

const VERDICT_STYLES: Record<VisitVerdict, { ring: string; chip: string; dot: string }> = {
  great: { ring: "from-pine-500 to-pine-700", chip: "bg-pine-100 text-pine-800 dark:bg-pine-900 dark:text-pine-100", dot: "bg-pine-400" },
  good: { ring: "from-pine-400 to-pine-600", chip: "bg-pine-100 text-pine-800 dark:bg-pine-900 dark:text-pine-100", dot: "bg-pine-400" },
  fair: { ring: "from-sand-400 to-sand-600", chip: "bg-sand-200 text-sand-800 dark:bg-sand-900/60 dark:text-sand-200", dot: "bg-sand-400" },
  caution: { ring: "from-canyon-400 to-canyon-600", chip: "bg-canyon-300/30 text-canyon-700 dark:text-canyon-300", dot: "bg-canyon-500" },
  poor: { ring: "from-canyon-500 to-canyon-700", chip: "bg-canyon-500/15 text-canyon-700 dark:text-canyon-300", dot: "bg-canyon-600" },
};

function Tile({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-surface p-4", className)}>{children}</div>
  );
}

export function ConditionsStrip({ parkCode }: { parkCode: string }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["conditions", parkCode],
    queryFn: () => fetchJson<ConditionsResponse>(`/api/conditions/${parkCode}`),
    staleTime: 5 * 60_000,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl lg:col-span-3" />
      </div>
    );
  }

  if (isError || !data || !data.location) {
    return (
      <Tile>
        <p className="text-sm text-ink-soft">
          {data?.note ?? "Live conditions are unavailable for this unit right now."}
        </p>
      </Tile>
    );
  }

  const { summary, weather, air, sun, alerts, fires, quakes } = data;
  const current = weather?.data.current;
  const today = weather?.data.daily?.[0];
  const w = describeWeather(current?.weatherCode);
  const vs = summary ? VERDICT_STYLES[summary.verdict] : VERDICT_STYLES.fair;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
        {/* Good to visit */}
        {summary ? (
          <div className={cn("relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white", vs.ring)}>
            <p className="text-sm font-medium uppercase tracking-wide text-white/80">Good to visit?</p>
            <p className="mt-1 font-display text-3xl font-semibold">{summary.headline}</p>
            <div className="mt-3 flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-white" style={{ width: `${summary.score}%` }} />
              </div>
              <span className="text-sm font-semibold">{summary.score}/100</span>
            </div>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {summary.reasons.map((r) => (
                <li key={r} className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs">{r}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Current weather */}
        <Tile>
          <p className="text-sm font-medium text-ink-soft">Right now</p>
          {current ? (
            <>
              <div className="mt-1 flex items-center gap-3">
                <span className="text-4xl" aria-hidden="true">{w.emoji}</span>
                <div>
                  <p className="font-display text-3xl font-semibold text-ink">{current.tempF}°F</p>
                  <p className="text-sm text-ink-soft">{w.label}</p>
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-ink-soft">
                <div><dt>Feels</dt><dd className="font-semibold text-ink">{current.feelsLikeF}°</dd></div>
                <div><dt>Wind</dt><dd className="font-semibold text-ink">{current.windMph} mph</dd></div>
                <div><dt>Humidity</dt><dd className="font-semibold text-ink">{current.humidity}%</dd></div>
              </dl>
            </>
          ) : (
            <p className="mt-2 text-sm text-ink-faint">Current weather unavailable.</p>
          )}
        </Tile>

        {/* AQI + UV + sun/moon compact */}
        <Tile className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-ink-soft">Air quality</span>
            {air?.data.usAqi != null ? (
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                style={{ backgroundColor: air.data.category.color }}
              >
                AQI {air.data.usAqi} · {air.data.category.label}
              </span>
            ) : (
              <span className="text-xs text-ink-faint">Unavailable</span>
            )}
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-soft">UV index (max)</span>
            <span className="font-semibold text-ink">{today ? Math.round(today.uvIndexMax) : "--"}</span>
          </div>
          {sun ? (
            <div className="flex items-center justify-between border-t border-border pt-2 text-sm">
              <span className="text-ink-soft">
                ☀ {formatClock(sun.data.sunrise, weather?.data.timezone)} · {formatClock(sun.data.sunset, weather?.data.timezone)}
              </span>
              <span className="text-ink-soft" title={`${Math.round(sun.data.moonIllumination * 100)}% illuminated`}>
                {sun.data.moonEmoji} {sun.data.moonName}
              </span>
            </div>
          ) : null}
        </Tile>
      </div>

      {/* 7-day forecast */}
      {weather && weather.data.daily.length > 0 ? (
        <Tile>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink-soft">7-day forecast</p>
            {sun ? <p className="text-xs text-ink-faint">Day length {formatDayLength(sun.data.dayLengthSec)}</p> : null}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {weather.data.daily.map((d) => {
              const dw = describeWeather(d.weatherCode);
              return (
                <div
                  key={d.date}
                  className={cn(
                    "rounded-xl p-2 text-center",
                    isToday(d.date, weather.data.timezone) ? "bg-surface-2" : "",
                  )}
                >
                  <p className="text-xs font-medium text-ink-soft">{isToday(d.date, weather.data.timezone) ? "Today" : dayName(d.date)}</p>
                  <p className="my-1 text-2xl" aria-label={dw.label}>{dw.emoji}</p>
                  <p className="text-sm font-semibold text-ink">{d.highF}°</p>
                  <p className="text-xs text-ink-faint">{d.lowF}°</p>
                  {d.precipProbMax >= 30 ? (
                    <p className="mt-0.5 text-[10px] text-pine-600 dark:text-pine-300">{d.precipProbMax}%</p>
                  ) : null}
                </div>
              );
            })}
          </div>
          <SourceNote status={weather.status} fetchedAt={weather.fetchedAt} attribution={weather.attribution} note={weather.note} />
        </Tile>
      ) : null}

      {/* Tonight's stargazing */}
      {sun && weather?.data.daily[0] ? (
        (() => {
          const sg = stargazingScore({
            moonIllumination: sun.data.moonIllumination,
            weatherCode: weather.data.daily[0].weatherCode,
            usAqi: air?.data.usAqi ?? null,
            alerts: alerts?.data.length ?? 0,
          });
          return (
            <Tile>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink-soft">{sun.data.moonEmoji} Tonight&apos;s stargazing</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-ink">
                    {sg.rating} <span className="text-base font-normal text-ink-faint">{sg.score}/100</span>
                  </p>
                  <p className="mt-1 text-xs text-ink-faint">
                    {sg.factors.join(" · ") || `${Math.round(sun.data.moonIllumination * 100)}% moon`}
                  </p>
                </div>
                <div className="h-16 w-16 shrink-0">
                  <svg viewBox="0 0 36 36" className="h-full w-full">
                    <path className="text-surface-2" d="M18 2a16 16 0 1 1 0 32 16 16 0 0 1 0-32" fill="none" stroke="currentColor" strokeWidth="3" />
                    <path
                      className="text-pine-500"
                      d="M18 2a16 16 0 1 1 0 32 16 16 0 0 1 0-32"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeDasharray={`${sg.score}, 100`}
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </Tile>
          );
        })()
      ) : null}

      {/* Alerts + hazards */}
      {alerts && alerts.data.length > 0 ? (
        <Tile>
          <div className="flex items-center gap-2">
            <span className="text-lg" aria-hidden="true">⚠️</span>
            <p className="text-sm font-medium text-ink">
              {alerts.data.length} active alert{alerts.data.length > 1 ? "s" : ""} & closures
            </p>
          </div>
          <ul className="mt-3 space-y-2">
            {alerts.data.slice(0, 5).map((a) => (
              <li key={a.id} className="rounded-xl border border-border bg-bg p-3">
                <div className="flex items-center gap-2">
                  <Badge tone={/closure|danger|warning|severe/i.test(a.category) ? "bad" : "warn"}>
                    {a.category}
                  </Badge>
                  <span className="text-sm font-medium text-ink">{a.title}</span>
                  <span className="ml-auto text-xs text-ink-faint">{a.source}</span>
                </div>
                {a.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{a.description}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </Tile>
      ) : null}

      {(fires && fires.data.length > 0) || (quakes && quakes.data.length > 0) ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {fires && fires.data.length > 0 ? (
            <Tile>
              <p className="text-sm font-medium text-ink">🔥 Active fires nearby</p>
              <p className="mt-1 text-sm text-ink-soft">
                {fires.data.length} detection{fires.data.length > 1 ? "s" : ""} within range, nearest{" "}
                {Math.round(fires.data[0].distanceKm)} km away.
              </p>
              <SourceNote status={fires.status} attribution={fires.attribution} />
            </Tile>
          ) : null}
          {quakes && quakes.data.length > 0 ? (
            <Tile>
              <p className="text-sm font-medium text-ink">🌎 Recent earthquakes</p>
              <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                {quakes.data.slice(0, 3).map((q) => (
                  <li key={q.id} className="flex justify-between gap-2">
                    <span className="truncate">M{q.mag?.toFixed(1)} · {q.place}</span>
                    <span className="shrink-0 text-ink-faint">{relativeTime(q.time)}</span>
                  </li>
                ))}
              </ul>
            </Tile>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
