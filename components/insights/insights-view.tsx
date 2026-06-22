"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { VISITATION } from "@/lib/visitation";
import { stateNames } from "@/lib/us-states";
import { cn } from "@/lib/cn";
import type { Park } from "@/types/park";

function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return `${n}`;
}

const TT = {
  contentStyle: { background: "var(--surface)", border: "1px solid var(--border-c)", borderRadius: 12, fontSize: 12, color: "var(--ink)" },
  cursor: { fill: "var(--surface-2)" },
} as const;

export function InsightsView({ parks }: { parks: Park[] }) {
  const byCode = useMemo(() => new Map(parks.map((p) => [p.parkCode, p])), [parks]);
  const [order, setOrder] = useState<"busiest" | "quietest">("busiest");

  const sortedVisits = useMemo(
    () => [...VISITATION].sort((a, b) => b.recreationVisits - a.recreationVisits),
    [],
  );

  const chartData = useMemo(() => {
    const list = order === "busiest" ? sortedVisits.slice(0, 12) : [...sortedVisits].reverse().slice(0, 12);
    return list.map((v) => ({ code: v.parkCode, name: v.name.replace(/ National.*/, ""), visits: v.recreationVisits }));
  }, [sortedVisits, order]);

  const beatCrowds = useMemo(
    () => [...sortedVisits].reverse().filter((v) => byCode.has(v.parkCode)).slice(0, 6),
    [sortedVisits, byCode],
  );

  const byRegion = useMemo(() => {
    const m: Record<string, number> = {};
    for (const v of VISITATION) {
      const p = byCode.get(v.parkCode);
      const region = p?.region ?? "Other";
      m[region] = (m[region] || 0) + v.recreationVisits;
    }
    return Object.entries(m).map(([region, visits]) => ({ region, visits })).sort((a, b) => b.visits - a.visits);
  }, [byCode]);

  const byType = useMemo(() => {
    const m: Record<string, number> = {};
    parks.forEach((p) => (m[p.unitType] = (m[p.unitType] || 0) + 1));
    return Object.entries(m).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count);
  }, [parks]);

  const fees = useMemo(() => {
    const m: Record<string, number> = {};
    for (const p of parks) {
      if (p.isFeeFree || p.entranceFees.length === 0) continue;
      const cost = Math.round(parseFloat(p.entranceFees[0].cost));
      if (!Number.isFinite(cost) || cost <= 0) continue;
      const key = `$${cost}`;
      m[key] = (m[key] || 0) + 1;
    }
    return Object.entries(m).map(([fee, count]) => ({ fee, count })).sort((a, b) => parseInt(a.fee.slice(1)) - parseInt(b.fee.slice(1)));
  }, [parks]);

  return (
    <div className="container-page py-8">
      <header className="mb-8 max-w-2xl">
        <h1 className="font-display text-4xl font-semibold text-ink">Insights</h1>
        <p className="mt-2 text-ink-soft">
          Interactive views built from real NPS visitation and the live catalog. Hover any chart for details.
        </p>
      </header>

      {/* Busiest / quietest */}
      <section className="mb-10 rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">
            {order === "busiest" ? "Busiest parks" : "Quietest parks"}
          </h2>
          <div className="flex rounded-full border border-border p-0.5 text-sm">
            {(["busiest", "quietest"] as const).map((o) => (
              <button key={o} onClick={() => setOrder(o)} className={cn("rounded-full px-3 py-1 capitalize", order === o ? "bg-primary text-primary-ink" : "text-ink-soft")}>
                {o}
              </button>
            ))}
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 30, right: 20 }}>
              <XAxis type="number" tickFormatter={compact} tick={{ fontSize: 11, fill: "var(--ink-faint)" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
              <Tooltip {...TT} formatter={(v) => [Number(v).toLocaleString(), "Recreation visits"]} />
              <Bar dataKey="visits" radius={[0, 6, 6, 0]}>
                {chartData.map((d) => (
                  <Cell key={d.code} fill={order === "busiest" ? "#c75d2c" : "#2f8456"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Beat the crowds */}
      <section className="mb-10">
        <h2 className="mb-1 font-display text-2xl font-semibold text-ink">Beat the crowds</h2>
        <p className="mb-4 text-sm text-ink-soft">Stunning national parks with the lowest visitation, your ticket to solitude.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {beatCrowds.map((v) => {
            const p = byCode.get(v.parkCode)!;
            return (
              <Link key={v.parkCode} href={`/parks/${v.parkCode}`} className="rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary">
                <p className="font-display text-base font-semibold text-ink">{p.fullName}</p>
                <p className="mt-0.5 text-xs text-ink-faint">{stateNames(p.states)}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge tone="good">{compact(v.recreationVisits)} visits/yr</Badge>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Region + type */}
      <section className="mb-10 grid gap-5 md:grid-cols-2">
        <Card title="Total visits by region">
          <BarChart data={byRegion} layout="vertical" margin={{ left: 10, right: 16 }}>
            <XAxis type="number" tickFormatter={compact} hide />
            <YAxis type="category" dataKey="region" width={120} tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
            <Tooltip {...TT} formatter={(v) => [Number(v).toLocaleString(), "Visits"]} />
            <Bar dataKey="visits" fill="#2f8456" radius={[0, 6, 6, 0]} />
          </BarChart>
        </Card>
        <Card title="Catalog by unit type">
          <BarChart data={byType} layout="vertical" margin={{ left: 10, right: 16 }}>
            <XAxis type="number" allowDecimals={false} hide />
            <YAxis type="category" dataKey="type" width={120} tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
            <Tooltip {...TT} formatter={(v) => [v, "Units"]} />
            <Bar dataKey="count" fill="#c75d2c" radius={[0, 6, 6, 0]} />
          </BarChart>
        </Card>
      </section>

      {/* Fees */}
      <section className="mb-10">
        <Card title="Entrance fee distribution">
          {fees.length > 0 ? (
            <BarChart data={fees} margin={{ left: -20, right: 8 }}>
              <XAxis dataKey="fee" tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--ink-faint)" }} axisLine={false} tickLine={false} />
              <Tooltip {...TT} formatter={(v) => [v, "Parks"]} />
              <Bar dataKey="count" fill="#226845" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <div className="grid h-full place-items-center text-sm text-ink-faint">
              Fee data loads with the full NPS catalog (run the ingest with a key).
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactElement }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="mb-3 text-sm font-medium text-ink-soft">{title}</p>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </div>
  );
}
