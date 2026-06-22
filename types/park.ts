/** Normalized park catalog types (what the whole app consumes) plus the raw
 *  NPS shapes we ingest from. */

export interface CatalogImage {
  url: string;
  altText?: string;
  caption?: string;
  credit?: string;
}

export interface ParkFee {
  cost: string;
  title: string;
  description?: string;
}

/** The single normalized unit record persisted in data/catalog.json. */
export interface Park {
  parkCode: string;
  fullName: string;
  name: string;
  designation: string;
  /** Normalized grouping, e.g. "National Park", "National Monument". */
  unitType: string;
  states: string[];
  region: string;
  lat: number | null;
  lng: number | null;
  description: string;
  url: string;
  images: CatalogImage[];
  activities: string[];
  topics: string[];
  entranceFees: ParkFee[];
  isFeeFree: boolean;
  weatherInfo?: string;
  directionsInfo?: string;
  directionsUrl?: string;
}

/** Raw NPS /parks data object (only the fields we use). */
export interface NpsPark {
  id: string;
  url: string;
  fullName: string;
  parkCode: string;
  description: string;
  latitude: string;
  longitude: string;
  latLong: string;
  name: string;
  designation: string;
  states: string;
  activities: { id: string; name: string }[];
  topics: { id: string; name: string }[];
  entranceFees: { cost: string; description: string; title: string }[];
  images: { credit: string; title: string; altText: string; caption: string; url: string }[];
  weatherInfo?: string;
  directionsInfo?: string;
  directionsUrl?: string;
}

// State code -> broad US region (for Insights + filters).
const REGION_BY_STATE: Record<string, string> = {
  WA: "Pacific Northwest", OR: "Pacific Northwest", ID: "Pacific Northwest",
  CA: "Pacific", HI: "Pacific", NV: "West", AK: "Alaska",
  AZ: "Southwest", NM: "Southwest", UT: "Southwest", CO: "Mountain West",
  WY: "Mountain West", MT: "Mountain West",
  ND: "Great Plains", SD: "Great Plains", NE: "Great Plains", KS: "Great Plains", OK: "Great Plains", TX: "Great Plains",
  MN: "Midwest", IA: "Midwest", MO: "Midwest", WI: "Midwest", IL: "Midwest",
  IN: "Midwest", MI: "Midwest", OH: "Midwest",
  ME: "Northeast", NH: "Northeast", VT: "Northeast", MA: "Northeast", RI: "Northeast",
  CT: "Northeast", NY: "Northeast", NJ: "Northeast", PA: "Northeast",
  DE: "Mid-Atlantic", MD: "Mid-Atlantic", DC: "Mid-Atlantic", VA: "Mid-Atlantic", WV: "Mid-Atlantic",
  KY: "Southeast", TN: "Southeast", NC: "Southeast", SC: "Southeast",
  GA: "Southeast", FL: "Southeast", AL: "Southeast", MS: "Southeast",
  AR: "Southeast", LA: "Southeast",
  PR: "Territories", VI: "Territories", GU: "Territories", AS: "Territories", MP: "Territories",
};

export function regionForStates(states: string[]): string {
  for (const s of states) {
    const r = REGION_BY_STATE[s.toUpperCase()];
    if (r) return r;
  }
  return "Other";
}

/** Map a raw NPS designation string to a normalized unit-type bucket. */
export function unitTypeForDesignation(designation: string, fullName: string): string {
  const d = (designation || "").toLowerCase();
  const f = (fullName || "").toLowerCase();
  // Match on the designation primarily, then the full name. Order matters:
  // more specific patterns first so "Parkway" is not swallowed by "park".
  const test = `${d} ${f}`;
  const checks: [RegExp, string][] = [
    [/national park\b/, "National Park"],
    [/parkway/, "Parkway"],
    [/national monument/, "National Monument"],
    [/national historic site|national historical|historic site|historical park/, "Historic Site"],
    [/national memorial|memorial/, "National Memorial"],
    [/battlefield|military park/, "Battlefield"],
    [/recreation area/, "Recreation Area"],
    [/seashore/, "National Seashore"],
    [/lakeshore/, "National Lakeshore"],
    [/preserve|reserve/, "Preserve"],
    [/wild and scenic|riverway|national river|scenic river/, "River & Trail"],
    [/scenic trail|national.*trail/, "River & Trail"],
    [/national heritage|heritage area/, "Heritage Area"],
  ];
  for (const [re, label] of checks) {
    if (re.test(test)) return label;
  }
  if (/national park/.test(test)) return "National Park";
  return "Other Unit";
}

/** Normalize one raw NPS park into our catalog Park. */
export function normalizeNpsPark(raw: NpsPark): Park {
  const states = (raw.states || "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
  const lat = raw.latitude ? parseFloat(raw.latitude) : NaN;
  const lng = raw.longitude ? parseFloat(raw.longitude) : NaN;
  const fees = (raw.entranceFees || []).map((f) => ({
    cost: f.cost,
    title: f.title,
    description: f.description,
  }));
  return {
    parkCode: raw.parkCode,
    fullName: raw.fullName,
    name: raw.name || raw.fullName,
    designation: raw.designation || "",
    unitType: unitTypeForDesignation(raw.designation, raw.fullName),
    states,
    region: regionForStates(states),
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null,
    description: raw.description || "",
    url: raw.url || `https://www.nps.gov/${raw.parkCode}/`,
    images: (raw.images || []).map((i) => ({
      url: i.url,
      altText: i.altText,
      caption: i.caption,
      credit: i.credit,
    })),
    activities: (raw.activities || []).map((a) => a.name),
    topics: (raw.topics || []).map((t) => t.name),
    entranceFees: fees,
    isFeeFree: fees.length === 0 || fees.every((f) => parseFloat(f.cost) === 0),
    weatherInfo: raw.weatherInfo || undefined,
    directionsInfo: raw.directionsInfo || undefined,
    directionsUrl: raw.directionsUrl || undefined,
  };
}

export interface CatalogMeta {
  generatedAt: string;
  count: number;
  source: "nps-live" | "nps-demo" | "seed";
  note?: string;
}

export interface Catalog {
  meta: CatalogMeta;
  parks: Park[];
}
