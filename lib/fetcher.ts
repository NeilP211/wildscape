import { USER_AGENT } from "./env";

/**
 * Resilient fetch: timeout via AbortController, bounded retries with backoff,
 * a polite default User-Agent (required by NWS / Wikimedia / Overpass), and
 * typed errors. Never hangs forever; never throws a raw network error without
 * context. Callers wrap this in the cache layer for graceful degradation.
 */

export class FetchError extends Error {
  status?: number;
  url: string;
  constructor(message: string, url: string, status?: number) {
    super(message);
    this.name = "FetchError";
    this.url = url;
    this.status = status;
  }
}

export interface FetchOptions {
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
  method?: string;
  body?: string;
  /** "json" parses JSON, "text" returns raw text (for CSV etc). */
  accept?: "json" | "text";
  /** Optional Accept header override. */
  acceptHeader?: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function resilientFetch<T = unknown>(
  url: string,
  opts: FetchOptions = {},
): Promise<T> {
  const {
    timeoutMs = 9000,
    retries = 1,
    headers = {},
    method = "GET",
    body,
    accept = "json",
    acceptHeader,
  } = opts;

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method,
        body,
        signal: controller.signal,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: acceptHeader ?? (accept === "json" ? "application/json" : "*/*"),
          ...headers,
        },
        // We do our own caching in SQLite; never let the runtime cache.
        cache: "no-store",
      });
      clearTimeout(timer);

      if (!res.ok) {
        throw new FetchError(`HTTP ${res.status} ${res.statusText}`, url, res.status);
      }

      return (accept === "json" ? await res.json() : await res.text()) as T;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      // Do not retry deterministic client errors (4xx).
      if (err instanceof FetchError && err.status && err.status >= 400 && err.status < 500) {
        break;
      }
      if (attempt < retries) {
        await sleep(300 * (attempt + 1));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new FetchError("Unknown fetch failure", url);
}
