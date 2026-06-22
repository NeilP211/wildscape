"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/client";
import { stateNames } from "@/lib/us-states";
import { cn } from "@/lib/cn";
import type { Park } from "@/types/park";

const PAGES = [
  { label: "Park Atlas", href: "/parks", hint: "Browse & filter" },
  { label: "Interactive Map", href: "/map", hint: "Clustered map" },
  { label: "Smart Finder", href: "/finder", hint: "Ranked picks" },
  { label: "Trip Planner", href: "/trip", hint: "Build a route" },
  { label: "Insights", href: "/insights", hint: "Data & charts" },
  { label: "Parks Passport", href: "/passport", hint: "Your visits" },
];

interface Item {
  label: string;
  href: string;
  hint: string;
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data } = useQuery({
    queryKey: ["parks-catalog"],
    queryFn: () => fetchJson<{ parks: Park[] }>("/api/parks"),
    staleTime: Infinity,
    enabled: open,
  });

  // Global shortcut.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Reset transient palette state each time it opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery("");
    setActive(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const q = query.trim().toLowerCase();
    const pages = PAGES.filter((p) => !q || p.label.toLowerCase().includes(q));
    const parks = q
      ? (data?.parks ?? [])
          .filter((p) => p.fullName.toLowerCase().includes(q) || p.states.some((s) => stateNames([s]).toLowerCase().includes(q)))
          .slice(0, 8)
          .map((p) => ({ label: p.fullName, href: `/parks/${p.parkCode}`, hint: stateNames(p.states) }))
      : [];
    return [...pages, ...parks];
  }, [query, data]);

  if (!open) return null;

  const go = (item: Item) => {
    setOpen(false);
    router.push(item.href);
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-start justify-center bg-black/40 p-4 pt-[12vh]"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === "Enter" && items[active]) { e.preventDefault(); go(items[active]); }
          }}
          placeholder="Search parks and pages..."
          aria-label="Search parks and pages"
          className="w-full border-b border-border bg-transparent px-4 py-3.5 text-sm outline-none"
        />
        <ul className="max-h-80 overflow-auto p-2">
          {items.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-ink-faint">No matches</li>
          ) : (
            items.map((item, i) => (
              <li key={item.href}>
                <button
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(item)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm",
                    i === active ? "bg-surface-2 text-ink" : "text-ink-soft",
                  )}
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="text-xs text-ink-faint">{item.hint}</span>
                </button>
              </li>
            ))
          )}
        </ul>
        <div className="border-t border-border px-4 py-2 text-xs text-ink-faint">
          <kbd className="rounded bg-surface-2 px-1.5 py-0.5">↑↓</kbd> navigate ·{" "}
          <kbd className="rounded bg-surface-2 px-1.5 py-0.5">↵</kbd> open ·{" "}
          <kbd className="rounded bg-surface-2 px-1.5 py-0.5">esc</kbd> close
        </div>
      </div>
    </div>
  );
}
