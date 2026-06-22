import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden="true" />;
}

/** A labeled loading block for sections that load independently. */
export function SkeletonBlock({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div className={cn("space-y-3", className)} role="status" aria-busy="true">
      {label ? <span className="sr-only">{label}</span> : null}
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}
