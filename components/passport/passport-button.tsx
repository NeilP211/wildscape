"use client";

import { useEffect, useRef, useState } from "react";
import { usePassport, type PassportStatus } from "@/lib/passport";
import { useToast } from "@/components/ui/toast";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const LABEL: Record<PassportStatus, string> = { visited: "✓ Visited", wishlist: "★ Wishlist" };

export function PassportButton({
  parkCode,
  parkName,
  className,
}: {
  parkCode: string;
  parkName: string;
  className?: string;
}) {
  const { get, setStatus, remove } = usePassport();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const entry = get(parkCode);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const choose = (status: PassportStatus) => {
    setStatus(parkCode, status);
    setOpen(false);
    toast({ title: `${parkName} ${status === "visited" ? "marked visited" : "added to wishlist"}`, tone: "success" });
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={buttonClasses(entry ? "secondary" : "primary", "md")}
      >
        {entry ? LABEL[entry.status] : "Add to passport"}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 z-30 mt-2 w-44 rounded-xl border border-border bg-surface p-1 shadow-lift">
          <button role="menuitem" onClick={() => choose("visited")} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-2">
            ✓ Mark visited
          </button>
          <button role="menuitem" onClick={() => choose("wishlist")} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-2">
            ★ Add to wishlist
          </button>
          {entry ? (
            <button
              role="menuitem"
              onClick={() => {
                remove(parkCode);
                setOpen(false);
                toast({ title: `Removed ${parkName} from your passport` });
              }}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm text-canyon-600 hover:bg-surface-2"
            >
              Remove
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
