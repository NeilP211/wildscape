import { describe, it, expect } from "vitest";
import { scoreParks, type FinderCriteria } from "@/lib/scoring";
import { makePark } from "./helpers";

const base: FinderCriteria = {
  origin: null,
  maxDriveHours: 0,
  activities: [],
  month: 5, // June
  regions: [],
  crowdTolerance: "balanced",
  feeFree: false,
};

const parks = [
  makePark({ parkCode: "yose", fullName: "Yosemite National Park", activities: ["Hiking", "Climbing"], region: "Pacific", isFeeFree: false }),
  makePark({ parkCode: "free1", fullName: "Free Unit", activities: ["Hiking"], region: "Southwest", isFeeFree: true }),
  makePark({ parkCode: "noact", fullName: "Quiet Place", activities: [], region: "Midwest", isFeeFree: true }),
];

describe("scoreParks", () => {
  it("returns every park sorted by score descending", () => {
    const r = scoreParks(parks, base);
    expect(r).toHaveLength(3);
    for (let i = 1; i < r.length; i++) {
      expect(r[i - 1].score).toBeGreaterThanOrEqual(r[i].score);
    }
  });

  it("excludes non-fee-free parks when feeFree is set", () => {
    const r = scoreParks(parks, { ...base, feeFree: true });
    expect(r.map((x) => x.park.parkCode).sort()).toEqual(["free1", "noact"]);
  });

  it("rewards activity matches", () => {
    const withHiking = scoreParks(parks, { ...base, activities: ["Climbing"] });
    const yose = withHiking.find((x) => x.park.parkCode === "yose")!;
    const noact = withHiking.find((x) => x.park.parkCode === "noact")!;
    expect(yose.breakdown.activities).toBeGreaterThan(noact.breakdown.activities);
  });

  it("is deterministic", () => {
    const a = scoreParks(parks, base);
    const b = scoreParks(parks, base);
    expect(a.map((x) => x.park.parkCode)).toEqual(b.map((x) => x.park.parkCode));
    expect(a.map((x) => x.score)).toEqual(b.map((x) => x.score));
  });

  it("omits the distance component when there is no origin", () => {
    const r = scoreParks(parks, base);
    expect(r[0].breakdown.distance).toBeNull();
  });
});
