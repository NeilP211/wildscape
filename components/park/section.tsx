import { cn } from "@/lib/cn";
import { relativeFromIso } from "@/lib/format";

export function SectionCard({
  id,
  title,
  subtitle,
  action,
  className,
  children,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24", className)}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink md:text-3xl">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-ink-soft">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A small freshness + attribution line that also surfaces degraded states. */
export function SourceNote({
  status,
  fetchedAt,
  attribution,
  note,
}: {
  status?: string;
  fetchedAt?: string;
  attribution?: string;
  note?: string;
}) {
  const tone =
    status === "fallback" || status === "error"
      ? "text-canyon-600"
      : status === "disabled" || status === "cached"
        ? "text-sand-700 dark:text-sand-300"
        : "text-ink-faint";

  return (
    <p className={cn("mt-3 text-xs", tone)}>
      {status === "cached" ? "Showing cached data. " : null}
      {note ? `${note} ` : null}
      {attribution ? <span className="text-ink-faint">{attribution}. </span> : null}
      {status === "live" && fetchedAt ? (
        <span className="text-ink-faint">Updated {relativeFromIso(fetchedAt)}.</span>
      ) : null}
    </p>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-surface-2/50 p-6 text-center text-sm text-ink-soft">
      {children}
    </div>
  );
}
