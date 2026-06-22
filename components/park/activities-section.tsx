"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchJson, type ThingsResponse, type TrailsResponse } from "@/lib/client";
import { SectionCard, SourceNote, EmptyNote } from "./section";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceKm } from "@/lib/geo";
import { cn } from "@/lib/cn";

const DIFF_TONE: Record<string, "good" | "warn" | "bad" | "neutral"> = {
  Easy: "good",
  Moderate: "warn",
  Hard: "bad",
  "Very hard": "bad",
  Expert: "bad",
};

export function ActivitiesSection({ parkCode }: { parkCode: string }) {
  const things = useQuery({
    queryKey: ["things", parkCode],
    queryFn: () => fetchJson<ThingsResponse>(`/api/things/${parkCode}`),
    staleTime: 60 * 60_000,
  });
  const trailsQ = useQuery({
    queryKey: ["trails", parkCode],
    queryFn: () => fetchJson<TrailsResponse>(`/api/trails/${parkCode}`),
    staleTime: 6 * 60 * 60_000,
  });

  const [diff, setDiff] = useState<string | null>(null);

  const thingsToDo = things.data?.thingsToDo;
  const trails = trailsQ.data?.trails?.data;
  const difficulties = useMemo(
    () => [...new Set((trails?.trails ?? []).map((t) => t.difficulty))],
    [trails],
  );
  const shownTrails = (trails?.trails ?? []).filter((t) => !diff || t.difficulty === diff);

  return (
    <SectionCard title="Things to do & trails" id="activities">
      {/* NPS things to do */}
      {things.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-xl" />)}
        </div>
      ) : thingsToDo && thingsToDo.data.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {thingsToDo.data.slice(0, 6).map((t) => (
            <a key={t.id} href={t.url} target="_blank" rel="noopener noreferrer" className="group overflow-hidden rounded-xl border border-border bg-surface">
              <div className="relative aspect-[3/2] overflow-hidden">
                <SmartImage src={t.imageUrl} alt={t.title} fill sizes="33vw" className="object-cover transition-transform group-hover:scale-105" />
              </div>
              <div className="p-4">
                <h3 className="font-display text-base font-semibold text-ink">{t.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{t.description}</p>
              </div>
            </a>
          ))}
        </div>
      ) : thingsToDo?.status === "disabled" ? (
        <EmptyNote>{thingsToDo.note}</EmptyNote>
      ) : (
        <EmptyNote>No curated activities found for this unit.</EmptyNote>
      )}

      {/* Trails from OSM */}
      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
            Trails near the park {trails ? `(${trails.trails.length})` : ""}
          </h3>
          {difficulties.length > 1 ? (
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setDiff(null)}
                className={cn("rounded-full px-3 py-1 text-xs", !diff ? "bg-primary text-primary-ink" : "bg-surface-2 text-ink-soft")}
              >
                All
              </button>
              {difficulties.map((d) => (
                <button
                  key={d}
                  onClick={() => setDiff(d)}
                  className={cn("rounded-full px-3 py-1 text-xs", diff === d ? "bg-primary text-primary-ink" : "bg-surface-2 text-ink-soft")}
                >
                  {d}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {trailsQ.isLoading ? (
          <div className="mt-3 space-y-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
        ) : shownTrails.length > 0 ? (
          <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border">
            {shownTrails.slice(0, 14).map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 bg-surface px-4 py-2.5">
                <span className="truncate text-sm text-ink">{t.name}</span>
                <span className="flex shrink-0 items-center gap-2">
                  {t.lengthKm > 0 ? <span className="text-xs text-ink-faint">{formatDistanceKm(t.lengthKm)}</span> : null}
                  <Badge tone={DIFF_TONE[t.difficulty] ?? "neutral"}>{t.difficulty}</Badge>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyNote>Trail data is unavailable right now (OpenStreetMap may be busy).</EmptyNote>
        )}

        {trails && (trails.peaks.length > 0 || trails.viewpoints.length > 0) ? (
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-soft">
            {trails.peaks.length > 0 ? (
              <span className="rounded-full bg-surface-2 px-3 py-1">⛰ {trails.peaks.length} peaks</span>
            ) : null}
            {trails.viewpoints.length > 0 ? (
              <span className="rounded-full bg-surface-2 px-3 py-1">👁 {trails.viewpoints.length} viewpoints</span>
            ) : null}
            {trails.peaks[0]?.eleM ? (
              <span className="rounded-full bg-surface-2 px-3 py-1">Highest peak {Math.round(trails.peaks[0].eleM)} m</span>
            ) : null}
          </div>
        ) : null}

        {trailsQ.data?.trails ? <SourceNote status={trailsQ.data.trails.status} attribution={trailsQ.data.trails.attribution} /> : null}
      </div>
    </SectionCard>
  );
}
