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
        "poster poster-hover group block overflow-hidden rounded-sm bg-surface",
        active ? "ring-2 ring-accent ring-offset-2 ring-offset-bg" : "",
      )}
    >
      <div className="relative aspect-[3/2] overflow-hidden border-b-2 border-ink">
        <SmartImage
          src={park.images[0]?.url}
          alt={park.images[0]?.altText || park.fullName}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-0 top-0 flex flex-wrap gap-px">
          <Badge tone="primary" className="rounded-none">{park.unitType}</Badge>
          {park.isFeeFree ? <Badge tone="warn" className="rounded-none">Fee-free</Badge> : null}
        </div>
        {distanceLabel ? (
          <span className="absolute bottom-0 right-0 bg-ink px-2 py-0.5 font-display text-[11px] font-semibold uppercase tracking-wide text-bg">
            {distanceLabel}
          </span>
        ) : null}
      </div>
      <div className="p-3.5">
        <h3 className="line-clamp-2 font-display text-lg font-bold leading-tight text-ink">
          {park.fullName}
        </h3>
        <p className="eyebrow mt-1 text-[10px] text-ink-faint">
          {park.states.length === 1 ? stateName(park.states[0]) : park.states.join(" · ")}
        </p>
        {park.description ? (
          <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{park.description}</p>
        ) : null}
      </div>
    </Link>
  );
}
