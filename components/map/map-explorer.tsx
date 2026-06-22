"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MultiSelect } from "@/components/ui/multi-select";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { useGeolocation } from "@/lib/use-geolocation";
import { haversineKm, formatDistanceKm, formatDuration } from "@/lib/geo";
import { stateNames } from "@/lib/us-states";
import { cn } from "@/lib/cn";
import type { MapView } from "@/components/map/park-map";
import type { Park } from "@/types/park";

const ParkMap = dynamic(() => import("@/components/map/park-map"), { ssr: false });

interface MatrixResult {
  durationsMin: number[][];
  estimated: boolean;
}

export function MapExplorer({ parks, unitTypes }: { parks: Park[]; unitTypes: string[] }) {
  const params = useSearchParams();
  const geo = useGeolocation();

  const initialView = useMemo<MapView | null>(() => {
    const lat = parseFloat(params.get("lat") ?? "");
    const lng = parseFloat(params.get("lng") ?? "");
    const zoom = parseFloat(params.get("z") ?? "");
    if (Number.isFinite(lat) && Number.isFinite(lng) && Number.isFinite(zoom)) return { lat, lng, zoom };
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [types, setTypes] = useState<string[]>(() => {
    const t = params.get("types");
    return t ? t.split(",").filter(Boolean) : [];
  });
  const [maxHours, setMaxHours] = useState(0);
  const [preview, setPreview] = useState<Park | null>(null);
  const [driveTimes, setDriveTimes] = useState<Record<string, number> | null>(null);
  const [driveLoading, setDriveLoading] = useState(false);
  const viewRef = useRef<MapView | null>(initialView);

  const byCode = useMemo(() => new Map(parks.map((p) => [p.parkCode, p])), [parks]);
  const useNearMe = geo.status === "granted" && geo.coords;

  // Compute drive times via OSRM when near-me + a drive limit is active.
  useEffect(() => {
    if (!useNearMe || maxHours === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDriveTimes(null);
      return;
    }
    const origin = geo.coords!;
    const candidates = parks
      .filter((p) => p.lat != null && p.lng != null)
      .map((p) => ({ p, d: haversineKm(origin, { lat: p.lat!, lng: p.lng! }) }))
      .filter((x) => x.d <= maxHours * 115)
      .sort((a, b) => a.d - b.d)
      .slice(0, 45)
      .map((x) => x.p);

    if (candidates.length === 0) {
      setDriveTimes({});
      return;
    }
    let cancelled = false;
    setDriveLoading(true);
    const coords = [origin, ...candidates.map((p) => ({ lat: p.lat!, lng: p.lng! }))];
    fetch("/api/matrix", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coords }),
    })
      .then((r) => r.json() as Promise<MatrixResult>)
      .then((m) => {
        if (cancelled) return;
        const row = m.durationsMin?.[0] ?? [];
        const out: Record<string, number> = {};
        candidates.forEach((p, i) => {
          const mins = row[i + 1];
          if (Number.isFinite(mins)) out[p.parkCode] = mins;
        });
        setDriveTimes(out);
      })
      .catch(() => !cancelled && setDriveTimes({}))
      .finally(() => !cancelled && setDriveLoading(false));
    return () => {
      cancelled = true;
    };
  }, [useNearMe, maxHours, geo.coords, parks]);

  const filtered = useMemo(() => {
    const typeSet = new Set(types);
    return parks.filter((p) => {
      if (typeSet.size && !typeSet.has(p.unitType)) return false;
      if (driveTimes && maxHours > 0) {
        const t = driveTimes[p.parkCode];
        if (t == null || t > maxHours * 60) return false;
      }
      return true;
    });
  }, [parks, types, driveTimes, maxHours]);

  // Sync filters + view to the URL (replace, no history spam).
  const syncUrl = useCallback(() => {
    const sp = new URLSearchParams();
    const v = viewRef.current;
    if (v) {
      sp.set("lat", v.lat.toFixed(4));
      sp.set("lng", v.lng.toFixed(4));
      sp.set("z", v.zoom.toFixed(2));
    }
    if (types.length) sp.set("types", types.join(","));
    window.history.replaceState(null, "", `?${sp.toString()}`);
  }, [types]);

  useEffect(() => {
    syncUrl();
  }, [syncUrl]);

  const onViewChange = useCallback((v: MapView) => {
    viewRef.current = v;
    syncUrl();
  }, [syncUrl]);

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full">
      <ParkMap
        parks={filtered}
        activeParkCode={preview?.parkCode ?? null}
        onSelectPark={(code) => setPreview(byCode.get(code) ?? null)}
        onViewChange={onViewChange}
        initialView={initialView}
        fitOnLoad={!initialView}
        className="h-full w-full"
      />

      {/* Control panel */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3 md:max-w-sm">
        <div className="pointer-events-auto rounded-2xl border border-border bg-bg/90 p-3 shadow-lift backdrop-blur">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink">{filtered.length} units shown</p>
            {(types.length > 0 || maxHours > 0) ? (
              <button
                onClick={() => { setTypes([]); setMaxHours(0); }}
                className="text-xs text-ink-faint hover:text-ink"
              >
                Reset
              </button>
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <MultiSelect label="Type" options={unitTypes} selected={types} onChange={setTypes} />
            <button
              type="button"
              onClick={() => (useNearMe ? (geo.clear(), setMaxHours(0)) : geo.request())}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium",
                useNearMe ? "border-accent bg-canyon-300/20 text-canyon-700 dark:text-canyon-300" : "border-border bg-surface text-ink-soft hover:text-ink",
              )}
            >
              {geo.status === "loading" ? "Locating..." : useNearMe ? "Near me: on" : "Near me"}
            </button>
          </div>
          {useNearMe ? (
            <div className="mt-3">
              <label className="flex items-center justify-between text-xs text-ink-soft">
                <span>Within drive time</span>
                <span className="font-semibold text-ink">{maxHours === 0 ? "Any" : `${maxHours}h`}</span>
              </label>
              <input
                type="range"
                min={0}
                max={12}
                step={1}
                value={maxHours}
                onChange={(e) => setMaxHours(parseInt(e.target.value, 10))}
                className="mt-1 w-full accent-[var(--primary)]"
                aria-label="Maximum drive time in hours"
              />
              {driveLoading ? <p className="text-xs text-ink-faint">Computing drive times...</p> : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Preview card */}
      {preview ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3 md:right-3 md:left-auto md:max-w-sm">
          <div className="pointer-events-auto overflow-hidden rounded-2xl border border-border bg-surface shadow-lift">
            <div className="relative aspect-[16/9]">
              <SmartImage src={preview.images[0]?.url} alt={preview.fullName} fill sizes="384px" className="object-cover" />
              <button
                onClick={() => setPreview(null)}
                className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-black/50 text-white"
                aria-label="Close preview"
              >
                ×
              </button>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2">
                <Badge tone="primary">{preview.unitType}</Badge>
                {driveTimes?.[preview.parkCode] != null ? (
                  <span className="text-xs text-ink-faint">{formatDuration(driveTimes[preview.parkCode])} drive</span>
                ) : useNearMe && preview.lat != null ? (
                  <span className="text-xs text-ink-faint">
                    {formatDistanceKm(haversineKm(geo.coords!, { lat: preview.lat, lng: preview.lng! }))}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">{preview.fullName}</h3>
              <p className="text-sm text-ink-faint">{stateNames(preview.states)}</p>
              <div className="mt-3 flex gap-2">
                <Link href={`/parks/${preview.parkCode}`} className={buttonClasses("primary", "sm")}>View details</Link>
                <Link href={`/trip?add=${preview.parkCode}`} className={buttonClasses("outline", "sm")}>Add to trip</Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
