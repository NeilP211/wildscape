import fs from "node:fs";
import path from "node:path";
import type { Catalog, Park } from "@/types/park";

/** Server-side catalog access. Wildscape focuses on NATURE units, so the full
 *  NPS catalog is filtered to natural designations on load (historical sites,
 *  battlefields, and memorials are excluded). Loaded once into memory. */

let cache: Catalog | null = null;

const EMPTY: Catalog = {
  meta: { generatedAt: new Date(0).toISOString(), count: 0, source: "seed", note: "No catalog found." },
  parks: [],
};

// Designations that are unambiguously nature/outdoors.
const NATURE_TYPES = new Set([
  "National Park",
  "Preserve",
  "National Seashore",
  "National Lakeshore",
  "Recreation Area",
  "River & Trail",
  "Parkway",
]);
// Designations that are cultural/historical and always excluded.
const CULTURAL_TYPES = new Set([
  "Historic Site",
  "National Memorial",
  "Battlefield",
  "Heritage Area",
]);
// For ambiguous types (National Monument, Other Unit), keep only those whose
// activities/topics/description read as natural rather than cultural.
const NATURE_KEYWORDS = [
  "hiking", "wildlife", "camping", "climb", "stargaz", "canyon", "kayak",
  "backpack", "snorkel", "trail", "scenic", "bird", "fishing", "paddl",
  "forest", "mountain", "desert", "cave", "volcano", "glacier", "wildflower",
  "tide", "boating", "nature", "beach", "dunes", "geolog", "lava", "reef",
];

function isNatureUnit(p: Park): boolean {
  // Exclude anything explicitly historical/cultural by designation, even if it
  // bucketed into a nature type (e.g. "National Historic Trail").
  if (/historic|memorial|battlefield|military|heritage|cultural/i.test(`${p.designation} ${p.fullName}`)) {
    return false;
  }
  if (NATURE_TYPES.has(p.unitType)) return true;
  if (CULTURAL_TYPES.has(p.unitType)) return false;
  const text = `${p.activities.join(" ")} ${p.topics.join(" ")} ${p.description}`.toLowerCase();
  return NATURE_KEYWORDS.some((k) => text.includes(k));
}

export function loadCatalog(): Catalog {
  if (cache) return cache;
  try {
    const file = path.join(process.cwd(), "data", "catalog.json");
    const raw = JSON.parse(fs.readFileSync(file, "utf8")) as Catalog;
    const parks = raw.parks.filter(isNatureUnit);
    cache = { meta: { ...raw.meta, count: parks.length }, parks };
  } catch {
    cache = EMPTY;
  }
  return cache;
}

export function getParks(): Park[] {
  return loadCatalog().parks;
}

export function getPark(parkCode: string): Park | undefined {
  const code = parkCode.toLowerCase();
  return getParks().find((p) => p.parkCode === code);
}

/** Distinct sorted facet values for building filter UIs. */
export function catalogFacets() {
  const parks = getParks();
  const states = new Set<string>();
  const unitTypes = new Set<string>();
  const activities = new Set<string>();
  const regions = new Set<string>();
  for (const p of parks) {
    p.states.forEach((s) => states.add(s));
    unitTypes.add(p.unitType);
    p.activities.forEach((a) => activities.add(a));
    regions.add(p.region);
  }
  return {
    states: [...states].sort(),
    unitTypes: [...unitTypes].sort(),
    activities: [...activities].sort(),
    regions: [...regions].sort(),
  };
}
