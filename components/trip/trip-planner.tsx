"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { usePlanner, parseSharedTrip } from "@/lib/trip";
import { useToast } from "@/components/ui/toast";
import { Button, buttonClasses } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StopWeather } from "./stop-weather";
import { haversineKm, formatDistanceKm, formatDuration, type LatLng } from "@/lib/geo";
import { stateNames } from "@/lib/us-states";
import { cn } from "@/lib/cn";
import type { Park } from "@/types/park";
import type { RouteResult } from "@/lib/sources/osrm";

const ParkMap = dynamic(() => import("@/components/map/park-map"), { ssr: false });

function suggestedDays(unitType: string): number {
  if (unitType === "National Park") return 3;
  if (unitType === "Recreation Area" || unitType === "Preserve") return 2;
  return 1;
}

function suggestGaps(parks: Park[], stopParks: Park[]): Park[] {
  const inTrip = new Set(stopParks.map((p) => p.parkCode));
  const candidates = parks.filter((p) => p.lat != null && p.lng != null && !inTrip.has(p.parkCode));
  if (stopParks.length === 1) {
    const a = stopParks[0];
    return candidates
      .map((p) => ({ p, d: haversineKm(a as LatLng, { lat: p.lat!, lng: p.lng! }) }))
      .sort((x, y) => x.d - y.d)
      .slice(0, 3)
      .map((x) => x.p);
  }
  const scored = new Map<string, { park: Park; detour: number }>();
  for (let i = 0; i < stopParks.length - 1; i++) {
    const a = stopParks[i] as LatLng;
    const b = stopParks[i + 1] as LatLng;
    const leg = haversineKm(a, b);
    for (const p of candidates) {
      const detour = haversineKm(a, { lat: p.lat!, lng: p.lng! }) + haversineKm({ lat: p.lat!, lng: p.lng! }, b) - leg;
      if (detour <= Math.max(150, leg * 0.45)) {
        const prev = scored.get(p.parkCode);
        if (!prev || detour < prev.detour) scored.set(p.parkCode, { park: p, detour });
      }
    }
  }
  return [...scored.values()]
    .sort(
      (x, y) =>
        (x.park.unitType === "National Park" ? 0 : 1) - (y.park.unitType === "National Park" ? 0 : 1) ||
        x.detour - y.detour,
    )
    .slice(0, 3)
    .map((x) => x.park);
}

export function TripPlanner({ parks }: { parks: Park[] }) {
  const planner = usePlanner();
  const { toast } = useToast();
  const params = useSearchParams();
  const byCode = useMemo(() => new Map(parks.map((p) => [p.parkCode, p])), [parks]);

  const [route, setRoute] = useState<RouteResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [addQuery, setAddQuery] = useState("");
  const dragIndex = useRef<number | null>(null);
  const importedRef = useRef(false);

  // Import from ?add= or shared ?t= once on mount.
  useEffect(() => {
    if (importedRef.current) return;
    importedRef.current = true;
    const add = params.get("add");
    const shared = params.get("t");
    if (shared) {
      try {
        const trip = parseSharedTrip(JSON.parse(decodeURIComponent(escape(atob(shared)))));
        if (trip) {
          planner.importTrip({ id: "", name: trip.name, stops: trip.stops, createdAt: 0 });
          toast({ title: "Shared trip imported", tone: "success" });
        }
      } catch {
        /* ignore malformed */
      }
    } else if (add && byCode.has(add)) {
      planner.addStop(add);
      toast({ title: `${byCode.get(add)!.fullName} added to your trip`, tone: "success" });
    }
    if (add || shared) window.history.replaceState(null, "", "/trip");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const active = planner.active;
  const stopParks = useMemo(
    () => (active?.stops ?? []).map((s) => byCode.get(s.parkCode)).filter((p): p is Park => !!p && p.lat != null),
    [active, byCode],
  );

  // Compute route when the ordered stop coordinates change.
  const coordsKey = stopParks.map((p) => `${p.lat},${p.lng}`).join(";");
  useEffect(() => {
    if (stopParks.length < 2) {
      // Reset the derived route when there are too few stops to route.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRoute(null);
      setRouteLoading(false);
      return;
    }
    let cancelled = false;
    setRouteLoading(true);
    const coords = stopParks.map((p) => ({ lat: p.lat!, lng: p.lng! }));
    const id = setTimeout(() => {
      fetch("/api/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coords }),
      })
        .then((r) => r.json() as Promise<RouteResult>)
        .then((r) => !cancelled && setRoute(r))
        .catch(() => !cancelled && setRoute(null))
        .finally(() => !cancelled && setRouteLoading(false));
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [coordsKey, stopParks]);

  const gaps = useMemo(() => (stopParks.length >= 1 ? suggestGaps(parks, stopParks) : []), [parks, stopParks]);

  const addMatches = useMemo(() => {
    if (!addQuery.trim()) return [];
    const q = addQuery.toLowerCase();
    const inTrip = new Set(active?.stops.map((s) => s.parkCode) ?? []);
    return parks.filter((p) => !inTrip.has(p.parkCode) && p.fullName.toLowerCase().includes(q)).slice(0, 6);
  }, [addQuery, parks, active]);

  const onDrop = useCallback(
    (to: number) => {
      if (dragIndex.current == null || !active) return;
      planner.reorder(active.id, dragIndex.current, to);
      dragIndex.current = null;
    },
    [active, planner],
  );

  const exportJson = () => {
    if (!active) return;
    const blob = new Blob([JSON.stringify(active, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${active.name.replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const shareUrl = () => {
    if (!active) return;
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ name: active.name, stops: active.stops }))));
    const url = `${window.location.origin}/trip?t=${payload}`;
    navigator.clipboard?.writeText(url).then(
      () => toast({ title: "Shareable link copied to clipboard", tone: "success" }),
      () => toast({ title: "Could not copy link", tone: "error" }),
    );
  };

  if (!active) {
    return (
      <div className="container-page py-16 text-center">
        <Button onClick={() => planner.createTrip("My trip")}>Start a trip</Button>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <input
            value={active.name}
            onChange={(e) => planner.rename(active.id, e.target.value)}
            className="rounded-lg border border-transparent bg-transparent font-display text-3xl font-semibold text-ink outline-none hover:border-border focus:border-border"
            aria-label="Trip name"
          />
          <select
            value={active.id}
            onChange={(e) => planner.setActive(e.target.value)}
            className="h-9 rounded-full border border-border bg-surface px-3 text-sm"
            aria-label="Switch trip"
          >
            {planner.trips.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <button onClick={() => planner.createTrip()} className="h-9 rounded-full border border-border bg-surface px-3 text-sm hover:bg-surface-2">+ New</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportJson} className={buttonClasses("ghost", "sm")}>Export JSON</button>
          <button onClick={shareUrl} className={buttonClasses("ghost", "sm")}>Share link</button>
          <button onClick={() => window.print()} className={buttonClasses("ghost", "sm")}>Print</button>
          {planner.trips.length > 1 ? (
            <button onClick={() => { planner.deleteTrip(active.id); toast({ title: "Trip deleted" }); }} className={buttonClasses("ghost", "sm", "text-canyon-600")}>Delete</button>
          ) : null}
        </div>
      </div>

      {/* Totals */}
      <div className="mb-6 flex flex-wrap gap-4 rounded-2xl border border-border bg-surface p-4">
        <Stat label="Stops" value={`${active.stops.length}`} />
        <Stat label="Total distance" value={route ? formatDistanceKm(route.distanceKm) : "--"} />
        <Stat label="Driving time" value={route ? formatDuration(route.durationMin) : "--"} />
        {route?.estimated ? <Badge tone="warn">Estimated (live routing unavailable)</Badge> : null}
        {routeLoading ? <span className="self-center text-sm text-ink-faint">Calculating route...</span> : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(340px,42%)]">
        {/* Stops + add + suggestions */}
        <div>
          {/* Add a park */}
          <div className="relative mb-4">
            <input
              value={addQuery}
              onChange={(e) => setAddQuery(e.target.value)}
              placeholder="Add a park to your trip..."
              className="h-11 w-full rounded-full border border-border bg-surface px-4 text-sm outline-none focus:border-primary"
            />
            {addMatches.length > 0 ? (
              <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-border bg-surface shadow-lift">
                {addMatches.map((p) => (
                  <button
                    key={p.parkCode}
                    onClick={() => { planner.addStop(p.parkCode); setAddQuery(""); }}
                    className="block w-full px-4 py-2.5 text-left text-sm hover:bg-surface-2"
                  >
                    {p.fullName} <span className="text-ink-faint">· {stateNames(p.states)}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {active.stops.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center">
              <p className="text-3xl">🧳</p>
              <p className="mt-2 font-display text-lg text-ink">Your trip is empty</p>
              <p className="mt-1 text-sm text-ink-soft">Search above, or browse the Atlas and tap &ldquo;Add to trip.&rdquo;</p>
              <Link href="/parks" className={buttonClasses("outline", "sm", "mt-4")}>Browse parks</Link>
            </div>
          ) : (
            <ol className="space-y-3">
              {active.stops.map((stop, i) => {
                const park = byCode.get(stop.parkCode);
                if (!park) return null;
                const leg = route?.legs?.[i]; // leg i = travel from stop i to i+1
                const unrealistic = leg && (leg.distanceKm > 800 || leg.durationMin > 8 * 60);
                return (
                  <li key={stop.parkCode}>
                    <div
                      draggable
                      onDragStart={() => (dragIndex.current = i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => onDrop(i)}
                      className="rounded-2xl border border-border bg-surface p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="grid h-7 w-7 shrink-0 cursor-grab place-items-center rounded-full bg-primary text-sm font-semibold text-primary-ink" title="Drag to reorder">
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link href={`/parks/${park.parkCode}`} className="font-display text-lg font-semibold text-ink hover:underline">
                                {park.fullName}
                              </Link>
                              <p className="text-xs text-ink-faint">{stateNames(park.states)}</p>
                            </div>
                            <button onClick={() => planner.removeStop(stop.parkCode, active.id)} className="text-sm text-ink-faint hover:text-canyon-600" aria-label={`Remove ${park.fullName}`}>Remove</button>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-3">
                            <label className="text-xs text-ink-soft">
                              Date{" "}
                              <input
                                type="date"
                                value={stop.date ?? ""}
                                onChange={(e) => planner.setStop(active.id, stop.parkCode, { date: e.target.value })}
                                className="ml-1 rounded-lg border border-border bg-bg px-2 py-1 text-sm"
                              />
                            </label>
                            <label className="text-xs text-ink-soft">
                              Days{" "}
                              <input
                                type="number"
                                min={1}
                                max={30}
                                value={stop.days ?? ""}
                                placeholder={`${suggestedDays(park.unitType)}`}
                                onChange={(e) => planner.setStop(active.id, stop.parkCode, { days: parseInt(e.target.value, 10) || undefined })}
                                className="ml-1 w-16 rounded-lg border border-border bg-bg px-2 py-1 text-sm"
                              />
                            </label>
                            <StopWeather parkCode={park.parkCode} date={stop.date} />
                          </div>
                        </div>
                      </div>
                    </div>
                    {leg ? (
                      <div className={cn("flex items-center gap-2 px-4 py-1.5 text-xs", unrealistic ? "text-canyon-600" : "text-ink-faint")}>
                        <span>↓ {formatDistanceKm(leg.distanceKm)} · {formatDuration(leg.durationMin)} drive</span>
                        {unrealistic ? <Badge tone="bad">Long leg, consider a stop</Badge> : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}

          {/* Gap suggestions */}
          {gaps.length > 0 ? (
            <div className="mt-8">
              <h2 className="mb-3 font-display text-xl font-semibold text-ink">Great additions on your route</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {gaps.map((p) => (
                  <div key={p.parkCode} className="rounded-xl border border-border bg-surface p-3">
                    <p className="text-sm font-medium text-ink">{p.fullName}</p>
                    <p className="mt-0.5 text-xs text-ink-faint">{p.unitType} · {stateNames(p.states)}</p>
                    <button onClick={() => planner.addStop(p.parkCode)} className={buttonClasses("outline", "sm", "mt-2 w-full")}>Add stop</button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Map */}
        <div>
          <div className="sticky top-20 h-[60vh] overflow-hidden rounded-2xl border border-border lg:h-[calc(100vh-7rem)]">
            <ParkMap
              parks={stopParks}
              routeGeometry={route?.geometry ?? null}
              fitOnLoad
              className="h-full w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-ink-faint">{label}</p>
      <p className="font-display text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}
