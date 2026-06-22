import path from "node:path";
import fs from "node:fs";

/**
 * Pluggable key/value cache backend.
 *
 * Primary backend is SQLite (better-sqlite3) per the spec. If the native module
 * cannot load for any reason, we fall back to an in-memory Map so the app keeps
 * running (graceful degradation extends even to our own infrastructure).
 */

export interface CacheRow {
  value: string;
  fetched_at: number; // epoch ms
}

export interface CacheBackend {
  readonly name: string;
  get(key: string): CacheRow | undefined;
  set(key: string, value: string, fetchedAt: number): void;
  count(): number;
  clearAll(): void;
  /** Rows older than maxAgeMs are removed. */
  prune(maxAgeMs: number): number;
}

class MemoryBackend implements CacheBackend {
  readonly name = "memory";
  private map = new Map<string, CacheRow>();

  get(key: string) {
    return this.map.get(key);
  }
  set(key: string, value: string, fetchedAt: number) {
    this.map.set(key, { value, fetched_at: fetchedAt });
  }
  count() {
    return this.map.size;
  }
  clearAll() {
    this.map.clear();
  }
  prune(maxAgeMs: number) {
    const cutoff = Date.now() - maxAgeMs;
    let removed = 0;
    for (const [k, v] of this.map) {
      if (v.fetched_at < cutoff) {
        this.map.delete(k);
        removed++;
      }
    }
    return removed;
  }
}

class SqliteBackend implements CacheBackend {
  readonly name = "sqlite";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private db: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private getStmt: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private setStmt: any;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(Database: any) {
    const dir = path.join(process.cwd(), ".cache");
    fs.mkdirSync(dir, { recursive: true });
    this.db = new Database(path.join(dir, "wildscape.db"));
    this.db.pragma("journal_mode = WAL");
    this.db.exec(
      `CREATE TABLE IF NOT EXISTS cache (
         key TEXT PRIMARY KEY,
         value TEXT NOT NULL,
         fetched_at INTEGER NOT NULL
       )`,
    );
    this.getStmt = this.db.prepare("SELECT value, fetched_at FROM cache WHERE key = ?");
    this.setStmt = this.db.prepare(
      `INSERT INTO cache (key, value, fetched_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, fetched_at = excluded.fetched_at`,
    );
  }

  get(key: string): CacheRow | undefined {
    return this.getStmt.get(key) as CacheRow | undefined;
  }
  set(key: string, value: string, fetchedAt: number) {
    this.setStmt.run(key, value, fetchedAt);
  }
  count() {
    return (this.db.prepare("SELECT COUNT(*) AS n FROM cache").get() as { n: number }).n;
  }
  clearAll() {
    this.db.exec("DELETE FROM cache");
  }
  prune(maxAgeMs: number) {
    const cutoff = Date.now() - maxAgeMs;
    const info = this.db.prepare("DELETE FROM cache WHERE fetched_at < ?").run(cutoff);
    return info.changes as number;
  }
}

let backend: CacheBackend | null = null;

export function getStore(): CacheBackend {
  if (backend) return backend;
  try {
    // Required lazily so a missing/broken native build degrades gracefully.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Database = require("better-sqlite3");
    backend = new SqliteBackend(Database);
  } catch (err) {
    console.warn(
      "[wildscape] better-sqlite3 unavailable, using in-memory cache:",
      err instanceof Error ? err.message : err,
    );
    backend = new MemoryBackend();
  }
  return backend;
}
