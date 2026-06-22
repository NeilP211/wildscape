/**
 * Central environment + feature-flag access. Server-only.
 *
 * Prime directive: a missing key disables exactly one feature with a friendly
 * note. It never throws, never breaks the build, and never reaches the browser.
 */

export const env = {
  NPS_API_KEY: process.env.NPS_API_KEY?.trim() ?? "",
  MAPTILER_KEY: process.env.MAPTILER_KEY?.trim() ?? "",
  FIRMS_MAP_KEY: process.env.FIRMS_MAP_KEY?.trim() ?? "",
  EBIRD_API_KEY: process.env.EBIRD_API_KEY?.trim() ?? "",
  RIDB_API_KEY: process.env.RIDB_API_KEY?.trim() ?? "",
} as const;

export type EnvKey = keyof typeof env;

/** True when an optional/required key is present. */
export function hasKey(key: EnvKey): boolean {
  return env[key].length > 0;
}

/**
 * A descriptive User-Agent is REQUIRED by api.weather.gov and requested by
 * Wikimedia / OSM. Identify the app politely.
 */
export const USER_AGENT =
  "Wildscape/1.0 (national parks explorer; https://github.com/NeilP211/wildscape)";

/**
 * Public snapshot of which optional features are enabled, safe to send to the
 * browser (booleans only, never the key values). Powers friendly "add a key to
 * enable this" notes in the UI.
 */
export function featureFlags() {
  return {
    nps: hasKey("NPS_API_KEY"),
    maptiler: hasKey("MAPTILER_KEY"),
    firms: hasKey("FIRMS_MAP_KEY"),
    ebird: hasKey("EBIRD_API_KEY"),
    ridb: hasKey("RIDB_API_KEY"),
  };
}

export type FeatureFlags = ReturnType<typeof featureFlags>;

/** Human-friendly note shown when a feature is disabled for a missing key. */
export const DISABLED_NOTES: Record<EnvKey, string> = {
  NPS_API_KEY:
    "Add a free NPS_API_KEY (developer.nps.gov) to load live park data. Wildscape is running on its bundled catalog snapshot.",
  MAPTILER_KEY:
    "Add a free MAPTILER_KEY for richer vector map tiles. Falling back to keyless OpenStreetMap tiles.",
  FIRMS_MAP_KEY:
    "Add a free FIRMS_MAP_KEY (NASA FIRMS) to show active wildfires near parks.",
  EBIRD_API_KEY:
    "Add a free EBIRD_API_KEY (ebird.org/api/keygen) to show recent bird sightings.",
  RIDB_API_KEY:
    "Add a free RIDB_API_KEY (ridb.recreation.gov) for Recreation.gov campgrounds and booking links.",
};
