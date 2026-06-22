import { getStore } from "./store";

/**
 * Reliability of a piece of data returned to the UI.
 * - live:     fetched fresh now, or served from cache while still within TTL.
 * - cached:   the live fetch failed, so we served older (stale) cached data.
 * - fallback: no data available at all; a synthetic/empty value is returned.
 * - disabled: the feature is off because an optional API key is missing.
 * - error:    an unexpected failure with no usable fallback.
 */
export type SourceStatus = "live" | "cached" | "fallback" | "disabled" | "error";

export interface Cached<T> {
  data: T;
  status: SourceStatus;
  /** ISO timestamp of when the served data was originally fetched. */
  fetchedAt: string;
  ageMs: number;
  stale: boolean;
  /** Friendly message for fallback/disabled/cached states. */
  note?: string;
  /** Attribution/credit string to display, when relevant. */
  attribution?: string;
}

export interface CachedOptions<T> {
  key: string;
  ttlMs: number;
  fetcher: () => Promise<T>;
  /** Returned when there is no cached data and the fetch fails. */
  fallback: T | (() => T);
  note?: string;
  attribution?: string;
}

function resolveFallback<T>(fallback: T | (() => T)): T {
  return typeof fallback === "function" ? (fallback as () => T)() : fallback;
}

/**
 * The heart of graceful degradation: real call -> cache -> on failure a clearly
 * labeled fallback (stale cache, then synthetic). This never throws.
 */
export async function cached<T>(opts: CachedOptions<T>): Promise<Cached<T>> {
  const { key, ttlMs, fetcher, fallback, note, attribution } = opts;
  const store = getStore();
  const now = Date.now();

  let row: { value: string; fetched_at: number } | undefined;
  try {
    row = store.get(key);
  } catch {
    row = undefined;
  }

  // Fresh cache hit.
  if (row && now - row.fetched_at < ttlMs) {
    try {
      return {
        data: JSON.parse(row.value) as T,
        status: "live",
        fetchedAt: new Date(row.fetched_at).toISOString(),
        ageMs: now - row.fetched_at,
        stale: false,
        attribution,
      };
    } catch {
      // Corrupt row; fall through to refetch.
    }
  }

  // Need to (re)fetch.
  try {
    const data = await fetcher();
    try {
      store.set(key, JSON.stringify(data), now);
    } catch {
      // Cache write failure is non-fatal.
    }
    return {
      data,
      status: "live",
      fetchedAt: new Date(now).toISOString(),
      ageMs: 0,
      stale: false,
      attribution,
    };
  } catch (err) {
    // Live fetch failed. Serve stale cache if we have any.
    if (row) {
      try {
        return {
          data: JSON.parse(row.value) as T,
          status: "cached",
          fetchedAt: new Date(row.fetched_at).toISOString(),
          ageMs: now - row.fetched_at,
          stale: true,
          note: note ?? "Showing the last data we were able to load.",
          attribution,
        };
      } catch {
        // fall through to fallback
      }
    }
    return {
      data: resolveFallback(fallback),
      status: "fallback",
      fetchedAt: new Date(now).toISOString(),
      ageMs: 0,
      stale: true,
      note:
        note ??
        (err instanceof Error
          ? `This data source is unavailable right now (${err.message}).`
          : "This data source is unavailable right now."),
      attribution,
    };
  }
}

/** Build a Cached<T> for a feature disabled because of a missing key. */
export function disabled<T>(data: T, note: string): Cached<T> {
  return {
    data,
    status: "disabled",
    fetchedAt: new Date(0).toISOString(),
    ageMs: 0,
    stale: false,
    note,
  };
}

export function cacheStats() {
  const store = getStore();
  let count = 0;
  try {
    count = store.count();
  } catch {
    count = 0;
  }
  return { backend: store.name, entries: count };
}
