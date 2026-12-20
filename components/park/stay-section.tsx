"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson, type ThingsResponse } from "@/lib/client";
import { SectionCard, EmptyNote } from "./section";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Park } from "@/types/park";

export function StaySection({ park }: { park: Park }) {
  const { data, isLoading } = useQuery({
    queryKey: ["things", park.parkCode],
    queryFn: () => fetchJson<ThingsResponse>(`/api/things/${park.parkCode}`),
    staleTime: 60 * 60_000,
  });

  const npsCamps = data?.npsCampgrounds?.data ?? [];
  const recCamps = data?.recCampgrounds?.data ?? [];
  const centers = data?.visitorCenters?.data ?? [];

  return (
    <SectionCard title="Stay & fees" id="stay">
      {/* Fees */}
      <div className="mb-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Entrance fees</h3>
        {park.isFeeFree || park.entranceFees.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-4">
            <Badge tone="good">Fee-free</Badge>
            <p className="mt-2 text-sm text-ink-soft">No entrance fee is required for this unit.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {park.entranceFees.map((f, i) => (
              <div key={`${i}-${f.title}`} className="rounded-xl border border-border bg-surface p-4">
                <p className="font-display text-2xl font-semibold text-ink">${parseFloat(f.cost).toFixed(0)}</p>
                <p className="text-sm font-medium text-ink">{f.title}</p>
                {f.description ? <p className="mt-1 line-clamp-3 text-xs text-ink-soft">{f.description}</p> : null}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Campgrounds */}
      <div className="mb-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Campgrounds</h3>
        {isLoading ? (
          <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
        ) : npsCamps.length > 0 || recCamps.length > 0 ? (
          <div className="space-y-2">
            {npsCamps.map((c) => (
              <div key={c.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-ink">{c.name}</p>
                    <p className="mt-0.5 text-xs text-ink-faint">
                      {c.reservable > 0 ? `${c.reservable} reservable sites` : ""}
                      {c.reservable > 0 && c.firstCome > 0 ? " · " : ""}
                      {c.firstCome > 0 ? `${c.firstCome} first-come sites` : ""}
                    </p>
                  </div>
                  {c.reservationUrl ? (
                    <a href={c.reservationUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sm font-medium text-primary hover:underline">
                      Reserve &rarr;
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
            {recCamps.filter((c) => c.bookingUrl).slice(0, 6).map((c) => (
              <div key={c.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-ink">{c.name}</p>
                    <p className="mt-0.5 text-xs text-ink-faint">{c.type} · Recreation.gov</p>
                  </div>
                  <a href={c.bookingUrl!} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sm font-medium text-primary hover:underline">
                    Book &rarr;
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : data?.npsCampgrounds?.status === "disabled" ? (
          <EmptyNote>{data.npsCampgrounds.note}</EmptyNote>
        ) : (
          <EmptyNote>No campgrounds were found for this unit.</EmptyNote>
        )}
      </div>

      {/* Visitor centers */}
      {centers.length > 0 ? (
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">Visitor centers</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {centers.map((v) => (
              <div key={v.id} className="rounded-xl border border-border bg-surface p-4">
                <p className="font-medium text-ink">{v.name}</p>
                {v.description ? <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{v.description}</p> : null}
                {v.directionsUrl ? (
                  <a href={v.directionsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
                    Directions &rarr;
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </SectionCard>
  );
}
