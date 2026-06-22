"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchJson, type WildlifeResponse } from "@/lib/client";
import { SectionCard, SourceNote, EmptyNote } from "./section";
import { SmartImage } from "@/components/ui/smart-image";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";

export function WildlifeSection({ parkCode }: { parkCode: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["wildlife", parkCode],
    queryFn: () => fetchJson<WildlifeResponse>(`/api/wildlife/${parkCode}`),
    staleTime: 6 * 60 * 60_000,
  });

  const gbif = data?.gbif?.data;
  const inat = data?.inat?.data ?? [];
  const ebird = data?.ebird;
  const [group, setGroup] = useState<string | null>(null);

  const groups = useMemo(
    () => [...new Set((gbif?.species ?? []).map((s) => s.group))].slice(0, 10),
    [gbif],
  );
  const species = (gbif?.species ?? []).filter((s) => !group || s.group === group);

  if (isLoading) {
    return (
      <SectionCard title="Wildlife & biodiversity" id="wildlife">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="aspect-square rounded-xl" />)}
        </div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title="Wildlife & biodiversity"
      id="wildlife"
      subtitle={
        gbif && gbif.totalOccurrences > 0
          ? `${gbif.species.length}+ species documented from ${gbif.totalOccurrences.toLocaleString()} recorded occurrences nearby.`
          : "Recent sightings and recorded species around this park."
      }
    >
      {/* Kingdom richness */}
      {gbif && gbif.kingdoms.length > 0 ? (
        <div className="mb-6 flex flex-wrap gap-2">
          {gbif.kingdoms.map((k) => (
            <span key={k.name} className="rounded-full bg-surface-2 px-3 py-1 text-xs text-ink-soft">
              {k.name}: <span className="font-semibold text-ink">{k.count.toLocaleString()}</span>
            </span>
          ))}
        </div>
      ) : null}

      {/* iNaturalist recent */}
      {inat.length > 0 ? (
        <div className="mb-8">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Recently seen here</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {inat.slice(0, 12).map((o) => (
              <a key={o.id} href={o.uri} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-xl border border-border bg-surface" title={o.attribution}>
                <div className="relative aspect-square overflow-hidden">
                  <SmartImage src={o.photoUrl} alt={o.name} fill sizes="(max-width:768px) 50vw, 16vw" unoptimized className="object-cover transition-transform group-hover:scale-110" />
                </div>
                <p className="truncate px-2 py-1.5 text-xs font-medium text-ink">{o.name}</p>
              </a>
            ))}
          </div>
          {data?.inat ? <SourceNote status={data.inat.status} attribution={data.inat.attribution} /> : null}
        </div>
      ) : null}

      {/* GBIF species grouped */}
      {species.length > 0 ? (
        <div className="mb-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">Species in this area</h3>
            {groups.length > 1 ? (
              <div className="flex flex-wrap gap-1.5">
                <button onClick={() => setGroup(null)} className={cn("rounded-full px-3 py-1 text-xs", !group ? "bg-primary text-primary-ink" : "bg-surface-2 text-ink-soft")}>All</button>
                {groups.map((g) => (
                  <button key={g} onClick={() => setGroup(g)} className={cn("rounded-full px-3 py-1 text-xs", group === g ? "bg-primary text-primary-ink" : "bg-surface-2 text-ink-soft")}>{g}</button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {species.slice(0, 24).map((s) => (
              <a key={s.speciesKey} href={s.gbifUrl} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 overflow-hidden rounded-xl border border-border bg-surface p-2">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                  <SmartImage src={s.photoUrl} alt={s.species} fill sizes="48px" unoptimized className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{s.species}</p>
                  <p className="truncate text-xs text-ink-faint">{s.group}</p>
                </div>
              </a>
            ))}
          </div>
          {data?.gbif ? <SourceNote status={data.gbif.status} attribution={data.gbif.attribution} /> : null}
        </div>
      ) : null}

      {/* eBird */}
      {ebird && ebird.data.length > 0 ? (
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Recent birds (eBird)</h3>
          <div className="flex flex-wrap gap-1.5">
            {ebird.data.slice(0, 24).map((b, i) => (
              <span key={`${b.speciesCode}-${i}`} className="rounded-full bg-surface-2 px-3 py-1 text-xs text-ink">{b.comName}</span>
            ))}
          </div>
          <SourceNote status={ebird.status} attribution={ebird.attribution} />
        </div>
      ) : ebird?.status === "disabled" ? (
        <p className="text-xs text-ink-faint">{ebird.note}</p>
      ) : null}

      {inat.length === 0 && species.length === 0 ? (
        <EmptyNote>No wildlife records were found near this unit right now.</EmptyNote>
      ) : null}
    </SectionCard>
  );
}
