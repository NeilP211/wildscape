/**
 * Ingest the full NPS unit catalog into data/catalog.json.
 *
 * Usage:
 *   NPS_API_KEY=xxxx npx tsx scripts/ingest-catalog.ts
 *   npx tsx scripts/ingest-catalog.ts            (falls back to DEMO_KEY)
 *
 * Resilient: paginates, retries on 429 with backoff, and if it cannot fetch a
 * complete catalog it PRESERVES the existing data/catalog.json rather than
 * overwriting it with a partial result.
 */
import fs from "node:fs";
import path from "node:path";
import {
  normalizeNpsPark,
  type Catalog,
  type NpsPark,
  type Park,
} from "../types/park";

const KEY = process.env.NPS_API_KEY?.trim() || "DEMO_KEY";
const USING_DEMO = KEY === "DEMO_KEY";
const BASE = "https://developer.nps.gov/api/v1/parks";
const FIELDS = "images,activities,topics,entranceFees,addresses,weatherInfo";
const OUT = path.join(process.cwd(), "data", "catalog.json");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchPage(start: number, limit: number): Promise<{ total: number; data: NpsPark[] }> {
  const url = `${BASE}?limit=${limit}&start=${start}&fields=${FIELDS}&api_key=${KEY}`;
  const maxRetries = USING_DEMO ? 6 : 3;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": "Wildscape-ingest/1.0" } });
    if (res.status === 429) {
      const wait = USING_DEMO ? 30000 * (attempt + 1) : 2000 * (attempt + 1);
      console.warn(`  rate limited (429), backing off ${Math.round(wait / 1000)}s ...`);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
    const json = (await res.json()) as { total: string; data: NpsPark[]; error?: unknown };
    if (json.error) throw new Error(`NPS error: ${JSON.stringify(json.error)}`);
    return { total: parseInt(json.total, 10) || 0, data: json.data || [] };
  }
  throw new Error("exceeded retries (rate limited)");
}

async function main() {
  console.log(`Ingesting NPS catalog using ${USING_DEMO ? "DEMO_KEY (limited)" : "your NPS_API_KEY"} ...`);
  const limit = 500;
  const all: Park[] = [];
  const seen = new Set<string>();

  let start = 0;
  let total = Infinity;
  let pages = 0;
  while (start < total) {
    const { total: t, data } = await fetchPage(start, limit);
    total = t || data.length;
    pages++;
    for (const raw of data) {
      if (!raw.parkCode || seen.has(raw.parkCode)) continue;
      seen.add(raw.parkCode);
      all.push(normalizeNpsPark(raw));
    }
    console.log(`  page ${pages}: +${data.length} (have ${all.length}/${total})`);
    if (data.length === 0) break;
    start += data.length;
    if (USING_DEMO) await sleep(1500);
  }

  // Sort: National Parks first, then alphabetical, for a pleasant default order.
  all.sort((a, b) => {
    const ap = a.unitType === "National Park" ? 0 : 1;
    const bp = b.unitType === "National Park" ? 0 : 1;
    if (ap !== bp) return ap - bp;
    return a.fullName.localeCompare(b.fullName);
  });

  // Guard: do not clobber a good catalog with a clearly partial fetch.
  if (all.length < 50 && fs.existsSync(OUT)) {
    const existing = JSON.parse(fs.readFileSync(OUT, "utf8")) as Catalog;
    if (existing.parks.length > all.length) {
      console.error(
        `Refusing to overwrite: fetched only ${all.length} units but existing catalog has ${existing.parks.length}. Keeping existing.`,
      );
      process.exit(1);
    }
  }

  const catalog: Catalog = {
    meta: {
      generatedAt: new Date().toISOString(),
      count: all.length,
      source: USING_DEMO ? "nps-demo" : "nps-live",
      note: USING_DEMO
        ? "Fetched with the shared DEMO_KEY. Add your own free NPS_API_KEY for reliable refreshes."
        : undefined,
    },
    parks: all,
  };

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(catalog, null, 0));
  console.log(`Wrote ${all.length} units to ${OUT}`);
  const withImages = all.filter((p) => p.images.length > 0).length;
  const withCoords = all.filter((p) => p.lat != null).length;
  console.log(`  ${withImages} have images, ${withCoords} have coordinates`);
}

main().catch((err) => {
  console.error("Ingestion failed:", err.message);
  process.exit(1);
});
