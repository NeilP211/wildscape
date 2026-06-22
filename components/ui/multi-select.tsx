"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  searchable = false,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  searchable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const toggle = (opt: string) => {
    onChange(selected.includes(opt) ? selected.filter((s) => s !== opt) : [...selected, opt]);
  };

  const filtered = q
    ? options.filter((o) => o.toLowerCase().includes(q.toLowerCase()))
    : options;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
          selected.length
            ? "border-primary bg-pine-50 text-pine-800 dark:bg-pine-900 dark:text-pine-100"
            : "border-border bg-surface text-ink-soft hover:text-ink",
        )}
      >
        {label}
        {selected.length ? (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-primary-ink">
            {selected.length}
          </span>
        ) : (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {open ? (
        <div className="absolute z-30 mt-2 max-h-80 w-64 overflow-auto rounded-2xl border border-border bg-surface p-2 shadow-lift">
          {searchable ? (
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}`}
              className="mb-2 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none"
            />
          ) : null}
          {selected.length ? (
            <button
              type="button"
              onClick={() => onChange([])}
              className="mb-1 w-full rounded-lg px-3 py-1.5 text-left text-xs text-ink-faint hover:bg-surface-2"
            >
              Clear {selected.length} selected
            </button>
          ) : null}
          {filtered.map((opt) => (
            <label
              key={opt}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface-2"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={() => toggle(opt)}
                className="accent-[var(--primary)]"
              />
              <span className="truncate">{opt}</span>
            </label>
          ))}
          {filtered.length === 0 ? (
            <p className="px-3 py-2 text-sm text-ink-faint">No matches</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
