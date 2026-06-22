import fs from "node:fs";
import path from "node:path";
import type { Catalog, Park } from "@/types/park";

/** Server-side catalog access. The catalog is small (~474 units) so we load it
 *  once into memory and serve/filter from there. */

let cache: Catalog | null = null;

const EMPTY: Catalog = {
  meta: { generatedAt: new Date(0).toISOString(), count: 0, source: "seed", note: "No catalog found." },
  parks: [],
};

export function loadCatalog(): Catalog {
  if (cache) return cache;
  try {
    const file = path.join(process.cwd(), "data", "catalog.json");
    cache = JSON.parse(fs.readFileSync(file, "utf8")) as Catalog;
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
