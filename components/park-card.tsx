"use client";

import Link from "next/link";
import { SmartImage } from "./ui/smart-image";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/cn";
import { stateName } from "@/lib/us-states";
import type { Park } from "@/types/park";

export function ParkCard({
  park,
  active = false,
  onHover,
  distanceLabel,
  priority,
}: {
  park: Park;
  active?: boolean;
  onHover?: (parkCode: string | null) => void;
  distanceLabel?: string;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/parks/${park.parkCode}`}
      onMouseEnter={() => onHover?.(park.parkCode)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(park.parkCode)}
      onBlur={() => onHover?.(null)}
      className={cn(
        "group block overflow-hidden rounded-2xl border bg-surface shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:-translate-y-1",
        active ? "border-accent ring-2 ring-accent/40" : "border-border",
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <SmartImage
          src={park.images[0]?.url}
          alt={park.images[0]?.altText || park.fullName}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone="primary">{park.unitType}</Badge>
          {park.isFeeFree ? <Badge tone="good">Fee-free</Badge> : null}
        </div>
        {distanceLabel ? (
          <span className="absolute bottom-3 right-3 rounded-full bg-bg/85 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur">
            {distanceLabel}
          </span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-ink">
          {park.fullName}
        </h3>
        <p className="mt-1 text-sm text-ink-faint">
          {park.states.length === 1 ? stateName(park.states[0]) : park.states.join(", ")}
        </p>
        {park.description ? (
          <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{park.description}</p>
        ) : null}
        {park.activities.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {park.activities.slice(0, 3).map((a) => (
              <Badge key={a} tone="neutral">
                {a}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
