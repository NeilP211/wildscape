import { describe, it, expect, vi } from "vitest";
import { getBiodiversity } from "@/lib/sources/gbif";

vi.mock("@/lib/cache", () => ({
  cached: async ({ fetcher }: { fetcher: () => Promise<unknown> }) => ({ data: await fetcher(), status: "live" }),
}));

// Kingdom facet counts as GBIF returns them around Yosemite (keys, not names).
vi.mock("@/lib/fetcher", () => ({
  resilientFetch: async (url: string) =>
    url.includes("facet=kingdomKey")
      ? {
          facets: [
            {
              field: "KINGDOM_KEY",
              counts: [
                { name: "1", count: 232508 },
                { name: "6", count: 30658 },
                { name: "5", count: 6175 },
                { name: "0", count: 40 },
                { name: "8", count: 1 },
              ],
            },
          ],
        }
      : { count: 269677, results: [] },
}));

describe("getBiodiversity", () => {
  it("labels GBIF kingdom keys with the right kingdoms", async () => {
    const { data } = await getBiodiversity(37.75, -119.6);
    expect(data.kingdoms).toEqual([
      { name: "Animals", count: 232508 },
      { name: "Plants", count: 30658 },
      { name: "Fungi", count: 6175 },
      { name: "Viruses", count: 1 },
    ]);
  });
});
