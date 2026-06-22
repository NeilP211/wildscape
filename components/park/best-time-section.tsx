"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { bestTime } from "@/lib/season";
import { SectionCard } from "./section";
import type { Park } from "@/types/park";

export function BestTimeSection({ park }: { park: Park }) {
  const { months, recommendation, peakMonths } = bestTime(park);
  const peak = new Set(peakMonths);

  return (
    <SectionCard
      title="Best time to visit"
      id="best-time"
      subtitle="A seasonal suitability estimate from regional climate patterns."
    >
      <div className="rounded-2xl border border-border bg-surface p-5">
        <p className="text-ink-soft">{recommendation}</p>
        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={months} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--ink-faint)" }} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--ink-faint)" }} />
              <Tooltip
                cursor={{ fill: "var(--surface-2)" }}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border-c)",
                  borderRadius: 12,
                  fontSize: 12,
                  color: "var(--ink)",
                }}
                formatter={(v) => [`${v}/100`, "Suitability"]}
              />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {months.map((m) => (
                  <Cell
                    key={m.month}
                    fill={m.current ? "#c75d2c" : peak.has(m.month) ? "#2f8456" : "#9ec7ad"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-ink-faint">
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-pine-500" /> Peak months</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-canyon-500" /> This month</span>
        </div>
      </div>
    </SectionCard>
  );
}
