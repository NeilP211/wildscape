"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ParkCard } from "@/components/park-card";
import { MultiSelect } from "@/components/ui/multi-select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { searchAndFilter, type ParkFilters } from "@/lib/search";
import { useGeolocation } from "@/lib/use-geolocation";
import { haversineKm, formatDistanceKm } from "@/lib/geo";
import { cn } from "@/lib/cn";
import type { Park } from "@/types/park";

const ParkMap = dynamic(() => import("@/components/map/park-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-2xl" />,
});

const PAGE = 48;

interface Facets {
  states: string[];
  unitTypes: string[];
  activities: string[];
}

export function AtlasView({ parks, facets }: { parks: Park[]; facets: Facets }) {
  const router = useRouter();
  const geo = useGeolocation();
  const [filters, setFilters] = useState<ParkFilters>({
    query: "",
    states: [],
    unitTypes: [],
    activities: [],
    feeFree: false,
  });
  const [active, setActive] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  const useNearMe = geo.status === "granted" && geo.coords;
  const results = useMemo(
    () => searchAndFilter(parks, filters, useNearMe ? geo.coords : null),
    [parks, filters, useNearMe, geo.coords],
  );

  const shown = results.slice(0, visible);

  const update = (patch: Partial<ParkFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setVisible(PAGE);
  };

  const hasFilters =
    filters.query ||
    filters.states.length ||
    filters.unitTypes.length ||
    filters.activities.length ||
    filters.feeFree;

  const distanceFor = (p: Park) =>
    useNearMe && p.lat != null && p.lng != null
      ? formatDistanceKm(haversineKm(geo.coords!, { lat: p.lat, lng: p.lng }))
      : undefined;

  return (
    <div className="container-page py-8">
      <header className="mb-6">
        <h1 className="font-display text-4xl font-semibold text-ink">Park Atlas</h1>
        <p className="mt-2 text-ink-soft">
          Every National Park Service unit, searchable and mapped. {results.length} match
          {results.length === 1 ? "" : "es"}.
        </p>
      </header>

      {/* Controls */}
      <div className="sticky top-16 z-20 -mx-2 mb-6 rounded-2xl border border-border bg-bg/90 p-3 backdrop-blur md:px-4">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
              width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M21 21l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder="Search parks, states, activities..."
              aria-label="Search parks"
              className="h-11 w-full rounded-full border border-border bg-surface pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <MultiSelect
              label="Type"
              options={facets.unitTypes}
              selected={filters.unitTypes}
              onChange={(unitTypes) => update({ unitTypes })}
            />
            <MultiSelect
              label="State"
              options={facets.states}
              selected={filters.states}
              onChange={(states) => update({ states })}
              searchable
            />
            <MultiSelect
              label="Activities"
              options={facets.activities}
              selected={filters.activities}
              onChange={(activities) => update({ activities })}
              searchable
            />
            <button
              type="button"
              onClick={() => update({ feeFree: !filters.feeFree })}
              className={cn(
                "h-10 rounded-full border px-4 text-sm font-medium transition-colors",
                filters.feeFree
                  ? "border-primary bg-pine-50 text-pine-800 dark:bg-pine-900 dark:text-pine-100"
                  : "border-border bg-surface text-ink-soft hover:text-ink",
              )}
            >
              Fee-free
            </button>
            <button
              type="button"
              onClick={() => (useNearMe ? geo.clear() : geo.request())}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors",
                useNearMe
                  ? "border-accent bg-canyon-300/20 text-canyon-700 dark:text-canyon-300"
                  : "border-border bg-surface text-ink-soft hover:text-ink",
              )}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 21s-7-6.3-7-11a7 7 0 1114 0c0 4.7-7 11-7 11z" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
              </svg>
              {geo.status === "loading" ? "Locating..." : useNearMe ? "Near me: on" : "Near me"}
            </button>
            {hasFilters ? (
              <button
                type="button"
                onClick={() =>
                  setFilters({ query: "", states: [], unitTypes: [], activities: [], feeFree: false })
                }
                className="h-10 rounded-full px-3 text-sm text-ink-faint hover:text-ink"
              >
                Reset
              </button>
            ) : null}
            {/* Mobile view toggle */}
            <div className="ml-auto flex rounded-full border border-border p-0.5 lg:hidden">
              {(["list", "map"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setMobileView(v)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm capitalize",
                    mobileView === v ? "bg-primary text-primary-ink" : "text-ink-soft",
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          {geo.status === "denied" ? (
            <p className="text-xs text-canyon-600">
              Location permission denied. Enable it to sort parks by distance.
            </p>
          ) : null}
        </div>
      </div>

      {/* Split layout */}
      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(360px,42%)]">
        <div className={cn(mobileView === "map" ? "hidden lg:block" : "")}>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center">
              <p className="text-4xl">🔭</p>
              <p className="mt-3 font-display text-xl text-ink">No parks match those filters</p>
              <p className="mt-1 text-sm text-ink-soft">Try removing a filter or widening your search.</p>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {shown.map((p) => (
                  <ParkCard
                    key={p.parkCode}
                    park={p}
                    active={active === p.parkCode}
                    onHover={setActive}
                    distanceLabel={distanceFor(p)}
                  />
                ))}
              </div>
              {visible < results.length ? (
                <div className="mt-8 flex justify-center">
                  <Button variant="outline" onClick={() => setVisible((v) => v + PAGE)}>
                    Show more ({results.length - visible} remaining)
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>

        <div className={cn("lg:block", mobileView === "list" ? "hidden" : "")}>
          <div className="sticky top-36 h-[70vh] overflow-hidden rounded-2xl border border-border lg:h-[calc(100vh-10rem)]">
            <ParkMap
              parks={results}
              activeParkCode={active}
              onHoverPark={setActive}
              onSelectPark={(code) => router.push(`/parks/${code}`)}
              className="h-full w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
