import type { Park } from "@/types/park";
import { haversineKm, type LatLng } from "@/lib/geo";
import { stateName } from "@/lib/us-states";

export interface ParkFilters {
  query: string;
  states: string[];
  unitTypes: string[];
  activities: string[];
  feeFree: boolean;
}

function subsequence(needle: string, haystack: string): boolean {
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j++) {
    if (haystack[j] === needle[i]) i++;
  }
  return i === needle.length;
}

/** Score a single park against a multi-token query. 0 means no match. */
function scorePark(park: Park, tokens: string[]): number {
  if (tokens.length === 0) return 1;
  const name = park.fullName.toLowerCase();
  const states = [...park.states, ...park.states.map(stateName)].join(" ").toLowerCase();
  const acts = park.activities.join(" ").toLowerCase();
  const meta = `${park.unitType} ${park.region} ${park.designation}`.toLowerCase();

  let total = 0;
  for (const t of tokens) {
    let best = 0;
    const stateWords = states.split(/\s+/);
    if (name.startsWith(t)) best = 100;
    else if (name.includes(t)) best = 80;
    else if (stateWords.includes(t) || (t.length >= 3 && stateWords.some((w) => w.startsWith(t)))) best = 70;
    else if (acts.includes(t)) best = 50;
    else if (meta.includes(t)) best = 40;
    else if (t.length >= 3 && subsequence(t, name)) best = 25;
    if (best === 0) return 0; // every token must match somewhere (AND)
    total += best;
  }
  return total;
}

export function searchAndFilter(
  parks: Park[],
  filters: ParkFilters,
  origin?: LatLng | null,
): Park[] {
  const tokens = filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const stateSet = new Set(filters.states);
  const typeSet = new Set(filters.unitTypes);
  const actSet = new Set(filters.activities);

  const scored: { park: Park; score: number; dist: number }[] = [];
  for (const park of parks) {
    if (stateSet.size && !park.states.some((s) => stateSet.has(s))) continue;
    if (typeSet.size && !typeSet.has(park.unitType)) continue;
    if (actSet.size && !park.activities.some((a) => actSet.has(a))) continue;
    if (filters.feeFree && !park.isFeeFree) continue;
    const score = scorePark(park, tokens);
    if (score === 0) continue;
    const dist =
      origin && park.lat != null && park.lng != null
        ? haversineKm(origin, { lat: park.lat, lng: park.lng })
        : Infinity;
    scored.push({ park, score, dist });
  }

  scored.sort((a, b) => {
    if (origin) {
      if (a.dist !== b.dist) return a.dist - b.dist;
    }
    if (b.score !== a.score) return b.score - a.score;
    return a.park.fullName.localeCompare(b.park.fullName);
  });

  return scored.map((s) => s.park);
}
