import { describe, it, expect } from "vitest";
import { searchAndFilter, type ParkFilters } from "@/lib/search";
import { makePark } from "./helpers";

const parks = [
  makePark({ parkCode: "zion", fullName: "Zion National Park", states: ["UT"], region: "Southwest", activities: ["Hiking", "Canyoneering"], isFeeFree: false }),
  makePark({ parkCode: "acad", fullName: "Acadia National Park", states: ["ME"], region: "Northeast", activities: ["Biking"], isFeeFree: false }),
  makePark({ parkCode: "gate", fullName: "Golden Gate National Recreation Area", states: ["CA"], unitType: "Recreation Area", region: "Pacific", activities: ["Beaches"], isFeeFree: true }),
];

const empty: ParkFilters = { query: "", states: [], unitTypes: [], activities: [], feeFree: false };

describe("searchAndFilter", () => {
  it("matches a state full name typed by the user", () => {
    const r = searchAndFilter(parks, { ...empty, query: "utah" });
    expect(r.map((p) => p.parkCode)).toContain("zion");
  });

  it("ranks an exact name match first", () => {
    const r = searchAndFilter(parks, { ...empty, query: "acadia" });
    expect(r[0].parkCode).toBe("acad");
  });

  it("filters by unit type and fee-free", () => {
    const r = searchAndFilter(parks, { ...empty, unitTypes: ["Recreation Area"], feeFree: true });
    expect(r.map((p) => p.parkCode)).toEqual(["gate"]);
  });

  it("filters by activity", () => {
    const r = searchAndFilter(parks, { ...empty, activities: ["Canyoneering"] });
    expect(r.map((p) => p.parkCode)).toEqual(["zion"]);
  });

  it("sorts by distance when an origin is given", () => {
    // origin near Acadia (Maine)
    const r = searchAndFilter(parks, empty, { lat: 44.3, lng: -68.2 });
    expect(r[0].parkCode).toBe("acad");
  });
});
