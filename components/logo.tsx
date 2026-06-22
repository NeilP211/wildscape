import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2", className)}
      aria-label="Wildscape home"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-ink shadow-soft transition-transform group-hover:-translate-y-0.5">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 19l5.5-9 3.5 5.5L15 11l6 8H3z"
            fill="currentColor"
            opacity="0.9"
          />
          <circle cx="17.5" cy="6.5" r="2.2" fill="currentColor" />
        </svg>
      </span>
      <span className="font-display text-xl font-semibold tracking-tight text-ink">
        Wildscape
      </span>
    </Link>
  );
}
