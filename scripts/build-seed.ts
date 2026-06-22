/**
 * Build the bundled seed catalog (data/catalog.json) from data/seed-parks.json
 * so Wildscape runs out of the box with zero API keys. Replaced by the full
 * ~474-unit catalog when `npm run ingest` runs with an NPS key.
 *
 * Facts (codes, designations, states, coordinates) are real; descriptions are
 * concise factual summaries. No synthetic/placeholder parks.
 */
import fs from "node:fs";
import path from "node:path";
import {
  regionForStates,
  unitTypeForDesignation,
  type Catalog,
  type Park,
} from "../types/park";

interface SeedRow {
  parkCode: string;
  fullName: string;
  designation: string;
  states: string;
  lat: number;
  lng: number;
  description: string;
  activities: string;
}

const SEED = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "seed-parks.json"), "utf8"),
) as SeedRow[];

const parks: Park[] = SEED.map((row) => {
  const states = row.states.split(",").map((s) => s.trim().toUpperCase());
  return {
    parkCode: row.parkCode,
    fullName: row.fullName,
    name: row.fullName.replace(/ National.*$/, ""),
    designation: row.designation,
    unitType: unitTypeForDesignation(row.designation, row.fullName),
    states,
    region: regionForStates(states),
    lat: row.lat,
    lng: row.lng,
    description: row.description,
    url: `https://www.nps.gov/${row.parkCode}/`,
    images: [],
    activities: row.activities.split(",").map((a) => a.trim()),
    topics: [],
    entranceFees: [],
    isFeeFree: false,
    weatherInfo: undefined,
    directionsInfo: undefined,
    directionsUrl: undefined,
  };
});

parks.sort((a, b) => {
  const ap = a.unitType === "National Park" ? 0 : 1;
  const bp = b.unitType === "National Park" ? 0 : 1;
  if (ap !== bp) return ap - bp;
  return a.fullName.localeCompare(b.fullName);
});

const catalog: Catalog = {
  meta: {
    generatedAt: new Date().toISOString(),
    count: parks.length,
    source: "seed",
    note: "Bundled seed catalog (all 63 National Parks + key units). Run `npm run ingest` with a free NPS_API_KEY to load all ~474 NPS units with photos.",
  },
  parks,
};

const OUT = path.join(process.cwd(), "data", "catalog.json");
fs.writeFileSync(OUT, JSON.stringify(catalog, null, 0));
console.log(`Wrote seed catalog: ${parks.length} units -> ${OUT}`);
