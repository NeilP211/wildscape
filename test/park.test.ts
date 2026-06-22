import { describe, it, expect } from "vitest";
import { unitTypeForDesignation, regionForStates, normalizeNpsPark, type NpsPark } from "@/types/park";

describe("unitTypeForDesignation", () => {
  it("classifies common designations", () => {
    expect(unitTypeForDesignation("National Park", "Yosemite National Park")).toBe("National Park");
    expect(unitTypeForDesignation("National Monument", "Statue of Liberty")).toBe("National Monument");
    expect(unitTypeForDesignation("National Recreation Area", "Golden Gate")).toBe("Recreation Area");
    expect(unitTypeForDesignation("National Seashore", "Cape Hatteras")).toBe("National Seashore");
  });

  it("does not misclassify a parkway as a national park", () => {
    expect(unitTypeForDesignation("Parkway", "Blue Ridge Parkway")).toBe("Parkway");
  });
});

describe("regionForStates", () => {
  it("maps states to regions", () => {
    expect(regionForStates(["UT"])).toBe("Southwest");
    expect(regionForStates(["ME"])).toBe("Northeast");
    expect(regionForStates(["ZZ"])).toBe("Other");
  });
});

describe("normalizeNpsPark", () => {
  it("normalizes a raw NPS park", () => {
    const raw: NpsPark = {
      id: "1",
      url: "https://nps.gov/yose",
      fullName: "Yosemite National Park",
      parkCode: "yose",
      description: "Granite cliffs.",
      latitude: "37.84",
      longitude: "-119.5",
      latLong: "lat:37.84, long:-119.5",
      name: "Yosemite",
      designation: "National Park",
      states: "CA",
      activities: [{ id: "a", name: "Hiking" }],
      topics: [{ id: "t", name: "Geology" }],
      entranceFees: [{ cost: "35.00", description: "7-day pass", title: "Vehicle" }],
      images: [{ credit: "NPS", title: "Valley", altText: "Valley view", caption: "", url: "https://x/y.jpg" }],
      weatherInfo: "Warm summers",
      directionsInfo: "Via 140",
      directionsUrl: "https://nps.gov/dir",
    };
    const p = normalizeNpsPark(raw);
    expect(p.parkCode).toBe("yose");
    expect(p.states).toEqual(["CA"]);
    expect(p.lat).toBeCloseTo(37.84);
    expect(p.unitType).toBe("National Park");
    expect(p.region).toBe("Pacific");
    expect(p.activities).toEqual(["Hiking"]);
    expect(p.isFeeFree).toBe(false);
    expect(p.images[0].url).toBe("https://x/y.jpg");
  });

  it("marks zero-cost parks as fee-free", () => {
    const raw = { parkCode: "x", fullName: "X", states: "WY", designation: "National Park", entranceFees: [], images: [], activities: [], topics: [], latitude: "", longitude: "" } as unknown as NpsPark;
    expect(normalizeNpsPark(raw).isFeeFree).toBe(true);
  });
});
