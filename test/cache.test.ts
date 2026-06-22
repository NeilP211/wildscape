import { describe, it, expect } from "vitest";
import { cached, disabled } from "@/lib/cache";

describe("cache degradation ladder", () => {
  it("returns live data on a successful fetch", async () => {
    const r = await cached({
      key: `test:live:${Math.random()}`,
      ttlMs: 1000,
      fetcher: async () => ({ value: 42 }),
      fallback: { value: 0 },
    });
    expect(r.status).toBe("live");
    expect(r.data.value).toBe(42);
  });

  it("falls back when the fetch fails and there is no cache", async () => {
    const r = await cached({
      key: `test:fail:${Math.random()}`,
      ttlMs: 1000,
      fetcher: async () => {
        throw new Error("boom");
      },
      fallback: { value: -1 },
    });
    expect(r.status).toBe("fallback");
    expect(r.data.value).toBe(-1);
    expect(r.note).toBeTruthy();
  });

  it("serves stale cache when a refetch fails", async () => {
    const key = `test:stale:${Math.random()}`;
    await cached({ key, ttlMs: 1, fetcher: async () => ({ value: 1 }), fallback: { value: 0 } });
    await new Promise((res) => setTimeout(res, 5)); // let it go stale
    const r = await cached({
      key,
      ttlMs: 1,
      fetcher: async () => {
        throw new Error("down");
      },
      fallback: { value: 0 },
    });
    expect(r.status).toBe("cached");
    expect(r.data.value).toBe(1);
    expect(r.stale).toBe(true);
  });

  it("disabled() reports a disabled feature with a note", () => {
    const r = disabled<number[]>([], "Add a key to enable this");
    expect(r.status).toBe("disabled");
    expect(r.data).toEqual([]);
    expect(r.note).toContain("key");
  });
});
