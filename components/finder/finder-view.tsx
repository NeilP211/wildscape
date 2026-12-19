"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MultiSelect } from "@/components/ui/multi-select";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { useGeolocation } from "@/lib/use-geolocation";
import { scoreParks, type CrowdTolerance, type FinderCriteria, type RankedPark } from "@/lib/scoring";
import { haversineKm } from "@/lib/geo";
import { MONTHS } from "@/lib/season";
import { stateNames } from "@/lib/us-states";
import { crowdLevel } from "@/lib/visitation";
import { cn } from "@/lib/cn";
import type { Park } from "@/types/park";

const BARS: { key: keyof RankedPark["breakdown"]; label: string }[] = [
  { key: "distance", label: "Distance" },
  { key: "activities", label: "Activities" },
  { key: "season", label: "Season" },
  { key: "region", label: "Scenery" },
  { key: "crowd", label: "Crowds" },
];

const subscribeNever = () => () => {};

/** The visitor's current month, or null while hydrating: this page is
 *  prerendered at build time, so the server cannot know the visitor's month. */
function useCurrentMonth(): number | null {
  return useSyncExternalStore(subscribeNever, () => new Date().getMonth(), () => null);
}

function ResultCard({
  r,
  selected,
  onToggle,
}: {
  r: RankedPark;
  selected: boolean;
  onToggle: () => void;
}) {
  const [open, setOpen] = useState(false);
  const cl = crowdLevel(r.park.parkCode);
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-ink">
          <span className="font-display text-lg font-semibold">{r.score}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link href={`/parks/${r.park.parkCode}`} className="font-display text-lg font-semibold text-ink hover:underline">
              {r.park.fullName}
            </Link>
            <label className="flex shrink-0 items-center gap-1 text-xs text-ink-soft">
              <input type="checkbox" checked={selected} onChange={onToggle} className="accent-[var(--primary)]" />
              Compare
            </label>
          </div>
          <p className="text-xs text-ink-faint">{r.park.unitType} · {stateNames(r.park.states)}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {r.reasons.map((reason) => (
              <Badge key={reason} tone="neutral">{reason}</Badge>
            ))}
            {cl.level ? <Badge tone={cl.level === "low" ? "good" : cl.level === "very high" ? "bad" : "warn"}>{cl.level} traffic</Badge> : null}
          </div>
          <button onClick={() => setOpen((o) => !o)} className="mt-2 text-xs font-medium text-primary hover:underline">
            {open ? "Hide" : "Why this rank?"}
          </button>
          {open ? (
            <div className="mt-2 space-y-1.5">
              {BARS.map((b) => {
                const val = r.breakdown[b.key];
                if (val == null) return null;
                return (
                  <div key={b.key} className="flex items-center gap-2 text-xs">
                    <span className="w-16 text-ink-faint">{b.label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${val}%` }} />
                    </div>
                    <span className="w-8 text-right text-ink-soft">{val}</span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function FinderView({
  parks,
  activities,
  regions,
}: {
  parks: Park[];
  activities: string[];
  regions: string[];
}) {
  const geo = useGeolocation();
  const [maxDriveHours, setMaxDriveHours] = useState(0);
  const [acts, setActs] = useState<string[]>([]);
  const currentMonth = useCurrentMonth();
  const [pickedMonth, setMonth] = useState<number | null>(null);
  const month = pickedMonth ?? currentMonth ?? 0;
  const [regs, setRegs] = useState<string[]>([]);
  const [crowd, setCrowd] = useState<CrowdTolerance>("balanced");
  const [feeFree, setFeeFree] = useState(false);
  const [driveMinutes, setDriveMinutes] = useState<Record<string, number> | null>(null);
  const [compare, setCompare] = useState<string[]>([]);

  const origin = geo.status === "granted" ? geo.coords : null;

  // Refine drive times for nearest candidates via OSRM when an origin is set.
  useEffect(() => {
    if (!origin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDriveMinutes(null);
      return;
    }
    const candidates = parks
      .filter((p) => p.lat != null && p.lng != null)
      .map((p) => ({ p, d: haversineKm(origin, { lat: p.lat!, lng: p.lng! }) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 45)
      .map((x) => x.p);
    if (!candidates.length) return;
    let cancelled = false;
    fetch("/api/matrix", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coords: [origin, ...candidates.map((p) => ({ lat: p.lat!, lng: p.lng! }))] }),
    })
      .then((r) => r.json())
      .then((m) => {
        if (cancelled) return;
        const row = m.durationsMin?.[0] ?? [];
        const out: Record<string, number> = {};
        candidates.forEach((p, i) => {
          if (Number.isFinite(row[i + 1])) out[p.parkCode] = row[i + 1];
        });
        setDriveMinutes(out);
      })
      .catch(() => !cancelled && setDriveMinutes({}));
    return () => {
      cancelled = true;
    };
  }, [origin, parks]);

  const criteria: FinderCriteria = useMemo(
    () => ({ origin, maxDriveHours, activities: acts, month, regions: regs, crowdTolerance: crowd, feeFree }),
    [origin, maxDriveHours, acts, month, regs, crowd, feeFree],
  );
  const ranked = useMemo(() => scoreParks(parks, criteria, driveMinutes ?? undefined), [parks, criteria, driveMinutes]);

  const toggleCompare = (code: string) => {
    setCompare((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : prev.length >= 3 ? prev : [...prev, code],
    );
  };

  return (
    <div className="container-page py-8">
      <header className="mb-6 max-w-2xl">
        <h1 className="font-display text-4xl font-semibold text-ink">Smart Finder</h1>
        <p className="mt-2 text-ink-soft">
          A transparent, rule-based engine ranks parks for your trip. Every score shows its work, no AI guesswork.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Criteria */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border border-border bg-surface p-4 space-y-4">
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">Starting point</p>
              <button
                onClick={() => (origin ? geo.clear() : geo.request())}
                className={cn(
                  "h-10 w-full rounded-full border px-4 text-sm font-medium",
                  origin ? "border-accent bg-canyon-300/20 text-canyon-700 dark:text-canyon-300" : "border-border bg-bg text-ink-soft hover:text-ink",
                )}
              >
                {geo.status === "loading" ? "Locating..." : origin ? "Using your location" : "Use my location"}
              </button>
            </div>
            {origin ? (
              <div>
                <label className="flex items-center justify-between text-sm text-ink-soft">
                  <span>Max drive time</span>
                  <span className="font-semibold text-ink">{maxDriveHours === 0 ? "Any" : `${maxDriveHours}h`}</span>
                </label>
                <input type="range" min={0} max={16} value={maxDriveHours} onChange={(e) => setMaxDriveHours(+e.target.value)} className="mt-1 w-full accent-[var(--primary)]" />
              </div>
            ) : null}
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">When</p>
              <select value={month} onChange={(e) => setMonth(+e.target.value)} className="h-10 w-full rounded-full border border-border bg-bg px-3 text-sm">
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">Activities</p>
              <MultiSelect label="Choose activities" options={activities} selected={acts} onChange={setActs} searchable />
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">Scenery / region</p>
              <MultiSelect label="Choose regions" options={regions} selected={regs} onChange={setRegs} />
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">Crowd tolerance</p>
              <div className="flex rounded-full border border-border p-0.5">
                {(["quiet", "balanced", "iconic"] as CrowdTolerance[]).map((c) => (
                  <button key={c} onClick={() => setCrowd(c)} className={cn("flex-1 rounded-full py-1.5 text-sm capitalize", crowd === c ? "bg-primary text-primary-ink" : "text-ink-soft")}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" checked={feeFree} onChange={(e) => setFeeFree(e.target.checked)} className="accent-[var(--primary)]" />
              Fee-free parks only
            </label>
          </div>
        </aside>

        {/* Results */}
        <div>
          <p className="mb-4 text-sm text-ink-soft">{ranked.length} parks ranked for you</p>
          <div className="space-y-3">
            {ranked.slice(0, 36).map((r) => (
              <ResultCard key={r.park.parkCode} r={r} selected={compare.includes(r.park.parkCode)} onToggle={() => toggleCompare(r.park.parkCode)} />
            ))}
          </div>
        </div>
      </div>

      {/* Compare bar */}
      {compare.length >= 2 ? (
        <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
          <div className="flex items-center gap-3 rounded-full border border-border bg-surface px-4 py-2 shadow-lift">
            <span className="text-sm text-ink">{compare.length} selected</span>
            <Link href={`/compare?codes=${compare.join(",")}`} className={buttonClasses("primary", "sm")}>Compare</Link>
            <button onClick={() => setCompare([])} className="text-sm text-ink-faint hover:text-ink">Clear</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
