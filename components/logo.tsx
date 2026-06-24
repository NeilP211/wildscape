import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-baseline gap-0.5", className)}
      aria-label="Wildscape home"
    >
      <span className="font-poster text-2xl uppercase tracking-wide text-ink">Wild</span>
      <span className="font-poster text-2xl uppercase tracking-wide text-accent">scape</span>
    </Link>
  );
}
