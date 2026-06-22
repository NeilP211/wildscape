import { describe, it, expect } from "vitest";
import { haversineKm, bboxAround, bboxToWkt, parseNpsLatLong, formatDuration, kmToMiles } from "@/lib/geo";

describe("geo", () => {
  it("computes a known great-circle distance", () => {
    // Yosemite to Grand Canyon ~ 700 km
    const d = haversineKm({ lat: 37.8651, lng: -119.5383 }, { lat: 36.1069, lng: -112.1129 });
    expect(d).toBeGreaterThan(650);
    expect(d).toBeLessThan(780);
  });

  it("distance to self is zero", () => {
    expect(haversineKm({ lat: 40, lng: -100 }, { lat: 40, lng: -100 })).toBeCloseTo(0, 5);
  });

  it("builds a bbox that contains the center", () => {
    const b = bboxAround({ lat: 37.74, lng: -119.59 }, 20);
    expect(b.west).toBeLessThan(-119.59);
    expect(b.east).toBeGreaterThan(-119.59);
    expect(b.south).toBeLessThan(37.74);
    expect(b.north).toBeGreaterThan(37.74);
  });

  it("emits a closed WKT polygon in lon lat order", () => {
    const wkt = bboxToWkt({ west: -120, south: 37, east: -119, north: 38 });
    expect(wkt.startsWith("POLYGON((")).toBe(true);
    const coords = wkt.replace("POLYGON((", "").replace("))", "").split(",");
    expect(coords).toHaveLength(5);
    expect(coords[0]).toBe(coords[4]); // ring closed
  });

  it("parses NPS latLong strings", () => {
    expect(parseNpsLatLong("lat:37.84, long:-119.5")).toEqual({ lat: 37.84, lng: -119.5 });
    expect(parseNpsLatLong("")).toBeNull();
    expect(parseNpsLatLong(undefined)).toBeNull();
  });

  it("formats durations", () => {
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(90)).toBe("1 hr 30 min");
    expect(formatDuration(120)).toBe("2 hr");
  });

  it("converts km to miles", () => {
    expect(kmToMiles(100)).toBeCloseTo(62.137, 2);
  });
});
