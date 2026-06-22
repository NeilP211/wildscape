"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { SectionCard } from "./section";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonClasses } from "@/components/ui/button";
import { nearestAirports } from "@/lib/airports";
import { formatDistanceKm } from "@/lib/geo";
import type { Park } from "@/types/park";

const ParkMap = dynamic(() => import("@/components/map/park-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-2xl" />,
});

export function GettingThereSection({ park }: { park: Park }) {
  if (park.lat == null || park.lng == null) return null;
  const airports = nearestAirports({ lat: park.lat, lng: park.lng });
  const directionsUrl =
    park.directionsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${park.lat},${park.lng}`;

  return (
    <SectionCard title="Getting there" id="getting-there">
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="h-72 overflow-hidden rounded-2xl border border-border">
          <ParkMap parks={[park]} className="h-full w-full" fitOnLoad />
        </div>
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">Nearest airports</h3>
            <ul className="mt-2 space-y-1.5">
              {airports.map((a) => (
                <li key={a.code} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-ink">
                    <span className="font-semibold">{a.code}</span> · {a.city}
                  </span>
                  <span className="text-ink-faint">{formatDistanceKm(a.distanceKm)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("primary", "md")}>
              Get directions
            </a>
            <Link href={`/trip?add=${park.parkCode}`} className={buttonClasses("outline", "md")}>
              Add to trip
            </Link>
          </div>
          <p className="text-xs text-ink-faint">
            Coordinates: {park.lat.toFixed(4)}, {park.lng.toFixed(4)}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}
