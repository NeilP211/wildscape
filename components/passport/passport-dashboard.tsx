"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePassport } from "@/lib/passport";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { stateName, stateNames } from "@/lib/us-states";
import { haversineKm, formatDistanceKm } from "@/lib/geo";
import { cn } from "@/lib/cn";
import type { Park } from "@/types/park";

const ParkMap = dynamic(() => import("@/components/map/park-map"), { ssr: false });

const UTAH_MIGHTY = ["arch", "brca", "cany", "care", "zion"];

function computeBadges(visited: Park[]): { name: string; emoji: string; earned: boolean; hint: string }[] {
  const codes = new Set(visited.map((p) => p.parkCode));
  const regionCount = (r: string) => visited.filter((p) => p.region === r).length;
  const hasPacific = visited.some((p) => p.region === "Pacific" || p.region === "Pacific Northwest");
  const hasEast = visited.some((p) => ["Northeast", "Mid-Atlantic", "Southeast"].includes(p.region));
  return [
    { name: "First Stamp", emoji: "📗", earned: visited.length >= 1, hint: "Mark your first park visited" },
    { name: "Trailblazer", emoji: "🥾", earned: visited.length >= 10, hint: "Visit 10 parks" },
    { name: "Centurion", emoji: "💯", earned: visited.length >= 25, hint: "Visit 25 parks" },
    { name: "Desert Wanderer", emoji: "🏜️", earned: regionCount("Southwest") >= 3, hint: "Visit 3 Southwest parks" },
    { name: "All 5 Utah Mighty", emoji: "🧗", earned: UTAH_MIGHTY.every((c) => codes.has(c)), hint: "Visit all 5 Utah national parks" },
    { name: "Mountaineer", emoji: "⛰️", earned: regionCount("Mountain West") >= 3, hint: "Visit 3 Mountain West parks" },
    { name: "Coast to Coast", emoji: "🌊", earned: hasPacific && hasEast, hint: "Visit a Pacific and an East-coast park" },
  ];
}

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-0.5" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          aria-checked={value === n}
          role="radio"
          className={cn("text-lg leading-none", n <= value ? "text-canyon-500" : "text-ink-faint/40")}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export function PassportDashboard({ parks }: { parks: Park[] }) {
  const { entries, setRating, setNotes, setVisitedDate, setStatus, remove } = usePassport();
  const byCode = useMemo(() => new Map(parks.map((p) => [p.parkCode, p])), [parks]);

  const visited = useMemo(
    () => Object.entries(entries).filter(([, e]) => e.status === "visited").map(([c]) => byCode.get(c)).filter((p): p is Park => !!p),
    [entries, byCode],
  );
  const wishlist = useMemo(
    () => Object.entries(entries).filter(([, e]) => e.status === "wishlist").map(([c]) => byCode.get(c)).filter((p): p is Park => !!p),
    [entries, byCode],
  );

  const statesCovered = useMemo(() => new Set(visited.flatMap((p) => p.states)).size, [visited]);
  const badges = useMemo(() => computeBadges(visited), [visited]);

  const byRegion = useMemo(() => {
    const m: Record<string, number> = {};
    visited.forEach((p) => (m[p.region] = (m[p.region] || 0) + 1));
    return Object.entries(m).map(([region, count]) => ({ region, count })).sort((a, b) => b.count - a.count);
  }, [visited]);

  const byType = useMemo(() => {
    const m: Record<string, number> = {};
    visited.forEach((p) => (m[p.unitType] = (m[p.unitType] || 0) + 1));
    return Object.entries(m).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count);
  }, [visited]);

  const overTime = useMemo(() => {
    const dated = visited
      .map((p) => entries[p.parkCode])
      .map((e) => (e.visitedDate ? e.visitedDate.slice(0, 7) : new Date(e.addedAt).toISOString().slice(0, 7)))
      .sort();
    const cum: Record<string, number> = {};
    let total = 0;
    for (const ym of dated) {
      total++;
      cum[ym] = total;
    }
    return Object.entries(cum).map(([month, count]) => ({ month, count }));
  }, [visited, entries]);

  const nextNearest = useMemo(() => {
    const withCoords = visited.filter((p) => p.lat != null);
    if (withCoords.length === 0) return null;
    const cx = withCoords.reduce((s, p) => s + p.lat!, 0) / withCoords.length;
    const cy = withCoords.reduce((s, p) => s + p.lng!, 0) / withCoords.length;
    const visitedCodes = new Set(visited.map((p) => p.parkCode));
    return parks
      .filter((p) => p.lat != null && !visitedCodes.has(p.parkCode) && p.unitType === "National Park")
      .map((p) => ({ p, d: haversineKm({ lat: cx, lng: cy }, { lat: p.lat!, lng: p.lng! }) }))
      .sort((a, b) => a.d - b.d)[0] ?? null;
  }, [visited, parks]);

  if (visited.length === 0 && wishlist.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <p className="text-5xl">📔</p>
        <h1 className="mt-4 font-display text-3xl font-semibold text-ink">Your Parks Passport</h1>
        <p className="mx-auto mt-2 max-w-md text-ink-soft">
          Mark parks as visited or add them to your wishlist to start filling your passport, earn badges, and watch your personal map grow.
        </p>
        <Link href="/parks" className={buttonClasses("primary", "md", "mt-6")}>Explore parks</Link>
      </div>
    );
  }

  const mapParks = [...visited, ...wishlist];

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-4xl font-semibold text-ink">Your Parks Passport</h1>

      {/* Stat tiles */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Visited" value={visited.length} />
        <StatTile label="States & territories" value={statesCovered} />
        <StatTile label="On your wishlist" value={wishlist.length} />
        <StatTile label="Badges earned" value={badges.filter((b) => b.earned).length} />
      </div>

      {/* Badges */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-2xl font-semibold text-ink">Badges</h2>
        <div className="flex flex-wrap gap-3">
          {badges.map((b) => (
            <div
              key={b.name}
              title={b.hint}
              className={cn(
                "flex items-center gap-2 rounded-full border px-4 py-2 text-sm",
                b.earned ? "border-primary bg-pine-50 text-pine-800 dark:bg-pine-900 dark:text-pine-100" : "border-border bg-surface text-ink-faint opacity-70",
              )}
            >
              <span className="text-lg">{b.emoji}</span>
              <span className="font-medium">{b.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Map + next nearest */}
      <section className="mt-8 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="h-80 overflow-hidden rounded-2xl border border-border">
          {mapParks.some((p) => p.lat != null) ? (
            <ParkMap parks={mapParks} fitOnLoad className="h-full w-full" />
          ) : (
            <div className="grid h-full place-items-center text-ink-faint">No mapped parks yet</div>
          )}
        </div>
        <div className="space-y-4">
          {nextNearest ? (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-sm font-medium text-ink-soft">Next nearest unvisited park</p>
              <Link href={`/parks/${nextNearest.p.parkCode}`} className="mt-1 block font-display text-xl font-semibold text-ink hover:underline">
                {nextNearest.p.fullName}
              </Link>
              <p className="text-sm text-ink-faint">{stateNames(nextNearest.p.states)} · {formatDistanceKm(nextNearest.d)} from your travels</p>
            </div>
          ) : null}
          {overTime.length > 1 ? (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <p className="mb-2 text-sm font-medium text-ink-soft">Parks visited over time</p>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={overTime} margin={{ top: 4, right: 8, bottom: 0, left: -28 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-c)" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--ink-faint)" }} tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "var(--ink-faint)" }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border-c)", borderRadius: 12, fontSize: 12 }} />
                    <Line type="monotone" dataKey="count" stroke="#226845" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Charts */}
      {visited.length > 0 ? (
        <section className="mt-8 grid gap-5 md:grid-cols-2">
          <ChartCard title="By region">
            <BarChart data={byRegion} layout="vertical" margin={{ left: 20, right: 12 }}>
              <XAxis type="number" allowDecimals={false} hide />
              <YAxis type="category" dataKey="region" width={110} tick={{ fontSize: 11, fill: "var(--ink-soft)" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border-c)", borderRadius: 12, fontSize: 12 }} cursor={{ fill: "var(--surface-2)" }} />
              <Bar dataKey="count" fill="#2f8456" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ChartCard>
          <ChartCard title="By unit type">
            <BarChart data={byType} layout="vertical" margin={{ left: 20, right: 12 }}>
              <XAxis type="number" allowDecimals={false} hide />
              <YAxis type="category" dataKey="type" width={110} tick={{ fontSize: 11, fill: "var(--ink-soft)" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border-c)", borderRadius: 12, fontSize: 12 }} cursor={{ fill: "var(--surface-2)" }} />
              <Bar dataKey="count" fill="#c75d2c" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ChartCard>
        </section>
      ) : null}

      {/* Lists */}
      {visited.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-2xl font-semibold text-ink">Visited</h2>
          <div className="space-y-3">
            {visited.map((p) => {
              const e = entries[p.parkCode];
              return (
                <div key={p.parkCode} className="rounded-2xl border border-border bg-surface p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/parks/${p.parkCode}`} className="font-display text-lg font-semibold text-ink hover:underline">{p.fullName}</Link>
                    <div className="flex items-center gap-3">
                      <StarRating value={e.rating ?? 0} onChange={(v) => setRating(p.parkCode, v)} />
                      <input type="date" value={e.visitedDate ?? ""} onChange={(ev) => setVisitedDate(p.parkCode, ev.target.value)} className="rounded-lg border border-border bg-bg px-2 py-1 text-xs" />
                      <button onClick={() => remove(p.parkCode)} className="text-xs text-ink-faint hover:text-canyon-600">Remove</button>
                    </div>
                  </div>
                  <textarea
                    value={e.notes ?? ""}
                    onChange={(ev) => setNotes(p.parkCode, ev.target.value)}
                    placeholder="Add a note about your visit..."
                    rows={2}
                    className="mt-2 w-full resize-y rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {wishlist.length > 0 ? (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-2xl font-semibold text-ink">Wishlist</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((p) => (
              <div key={p.parkCode} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3">
                <Link href={`/parks/${p.parkCode}`} className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{p.fullName}</p>
                  <p className="truncate text-xs text-ink-faint">{stateName(p.states[0] ?? "")}</p>
                </Link>
                <button onClick={() => setStatus(p.parkCode, "visited")} className={buttonClasses("outline", "sm")}>Visited</button>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="font-display text-4xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-sm text-ink-soft">{label}</p>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactElement }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="mb-2 text-sm font-medium text-ink-soft">{title}</p>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </div>
  );
}
