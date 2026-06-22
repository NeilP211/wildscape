import type { Park } from "@/types/park";

export function makePark(p: Partial<Park> & { parkCode: string; fullName: string }): Park {
  return {
    parkCode: p.parkCode,
    fullName: p.fullName,
    name: p.name ?? p.fullName,
    designation: p.designation ?? "National Park",
    unitType: p.unitType ?? "National Park",
    states: p.states ?? ["CA"],
    region: p.region ?? "Pacific",
    lat: p.lat ?? 37,
    lng: p.lng ?? -119,
    description: p.description ?? "",
    url: p.url ?? "",
    images: p.images ?? [],
    activities: p.activities ?? [],
    topics: p.topics ?? [],
    entranceFees: p.entranceFees ?? [],
    isFeeFree: p.isFeeFree ?? false,
  };
}
