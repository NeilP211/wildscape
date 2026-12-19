// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as postRoute } from "@/app/api/route/route";
import { POST as postMatrix } from "@/app/api/matrix/route";

const cachedMeta = { status: "live", fetchedAt: "2026-12-19T00:00:00.000Z", ageMs: 0, stale: false };

vi.mock("@/lib/sources/osrm", () => ({
  getRoute: async () => ({
    data: { distanceKm: 818, durationMin: 520, estimated: false, geometry: [[-113.03, 37.3], [-119.56, 37.85]], legs: [{ distanceKm: 818, durationMin: 520 }] },
    ...cachedMeta,
  }),
  getMatrix: async () => ({
    data: { durationsMin: [[0, 95], [95, 0]], distancesKm: [[0, 60], [60, 0]], estimated: false },
    ...cachedMeta,
  }),
}));

const body = (coords: unknown) =>
  new NextRequest("http://localhost/api", { method: "POST", body: JSON.stringify({ coords }) });
const coords = [{ lat: 37.3, lng: -113.03 }, { lat: 37.85, lng: -119.56 }];

describe("routing API", () => {
  it("returns the route in the shape the trip planner reads", async () => {
    const route = await (await postRoute(body(coords))).json();
    expect(route.distanceKm).toBe(818);
    expect(route.durationMin).toBe(520);
    expect(route.legs).toHaveLength(1);
    expect(route.geometry).toHaveLength(2);
  });

  it("returns drive times in the shape the map and finder read", async () => {
    const matrix = await (await postMatrix(body(coords))).json();
    expect(matrix.durationsMin[0][1]).toBe(95);
  });
});
